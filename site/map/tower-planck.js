'use strict';
// Rigid bodies for the Tower from Planck.js (Box2D), for browsers that cannot run the Rust ones
// in tower-physics.js. Both give the same few functions, and `tower-core.js` uses no others.
// Lengths are in units of 60 px. Each piece is known by its number, and `state` holds seven
// numbers for each: place x and y, angle, velocity x and y, spin, and 1 while it is awake.
const towerPlanck=P=>({name:'planck',exponent:1.5,crowd:110,tick:1/240,world(g){
 // Margins that suit pieces of a few pixels: 0.05 px of overlap, and 1 px around each in the search for neighbours.
 P.Settings.linearSlop=.0008;P.Settings.aabbExtension=.015;
 const w=new P.World({gravity:new P.Vec2(0,-g),allowSleep:true,continuousPhysics:false}),list=[],before=[];
 let blows=[],least=0,speed=0,grip=null,rod=null;
 const own=c=>[c.getFixtureA().getBody(),c.getFixtureB().getBody()];
 const hides=(a,b)=>b.key>=0&&a.behind?.has(b.key);
 w.on('pre-solve',c=>{const [A,B]=own(c),a=A.getUserData(),b=B.getUserData();if(hides(a,b)||hides(b,a))c.setEnabled(false)});
 w.on('post-solve',(c,hit)=>{
  const js=hit.normalImpulses;let J=0;for(const j of js)J+=j||0;if(J<least)return;
  const [A,B]=own(c),i=A.getUserData().i,j=B.getUserData().i,u=before[i],v=before[j];
  // Most contacts only carry weight. Leave them out before the costly part.
  if(u[3]+v[3]<speed)return;
  const m=c.getWorldManifold(null);if(!m||!m.points.length)return;
  let x=0,y=0,all=0;m.points.forEach((q,k)=>{const f=js[k]||0;if(!q||!f)return;x+=q.x*f;y+=q.y*f;all+=f});if(!all)return;
  x/=all;y/=all;
  const a=A.getPosition(),b=B.getPosition(),nx=m.normal.x,ny=m.normal.y;
  const close=(u[0]-u[2]*(y-a.y)-v[0]+v[2]*(y-b.y))*nx+(u[1]+u[2]*(x-a.x)-v[1]-v[2]*(x-b.x))*ny;
  if(close>=speed)blows.push({a:i,b:j,J,x,y,nx,ny,close})
 });
 const e={state:new Float32Array(7*64),
  add({poly,x,y,angle=0,fixed=false,friction,bounce=0,kind,meets,key=-1}){
   const i=list.length,b=w.createBody({type:fixed?'static':'dynamic',position:new P.Vec2(x,y),angle,angularDamping:.02});
   b.createFixture({shape:new P.Polygon(poly.map(p=>new P.Vec2(p.x,p.y))),density:1,friction,restitution:bounce,filterCategoryBits:kind,filterMaskBits:meets});
   b.setUserData({i,key,kind,behind:null,reach:Math.max(...poly.map(p=>Math.hypot(p.x,p.y)))});
   list.push(b);before.push([0,0,0,0]);
   if(e.state.length<7*list.length){const s=new Float32Array(2*e.state.length);s.set(e.state);e.state=s}
   note(i);return i
  },
  remove(i){if(grip===i)e.release();w.destroyBody(list[i]);list[i]=null},
  fix(i,fixed){list[i].setType(fixed?'static':'dynamic');list[i].setAwake(true);note(i)},
  wake(i){list[i].setAwake(true)},
  push(i,vx,vy,spin){const b=list[i];b.setAwake(true);b.setLinearVelocity(new P.Vec2(vx,vy));b.setAngularVelocity(spin);note(i)},
  meets(i,meets){const b=list[i];b.getFixtureList().setFilterData({groupIndex:0,categoryBits:b.getUserData().kind,maskBits:meets})},
  hide(i,key){const b=list[i];(b.getUserData().behind||=new Set()).add(key);b.setAwake(true)},
  slip(i,friction){
   list[i].getFixtureList().setFriction(friction);
   for(let k=list[i].getContactList();k;k=k.next)k.contact.setFriction(friction)
  },
  touching(i){
   const out=[];
   for(let c=list[i].getContactList();c;c=c.next)if(c.contact.isTouching()&&c.contact.isEnabled())out.push(c.other.getUserData().i);
   return out
  },
  hold(i,x,y){e.release();grip=i;rod=w.createJoint(new P.MouseJoint({maxForce:4000*list[i].getMass(),frequencyHz:7,dampingRatio:.9},list[0],list[i],new P.Vec2(x,y)));list[i].setAwake(true)},
  drag(x,y){rod?.setTarget(new P.Vec2(x,y))},
  release(){if(rod)w.destroyJoint(rod);rod=grip=null},
  step(dt,j,v){
   least=j;speed=v;blows=[];
   const s=e.state;
   for(let i=0;i<list.length;i++)if(list[i]){const u=before[i],k=7*i;u[0]=s[k+3];u[1]=s[k+4];u[2]=s[k+5];u[3]=Math.hypot(u[0],u[1])+Math.abs(u[2])*list[i].getUserData().reach}
   if(w.getBodyCount()>300)w.step(dt,6,3);else w.step(dt,8,4);
   for(let i=0;i<list.length;i++)if(list[i])note(i);
   return blows
  }
 };
 const note=i=>{
  const b=list[i],s=e.state,k=7*i,p=b.getPosition(),v=b.getLinearVelocity();
  s[k]=p.x;s[k+1]=p.y;s[k+2]=b.getAngle();s[k+3]=v.x;s[k+4]=v.y;s[k+5]=b.getAngularVelocity();s[k+6]=b.isDynamic()&&b.isAwake()?1:0
 };
 return e
}});
if(typeof module!=='undefined')module.exports=towerPlanck;
