//! Rigid bodies for the Tower, from Rapier (https://rapier.rs), behind a few plain functions.
//!
//! `tower-physics.js` is the only caller. How blocks break and why they fall is decided in
//! `tower-core.js`; this library moves them, and says which of them struck one another.
//! There is one world at a time. Lengths are in units of 60 px, and densities are 1.

use rapier2d::prelude::*;
use std::cell::UnsafeCell;

/// Numbers per body in `state`: x, y, angle, velocity x and y, spin, and 1 while it is awake.
const STATE: usize = 7;
/// Numbers per blow in `blows`: the two bodies, impulse, point x and y, normal x and y, closing speed.
const BLOW: usize = 8;

/// A piece as the caller knows it, by its place in `Tower::pieces`.
struct Piece {
    body: RigidBodyHandle,
    collider: ColliderHandle,
    /// The farthest corner from the middle, to bound how fast any point of the piece moves.
    reach: f32,
    /// The slab that the piece belongs to, or -1.
    key: i32,
    /// Slabs that the piece stands behind, a few at most. It never meets them.
    behind: Vec<i32>,
}

struct Pieces(Vec<Option<Piece>>);

impl PhysicsHooks for Pieces {
    fn filter_contact_pair(&self, pair: &PairFilterContext) -> Option<SolverFlags> {
        let piece = |c: ColliderHandle| self.0.get(pair.colliders[c].user_data as usize)?.as_ref();
        if let (Some(a), Some(b)) = (piece(pair.collider1), piece(pair.collider2)) {
            let hides = |p: &Piece, q: &Piece| q.key >= 0 && p.behind.contains(&q.key);
            if hides(a, b) || hides(b, a) {
                return None;
            }
        }
        // A filter of one's own replaces the usual one, which leaves out two fixed bodies.
        let moves = |h: Option<RigidBodyHandle>| h.is_some_and(|h| pair.bodies[h].is_dynamic());
        (moves(pair.rigid_body1) || moves(pair.rigid_body2)).then_some(SolverFlags::COMPUTE_RIGID_IMPULSES)
    }
}

/// A block held by the pointer: a damped spring from a point of it to the pointer.
struct Grip {
    piece: usize,
    at: Vector,
    to: Vector,
}

struct Tower {
    world: PhysicsWorld,
    pieces: Pieces,
    grip: Option<Grip>,
    before: Vec<[f32; 5]>,
    state: Vec<f32>,
    blows: Vec<f32>,
    near: Vec<u32>,
    scratch: Vec<f32>,
}

struct Cell(UnsafeCell<Option<Tower>>);
// WebAssembly without threads runs one call at a time.
unsafe impl Sync for Cell {}
static TOWER: Cell = Cell(UnsafeCell::new(None));

fn tower() -> &'static mut Tower {
    unsafe { (*TOWER.0.get()).as_mut().expect("start comes first") }
}

impl Tower {
    fn piece(&self, i: usize) -> &Piece {
        self.pieces.0[i].as_ref().expect("the piece is there")
    }
    fn body(&mut self, i: usize) -> &mut RigidBody {
        let h = self.piece(i).body;
        &mut self.world.bodies[h]
    }
    /// Copy a body's place and motion to where the caller reads them.
    fn note(&mut self, i: usize) {
        let b = &self.world.bodies[self.piece(i).body];
        let still = !b.is_dynamic();
        let (p, v, spin) = (b.translation(), if still { Vector::ZERO } else { b.linvel() }, if still { 0.0 } else { b.angvel() });
        let awake = !still && !b.is_sleeping();
        self.state[i * STATE..(i + 1) * STATE].copy_from_slice(&[
            p.x, p.y, b.rotation().angle(), v.x, v.y, spin, awake as u8 as f32,
        ]);
    }
}

/// Make an empty world with gravity `g`. Rapier divides each step into `iterations` smaller ones,
/// and solves the contacts once in each.
#[unsafe(no_mangle)]
pub extern "C" fn start(g: f32, iterations: u32) {
    let mut world = PhysicsWorld::new();
    world.gravity = Vector::new(0.0, -g);
    let p = &mut world.integration_parameters;
    p.num_solver_iterations = iterations as usize;
    // Tolerances for pieces of a few pixels, where a metre would be 3.3 units.
    p.length_unit = 0.3;
    // Rapier then stops any fast piece where it meets something fixed, with no flag on the piece.
    // At 0 that is off, and thin splinters went through the ground, thick as it is.
    p.max_ccd_substeps = 1;
    let t = Tower {
        world,
        pieces: Pieces(Vec::new()),
        grip: None,
        before: Vec::new(),
        state: Vec::new(),
        blows: Vec::new(),
        near: Vec::new(),
        scratch: vec![0.0; 64],
    };
    unsafe { *TOWER.0.get() = Some(t) }
}

#[unsafe(no_mangle)]
pub extern "C" fn state() -> *const f32 {
    tower().state.as_ptr()
}
#[unsafe(no_mangle)]
pub extern "C" fn blows() -> *const f32 {
    tower().blows.as_ptr()
}
#[unsafe(no_mangle)]
pub extern "C" fn nearby() -> *const u32 {
    tower().near.as_ptr()
}
/// Where the caller writes the corners of a piece, up to 32 of them, before `add`.
#[unsafe(no_mangle)]
pub extern "C" fn scratch() -> *mut f32 {
    tower().scratch.as_mut_ptr()
}

/// Add a convex piece, whose `n` corners are in `scratch`, and give its number.
/// `kind` is a bit of its own kind, and `meets` has the bits of the kinds that it touches.
#[unsafe(no_mangle)]
pub extern "C" fn add(
    n: u32, x: f32, y: f32, angle: f32, fixed: u32, friction: f32, bounce: f32, kind: u32, meets: u32, key: i32,
) -> i32 {
    let t = tower();
    let i = t.pieces.0.len();
    let corners: Vec<Vector> = t.scratch[..2 * n as usize].chunks(2).map(|p| Vector::new(p[0], p[1])).collect();
    let reach = corners.iter().map(|p| p.length()).fold(0.0, f32::max);
    let Some(shape) = ColliderBuilder::convex_polyline(corners) else { return -1 };
    let body = if fixed != 0 { RigidBodyBuilder::fixed() } else { RigidBodyBuilder::dynamic() };
    let body = body.translation(Vector::new(x, y)).rotation(angle).angular_damping(0.02);
    let shape = shape
        .density(1.0)
        .friction(friction)
        .friction_combine_rule(CoefficientCombineRule::GeometricMean)
        .restitution(bounce)
        .restitution_combine_rule(CoefficientCombineRule::Max)
        .collision_groups(InteractionGroups::new(
            Group::from_bits_retain(kind),
            Group::from_bits_retain(meets),
            InteractionTestMode::And,
        ))
        .user_data(i as u128);
    let body = t.world.bodies.insert(body);
    let collider = t.world.colliders.insert_with_parent(shape, body, &mut t.world.bodies);
    t.pieces.0.push(Some(Piece { body, collider, reach, key, behind: Vec::new() }));
    t.state.resize((i + 1) * STATE, 0.0);
    t.before.push([0.0; 5]);
    t.note(i);
    i as i32
}

#[unsafe(no_mangle)]
pub extern "C" fn remove(i: usize) {
    let t = tower();
    if let Some(p) = t.pieces.0[i].take() {
        t.world.remove_body(p.body);
    }
    if t.grip.as_ref().is_some_and(|g| g.piece == i) {
        t.grip = None;
    }
}

/// Set a piece in place, or let it move again.
#[unsafe(no_mangle)]
pub extern "C" fn fix(i: usize, fixed: u32) {
    let t = tower();
    let kind = if fixed != 0 { RigidBodyType::Fixed } else { RigidBodyType::Dynamic };
    t.body(i).set_body_type(kind, true);
    t.note(i);
}

#[unsafe(no_mangle)]
pub extern "C" fn wake(i: usize) {
    tower().body(i).wake_up(true);
}

/// Give a piece a velocity and a spin.
#[unsafe(no_mangle)]
pub extern "C" fn push(i: usize, vx: f32, vy: f32, spin: f32) {
    let t = tower();
    let b = t.body(i);
    b.set_linvel(Vector::new(vx, vy), true);
    b.set_angvel(spin, true);
    t.note(i);
}

/// Change the kinds that a piece touches.
#[unsafe(no_mangle)]
pub extern "C" fn meets(i: usize, meets: u32) {
    let t = tower();
    let c = &mut t.world.colliders[t.pieces.0[i].as_ref().unwrap().collider];
    let mut groups = c.collision_groups();
    groups.filter = Group::from_bits_retain(meets);
    c.set_collision_groups(groups);
}

/// Stand a piece behind slab `key`, which it no longer meets.
#[unsafe(no_mangle)]
pub extern "C" fn hide(i: usize, key: i32) {
    let t = tower();
    let p = t.pieces.0[i].as_mut().unwrap();
    p.behind.push(key);
    // Setting the hooks also has the pair looked at again.
    t.world.colliders[p.collider].set_active_hooks(ActiveHooks::FILTER_CONTACT_PAIRS);
    t.world.bodies[p.body].wake_up(true);
}

#[unsafe(no_mangle)]
pub extern "C" fn slip(i: usize, friction: f32) {
    let t = tower();
    t.world.colliders[t.pieces.0[i].as_ref().unwrap().collider].set_friction(friction);
}

/// How many pieces touch piece `i`. Their numbers are then in `nearby`.
#[unsafe(no_mangle)]
pub extern "C" fn touching(i: usize) -> u32 {
    let t = tower();
    let me = t.piece(i).collider;
    t.near.clear();
    for pair in t.world.narrow_phase.contact_pairs_with(me) {
        if pair.has_any_active_contact() {
            let other = if pair.collider1 == me { pair.collider2 } else { pair.collider1 };
            // A piece removed since the last step is still in its list of pairs.
            if let Some(c) = t.world.colliders.get(other) {
                t.near.push(c.user_data as u32);
            }
        }
    }
    t.near.len() as u32
}

/// Hold piece `i` at the point (x, y) of the world.
#[unsafe(no_mangle)]
pub extern "C" fn hold(i: usize, x: f32, y: f32) {
    let t = tower();
    let to = Vector::new(x, y);
    let at = t.body(i).position().inverse_transform_point(to);
    t.body(i).wake_up(true);
    t.grip = Some(Grip { piece: i, at, to });
}
#[unsafe(no_mangle)]
pub extern "C" fn drag(x: f32, y: f32) {
    if let Some(g) = &mut tower().grip {
        g.to = Vector::new(x, y);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn let_go() {
    tower().grip = None;
}

impl Tower {
    /// The pull of the pointer over one step: a spring of 7 Hz with damping ratio 0.9, solved
    /// at the end of the step so that it is stable however stiff it is. The contacts come after
    /// it, so a block cannot be dragged through its supports.
    fn pull(&mut self, dt: f32) {
        let Some(g) = &self.grip else { return };
        let gravity = self.world.gravity;
        let b = &mut self.world.bodies[self.pieces.0[g.piece].as_ref().unwrap().body];
        let m = b.mass();
        let inertia = b.mass_properties().local_mprops.principal_inertia();
        let from = b.position().transform_point(g.at);
        let r = from - b.translation();
        let w = std::f32::consts::TAU * 7.0;
        let (stiff, damp) = (m * w * w, 2.0 * m * 0.9 * w);
        let soft = 1.0 / (dt * (damp + dt * stiff));
        let (im, ii) = (1.0 / m, 1.0 / inertia);
        let spin = b.angvel() * 0.98;
        let v = b.linvel() + gravity * dt + Vector::new(-spin * r.y, spin * r.x);
        let want = -(v + (from - g.to) * (dt * stiff * soft));
        // The mass that the point seems to have, a symmetric 2 by 2 matrix, inverted.
        let (a, c, d) = (im + ii * r.y * r.y + soft, -ii * r.x * r.y, im + ii * r.x * r.x + soft);
        let det = a * d - c * c;
        let j = Vector::new(d * want.x - c * want.y, a * want.y - c * want.x) / det;
        let j = j.clamp_length_max(4000.0 * m * dt);
        b.set_angvel(spin + ii * (r.x * j.y - r.y * j.x), true);
        b.set_linvel(b.linvel() + j * im, true);
    }

    /// The blows of the last step: contacts whose impulse is at least `least` and whose sides
    /// were closing at `speed` or more before it.
    fn weigh(&mut self, least: f32, speed: f32) {
        self.blows.clear();
        for pair in self.world.narrow_phase.contact_pairs() {
            let (i, j) = (
                self.world.colliders[pair.collider1].user_data as usize,
                self.world.colliders[pair.collider2].user_data as usize,
            );
            // Most contacts only carry weight. Leave them out before the costly part.
            let (u, v) = (&self.before[i], &self.before[j]);
            if u[4] + v[4] < speed {
                continue;
            }
            for m in pair.solver_manifolds() {
                let total: f32 = m.points.iter().map(|p| p.data.impulse).sum();
                if total < least {
                    continue;
                }
                let place = self.world.colliders[pair.collider1].position();
                let at = m.points.iter().map(|p| place.transform_point(p.local_p1) * p.data.impulse).sum::<Vector>() / total;
                let n = m.data.normal;
                let going = |s: &[f32; 5], k: usize| {
                    let b = &self.state[k * STATE..];
                    Vector::new(s[0] - s[2] * (at.y - b[1]), s[1] + s[2] * (at.x - b[0]))
                };
                let close = (going(u, i) - going(v, j)).dot(n);
                if close >= speed {
                    self.blows.extend_from_slice(&[i as f32, j as f32, total, at.x, at.y, n.x, n.y, close]);
                }
            }
        }
    }
}

/// Move everything on by `dt`, and give the number of blows.
#[unsafe(no_mangle)]
pub extern "C" fn step(dt: f32, least: f32, speed: f32) -> u32 {
    let t = tower();
    for (i, p) in t.pieces.0.iter().enumerate() {
        if let Some(p) = p {
            let s = &t.state[i * STATE..];
            t.before[i] = [s[3], s[4], s[5], 0.0, (s[3] * s[3] + s[4] * s[4]).sqrt() + s[5].abs() * p.reach];
        }
    }
    t.pull(dt);
    let p = &mut t.world.integration_parameters;
    p.dt = dt;
    // Contacts are as stiff as the length of a step allows, so that a tower stands without creeping.
    let rate = p.num_solver_iterations as f32 / dt;
    p.contact_softness.natural_frequency = rate / 8.0;
    p.static_contact_softness.natural_frequency = rate / 4.0;
    t.world.step_with_events(&t.pieces, &());
    for i in 0..t.pieces.0.len() {
        if t.pieces.0[i].is_some() {
            t.note(i);
        }
    }
    t.weigh(least, speed);
    (t.blows.len() / BLOW) as u32
}
