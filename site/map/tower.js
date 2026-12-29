'use strict';
// The Tower view: a theorem standing on the results it uses. tower-core.js decides
// what is shown, where it stands and what falls; this file draws it and takes input.
const TOWERS=[
 {title:"Bosons bunch, fermions keep apart",tops:["PhyslibQuantumMechanics.ManyParticles.Fock.g2_bose","PhyslibQuantumMechanics.ManyParticles.Fock.g2_fermi"],pull:"PhyslibQuantumMechanics.ManyParticles.IsThermal.isWickState",
  why:"Two opposite laws share one foundation. Wick’s theorem holds up both, so pull it and both fall.",
  show:["PhyslibQuantumMechanics.ManyParticles.IsThermal.g2","PhyslibQuantumMechanics.ManyParticles.IsThermal.isWickState","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_bose","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_fermi","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean","PhyslibQuantumMechanics.ManyParticles.IsThermal.corr1_field","PhyslibQuantumMechanics.ManyParticles.IsThermal.cre_ann","PhyslibQuantumMechanics.ManyParticles.Fock.summable_weight_mul_pow","PhyslibQuantumMechanics.ManyParticles.IsWickState.pair_density"],
  names:{"PhyslibQuantumMechanics.ManyParticles.IsWickState.pair_density":"Pair density","PhyslibQuantumMechanics.ManyParticles.IsThermal.corr1_field":"G₁ of a thermal state","PhyslibQuantumMechanics.ManyParticles.IsThermal.g2":"Hanbury Brown and Twiss","PhyslibQuantumMechanics.ManyParticles.Fock.g2_bose":"Bosons bunch","PhyslibQuantumMechanics.ManyParticles.Fock.g2_fermi":"Fermions keep apart","PhyslibQuantumMechanics.ManyParticles.IsThermal.isWickState":"Wick’s theorem","PhyslibQuantumMechanics.ManyParticles.IsThermal.cre_ann":"Occupation numbers","PhyslibQuantumMechanics.ManyParticles.Fock.summable_weight_mul_pow":"The state sum is finite","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean":"The thermal mean","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_bose":"Bosons at a temperature","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_fermi":"Fermions at a temperature"}},
 {title:"Light into a black hole",tops:["PhysLibRelativity.GR.RayFate.absorbed_super"],pull:"PhysLibRelativity.GR.lapse",
  why:"Every light ray above the critical impact parameter that starts inside the photon sphere falls in. Everything here rests on one line of general relativity.",
  show:["PhysLibRelativity.GR.RayFate.RayTo.absorbed_of_super","PhysLibRelativity.GR.lapse","PhysLibRelativity.GR.RayFate.RayTo.exists_life_le_of_super","PhysLibRelativity.GR.RayFate.MaximalRay.reaches","PhysLibRelativity.GR.RayFate.exists_rayTo","PhysLibRelativity.GR.RayFate.MaximalRay.crosses","PhysLibRelativity.GR.RayFate.MaximalRay.tendsto_zero","PhysLibRelativity.GR.RayFate.RayTo.exists_maximal","PhysLibRelativity.GR.RayFate.RayTo.unique","PhysLibRelativity.GR.RayFate.RayTo.stays_inside","PhysLibRelativity.GR.photonSphere_forbidden_of_gt","PhysLibRelativity.GR.VeffNull"],
  names:{"PhysLibRelativity.GR.RayFate.exists_rayTo":"Every start has a ray","PhysLibRelativity.GR.RayFate.RayTo.unique":"One start, one ray","PhysLibRelativity.GR.RayFate.RayTo.exists_maximal":"Follow the ray to its end","PhysLibRelativity.GR.RayFate.MaximalRay.reaches":"It passes every radius","PhysLibRelativity.GR.RayFate.MaximalRay.crosses":"It crosses the horizon","PhysLibRelativity.GR.RayFate.MaximalRay.tendsto_zero":"It reaches r = 0","PhysLibRelativity.GR.RayFate.RayTo.stays_inside":"It stays inside","PhysLibRelativity.GR.RayFate.RayTo.exists_life_le_of_super":"The ray ends in finite time","PhysLibRelativity.GR.RayFate.RayTo.absorbed_of_super":"Every such ray is absorbed","PhysLibRelativity.GR.RayFate.absorbed_super":"Light falls in","PhysLibRelativity.GR.VeffNull":"Effective potential","PhysLibRelativity.GR.photonSphere_forbidden_of_gt":"The photon sphere is a barrier","PhysLibRelativity.GR.lapse":"f(r) = 1 − 2M/r"}},
 {title:"Heisenberg’s uncertainty",tops:["PhyslibQuantumMechanics.Uncertainty.position_momentum"],pull:"PhyslibQuantumMechanics.Uncertainty.integral_cross",
  why:"The whole proof is here, nothing left out: Δx Δp ≥ ħ/2 comes down to one integration by parts.",
  show:["PhyslibQuantumMechanics.Uncertainty.spread_mul_spread_ge","PhyslibQuantumMechanics.Uncertainty.sq_integral_deriv_le","PhyslibQuantumMechanics.Uncertainty.integral_combination","PhyslibQuantumMechanics.Uncertainty.integral_cross","PhyslibQuantumMechanics.Uncertainty.integrable_slope_sub","PhyslibQuantumMechanics.Uncertainty.Nice","PhyslibQuantumMechanics.Uncertainty.hasDerivAt_normSq"],
  names:{"PhyslibQuantumMechanics.Uncertainty.Nice":"A well-behaved wave","PhyslibQuantumMechanics.Uncertainty.hasDerivAt_normSq":"Slope of |f|²","PhyslibQuantumMechanics.Uncertainty.integral_cross":"Integration by parts","PhyslibQuantumMechanics.Uncertainty.integrable_slope_sub":"The momentum spread exists","PhyslibQuantumMechanics.Uncertainty.integral_combination":"A square is never negative","PhyslibQuantumMechanics.Uncertainty.sq_integral_deriv_le":"The general relation","PhyslibQuantumMechanics.Uncertainty.spread_mul_spread_ge":"The same with square roots","PhyslibQuantumMechanics.Uncertainty.position_momentum":"Δx Δp ≥ ħ/2"}},
 {title:"When a Bell test succeeds",tops:["PhyslibQuantumMechanics.Bell.exists_violation_iff"],pull:"PhyslibQuantumMechanics.Bragg.ph",
  why:"A Bell test needs a visibility above 1/√2. Most of that proof hangs on one small thing, the phase of a laser pulse.",
  show:["PhyslibQuantumMechanics.Bell.exists_violation_affine_iff","PhyslibQuantumMechanics.Bell.chsh_pulses","PhyslibQuantumMechanics.Bragg.ph","PhyslibQuantumMechanics.Bell.corr_splitter","PhyslibQuantumMechanics.Bell.abs_bellS_cos_le","PhyslibQuantumMechanics.Bell.bellS_cos_max","PhyslibQuantumMechanics.Bell.outProb_splitter","PhyslibQuantumMechanics.Bragg.splitter","PhyslibQuantumMechanics.Bell.momentumPair","PhyslibQuantumMechanics.Bell.amp_splitter","PhyslibQuantumMechanics.Bell.bellS"],
  names:{"PhyslibQuantumMechanics.Bragg.ph":"Laser phase","PhyslibQuantumMechanics.Bragg.splitter":"50:50 laser pulse","PhyslibQuantumMechanics.Bell.momentumPair":"Entangled pair","PhyslibQuantumMechanics.Bell.amp_splitter":"Outcome amplitudes","PhyslibQuantumMechanics.Bell.outProb_splitter":"Four outcomes","PhyslibQuantumMechanics.Bell.corr_splitter":"The Bell correlation","PhyslibQuantumMechanics.Bell.bellS":"The CHSH sum","PhyslibQuantumMechanics.Bell.chsh_pulses":"S = 2√2","PhyslibQuantumMechanics.Bell.abs_bellS_cos_le":"Never more than 2√2","PhyslibQuantumMechanics.Bell.bellS_cos_max":"The best settings","PhyslibQuantumMechanics.Bell.exists_violation_affine_iff":"With a background","PhyslibQuantumMechanics.Bell.exists_violation_iff":"Visibility above 1/√2"}},
 {title:"Bose–Einstein condensation",tops:["PhyslibColdAtoms.HarmonicTrap.tendsto_condensedFraction"],pull:"PhyslibColdAtoms.excited_le_saturated",
  why:"Below the critical temperature the atoms crowd into the lowest level, because all the others together can only hold so many.",
  show:["PhyslibColdAtoms.tendsto_condensed_fraction","PhyslibColdAtoms.tendsto_condensed","PhyslibColdAtoms.excited_le_saturated","PhyslibColdAtoms.tendsto_excited","PhyslibColdAtoms.HarmonicTrap.criticalTemp_pow","PhyslibColdAtoms.existsUnique_fugacity","PhyslibColdAtoms.fugacity_spec","PhyslibColdAtoms.excited_eq_series","PhyslibColdAtoms.hasSum_excited","PhyslibColdAtoms.HarmonicTrap.criticalTemp","PhyslibColdAtoms.zetaSum","PhyslibColdAtoms.total"],
  names:{"PhyslibColdAtoms.HarmonicTrap.criticalTemp":"Critical temperature","PhyslibColdAtoms.HarmonicTrap.criticalTemp_pow":"Just full when critical","PhyslibColdAtoms.HarmonicTrap.tendsto_condensedFraction":"Condensed fraction","PhyslibColdAtoms.hasSum_excited":"Summing the series","PhyslibColdAtoms.excited_eq_series":"Excited atoms as a series","PhyslibColdAtoms.excited_le_saturated":"The other levels saturate","PhyslibColdAtoms.total":"All atoms","PhyslibColdAtoms.existsUnique_fugacity":"One fugacity for each N","PhyslibColdAtoms.fugacity_spec":"It gives N atoms","PhyslibColdAtoms.tendsto_excited":"How many they can hold","PhyslibColdAtoms.tendsto_condensed":"Bose–Einstein condensation","PhyslibColdAtoms.tendsto_condensed_fraction":"Fraction of all atoms","PhyslibColdAtoms.zetaSum":"ζ(d)"}},
 {title:"Special relativity from two lines",tops:["PhysLibRelativity.SR.time_dilation","PhysLibRelativity.SR.length_contraction","PhysLibRelativity.SR.relativity_of_simultaneity","PhysLibRelativity.SR.doppler_forward","PhysLibRelativity.SR.boost_mul_boost"],pull:"Lorentz.Vector.boost_time_eq",
  why:"Five famous effects, and two lines about what a boost does. Pull the line about time and only one effect is left.",
  show:["Lorentz.Vector.boost_time_eq","Lorentz.Vector.boost_inr_self_eq","PhysLibRelativity.SR.boost_smul_boost_smul"],
  names:{"PhysLibRelativity.SR.boost_smul_boost_smul":"Two boosts in a row","PhysLibRelativity.SR.boost_mul_boost":"Velocity addition","PhysLibRelativity.SR.time_dilation":"Time dilation","PhysLibRelativity.SR.length_contraction":"Length contraction","PhysLibRelativity.SR.relativity_of_simultaneity":"Relativity of simultaneity","PhysLibRelativity.SR.doppler_forward":"Doppler shift","Lorentz.Vector.boost_time_eq":"A boost acts on time","Lorentz.Vector.boost_inr_self_eq":"A boost acts on position"}},
 {title:"Largest entropy, lowest free energy",tops:["PhyslibStatisticalMechanics.IsDiscrete.entropy_le","PhyslibStatisticalMechanics.IsDiscrete.helmholtzFreeEnergy_le"],pull:"PhyslibStatisticalMechanics.negMulLog_le",
  why:"Why heat settles into the Boltzmann distribution. Both laws come down to one inequality about the logarithm.",
  show:["PhyslibStatisticalMechanics.entropy_le_gibbs","PhyslibStatisticalMechanics.entropy_le_mean_add_log","PhyslibStatisticalMechanics.negMulLog_le","PhyslibStatisticalMechanics.summable_entropy","PhyslibStatisticalMechanics.entropy_gibbs","PhyslibStatisticalMechanics.IsDiscrete.thermodynamicEntropy_eq","PhyslibStatisticalMechanics.IsDiscrete.partitionFunction_eq","PhyslibStatisticalMechanics.IsDiscrete.mathematicalPartitionFunction_eq","PhyslibStatisticalMechanics.IsDiscrete"],
  names:{"PhyslibStatisticalMechanics.IsDiscrete":"States one by one","PhyslibStatisticalMechanics.IsDiscrete.mathematicalPartitionFunction_eq":"Partition function","PhyslibStatisticalMechanics.IsDiscrete.partitionFunction_eq":"Partition function with h","PhyslibStatisticalMechanics.IsDiscrete.thermodynamicEntropy_eq":"Thermodynamic entropy","PhyslibStatisticalMechanics.IsDiscrete.entropy_le":"Largest entropy","PhyslibStatisticalMechanics.entropy_gibbs":"Entropy of the Gibbs weights","PhyslibStatisticalMechanics.negMulLog_le":"A bound on −q log q","PhyslibStatisticalMechanics.summable_entropy":"The entropy is finite","PhyslibStatisticalMechanics.entropy_le_mean_add_log":"Gibbs’ inequality","PhyslibStatisticalMechanics.entropy_le_gibbs":"Maximum entropy","PhyslibStatisticalMechanics.IsDiscrete.helmholtzFreeEnergy_le":"Lowest free energy"}},
 {title:"The optical theorem",tops:["PhyslibColdAtoms.Scattering.integral_norm_sq_waveSum"],pull:"PhyslibColdAtoms.Scattering.legendre_ode",
  why:"The atoms scattered in all directions are the ones missing from the beam straight ahead. That balance hangs on Legendre’s equation.",
  show:["PhyslibColdAtoms.Scattering.integral_waveSum_mul_conj","PhyslibColdAtoms.Scattering.integral_waveSum_mul_legendre","PhyslibColdAtoms.Scattering.integral_legendre_mul_self","PhyslibColdAtoms.Scattering.integral_legendre_mul_of_ne","PhyslibColdAtoms.Scattering.integral_legendre_sq","PhyslibColdAtoms.Scattering.integral_legendre_mul_axis","PhyslibColdAtoms.Scattering.integral_mul_legendre","PhyslibColdAtoms.Scattering.legendre_ode","PhyslibColdAtoms.Scattering.measurePreserving_turn","PhyslibColdAtoms.Scattering.hasSum_integral_waveSum","PhyslibColdAtoms.Scattering.legendre"],
  names:{"PhyslibColdAtoms.Scattering.measurePreserving_turn":"Turning keeps solid angle","PhyslibColdAtoms.Scattering.legendre":"Legendre polynomials","PhyslibColdAtoms.Scattering.legendre_ode":"Legendre’s equation","PhyslibColdAtoms.Scattering.integral_mul_legendre":"Averages about an axis","PhyslibColdAtoms.Scattering.integral_legendre_mul_axis":"Nothing shared on an axis","PhyslibColdAtoms.Scattering.integral_legendre_sq":"Size of one wave","PhyslibColdAtoms.Scattering.integral_legendre_mul_of_ne":"Different waves do not mix","PhyslibColdAtoms.Scattering.integral_legendre_mul_self":"One wave repeats itself","PhyslibColdAtoms.Scattering.hasSum_integral_waveSum":"Sum and integral swap","PhyslibColdAtoms.Scattering.integral_waveSum_mul_legendre":"The amplitude on one wave","PhyslibColdAtoms.Scattering.integral_waveSum_mul_conj":"The same for two beams","PhyslibColdAtoms.Scattering.integral_norm_sq_waveSum":"The optical theorem"}}
];
const tower=(()=>{
const C=towerCore,HEADROOM=34,GROUND=26,PALE='#f1f4f9',INK='#455469',FONT='"Times New Roman",Times,serif';
const v={
 root:'',missing:'',preset:null,tops:[],shown:[],standing:[],past:[],plan:null,uses:null,no:new Map(),
 target:-1,hover:-1,z:1,zoom:1,panX:0,w:0,h:0,sim:null,film:null,back:null,fade:0,raf:0,down:null,drawn:false
};
let canvas,ctx,engine=null;
const byName=name=>idx.has(name)?idx.get(name):-1;
const active=()=>state.layout==='tower'&&state.view==='map'&&state.method!=='list';
const calm=()=>!!motion.media?.matches||el('motion')?.value==='off';
const pace=()=>el('motion')?.value==='slow'?.35:1;
const count=(n,one,many=one+'s')=>fmt(n)+' '+(n===1?one:many);

// Names: a preset's own, else the opening words of the summary, else the Lean name.
function title(i){
 const n=nodes[i],own=v.preset?.names?.[n.name];
 if(own)return own;
 const head=(n.headline||'').replace(/[.:,;]$/,'');
 return head&&head.length<=32?head:short(n)
}
function resolve(name){
 if(!name)return '';
 if(idx.has(name))return name;
 const mark=mapBookmark(name,idx,nodes);
 return mark?.result!=null&&nodes[mark.result]?nodes[mark.result].name:''
}
const narrow=()=>(v.w||window.innerWidth)<560;

// ---- Raising a tower ---------------------------------------------------------
function open(name,push=false){
 const found=resolve(name);
 if(found&&found===v.root&&v.shown.length){v.missing='';refresh(push);return}
 stop();
 v.root=found;v.missing=found?'':name||'';state.towerRoot=found;
 v.preset=TOWERS.find(t=>t.tops[0]===found)||null;
 v.zoom=1;v.panX=0;v.target=v.hover=-1;v.past=[];v.shown=[];v.plan=null;
 if(active()){setup();raise()}
 if(state.sel>=0&&!v.no.has(state.sel))closeInspector(false);
 refresh(push)
}
function raise(){
 v.shown=[];v.plan=null;v.no=new Map();v.standing=[];v.tops=[];
 if(!v.root)return;
 const small=narrow(),limit=small?9:14;
 v.tops=(v.preset?.tops||[v.root]).map(byName).filter(i=>i>=0);
 const all=v.preset?[...v.tops,...v.preset.show.map(byName).filter(i=>i>=0)]:C.choose(nodes,v.tops,limit).shown;
 const cone=new Set();for(const t of v.tops)for(const i of C.reach(nodes,t))cone.add(i);
 v.cone=cone;
 // Where the page is narrow, leave results out from the end of the list until the names can be read.
 for(let n=small?Math.min(all.length,10):all.length;;n--){
  v.shown=all.slice(0,n);v.uses=C.supports(nodes,v.shown);place();
  if(n<=v.tops.length+3||v.plan.width<=(v.w||900)*1.2)break
 }
 v.standing=v.shown.slice()
}
function measure(i){
 const c=ctx,small=narrow();
 c.font='bold '+(small?13:14.5)+'px '+FONT;const a=c.measureText(title(i)).width+(small?38:48);
 c.font=(small?11:12)+'px '+FONT;const b=c.measureText(note(i)).width+(small?20:28);
 return Math.max(small?84:104,Math.ceil(Math.max(a,b)))
}
function place(){
 // Numbers are part of the labels, so guess them in list order first.
 v.shown.forEach((i,k)=>v.no.set(i,k+1));
 const width=Math.max(320,(v.w||900)-36);
 v.plan=C.layout(v.shown,v.uses.edges,{width,label:measure,taller:narrow()?4:2});v.fitted=v.w;
 // Read like a page: from the top row down, and from left to right.
 const order=v.plan.slabs.slice().sort((a,b)=>(v.tops.includes(b.id)-v.tops.includes(a.id))||b.row-a.row||a.x-b.x);
 order.forEach((s,k)=>v.no.set(s.id,k+1));
 v.shown=order.map(s=>s.id)
}
const numbers=set=>[...set].filter(i=>v.no.has(i)).map(i=>v.no.get(i)).sort((a,b)=>a-b);
// What a block says it uses: every direct use, and in brackets what it reaches
// through results that are not shown.
function note(i){
 const direct=numbers(v.uses.direct.get(i)),far=numbers(v.uses.edges.filter(e=>e.user===i&&!e.direct).map(e=>e.used));
 const list=[...direct,...far.map(k=>'('+k+')')];
 if(list.length)return 'uses '+list.join(', ');
 if(nodes[i].ext)return 'from '+repos[nodes[i].lib].name;
 const more=C.reach(nodes,i).size-1;
 return more?'rests on '+fmt(more)+' more':nodes[i].kind==='theorem'?'uses nothing else here':'a starting point'
}

// ---- Pulling -----------------------------------------------------------------
const willFall=i=>C.falls(v.uses.below,v.standing,i);
function load(){
 if(typeof planck!=='undefined')return Promise.resolve(engine=planck);
 return engine||(engine=new Promise((yes,no)=>{
  const s=document.createElement('script');s.src='vendor/planck.min.js';
  s.onload=()=>yes(engine=planck);s.onerror=()=>{engine=null;no(Error('planck.min.js'))};document.head.append(s)
 }))
}
const canPull=(i=v.target)=>i>=0&&v.standing.includes(i)&&!v.back&&!(v.sim&&!v.sim.out);
function pull(i,grip=null){
 if(!canPull(i))return false;
 settle();
 v.target=i;
 if(calm()||typeof planck==='undefined'){commit(i);v.past[v.past.length-1].film=null;refresh();return true}
 const s=v.plan.slabs.find(q=>q.id===i),side=s.x<0?-1:1,edge=v.w/2/v.z-4;
 v.sim=C.collapse(planck,v.plan,v.standing,i,v.uses.below,{wall:Math.max(edge,v.plan.width/2+20),grip,auto:grip?0:side});
 v.sim.reel=[];v.fade=0;v.film=v.sim;
 if(!grip)commit(i);
 refresh();run();return true
}
function commit(i){
 const fell=willFall(i);
 v.past.push({standing:v.standing.slice(),pulled:i,fell,film:v.sim});
 const gone=new Set(fell);v.standing=v.standing.filter(k=>!gone.has(k));
 v.hover=-1;
 say(i,fell)
}
function say(i,fell){
 const rest=fell.length-1,top=v.tops.filter(t=>fell.includes(t)&&t!==i);
 v.last=rest?`Pulled ${v.no.get(i)}, and ${rest===1?'one result that rests on it fell':fmt(rest)+' results that rest on it fell'}${top.length?', '+(top.length===v.tops.length&&v.tops.length>1?'both tops':'“'+title(top[0])+'”')+' included':''}.`:`Pulled ${v.no.get(i)}. Nothing else here rests on it.`
}
// Finish at once whatever is still moving.
function settle(){
 cancelAnimationFrame(v.raf);v.raf=0;
 if(v.sim&&v.down?.tug)v.down=null;
 v.sim=null;v.back=null;v.fade=0
}
function stop(){settle();v.last='';v.down=null}
function undo(){
 const p=v.past.pop();if(!p)return;
 settle();v.last='';
 const reel=p.film?.reel;
 v.standing=p.standing;v.target=p.pulled;
 if(reel?.length>2&&!calm()){v.back={film:p.film,at:reel.length-1};run()}
 refresh()
}
function reset(){
 if(!v.shown.length)return;
 if(v.past.length===1){undo();return}
 settle();v.last='';v.past=[];v.standing=v.shown.slice();refresh()
}
function run(){
 if(v.raf)return;
 let then=performance.now();
 const tick=now=>{
  const dt=Math.min(.034,(now-then)/1000)*pace();then=now;v.raf=0;
  if(v.sim){
   const s=v.sim;s.step(dt);
   if(s.reel.length<900){const f=s.parts.map(q=>q.loose&&!q.gone?s.pose(q):null);f.time=s.time;s.reel.push(f)}
   if(v.down?.tug&&s.out&&!v.down.done){v.down.done=true;commit(s.pulled);refresh()}
   if(s.out&&!v.down?.tug&&(s.time>4.6||s.time>1.6&&s.still())){v.fade+=dt/.7;if(v.fade>=1){v.sim=null;v.fade=0;refresh()}}
  }else if(v.back){
   v.back.at-=dt*60*3.2;if(v.back.at<=0)v.back=null
  }
  paint();
  if(v.sim||v.back)v.raf=requestAnimationFrame(tick);else refresh()
 };
 v.raf=requestAnimationFrame(tick)
}

// ---- Drawing -----------------------------------------------------------------
const X=x=>v.w/2+v.panX+x*v.z,Y=y=>v.h-GROUND-y*v.z;
function tint(i,falling,under){
 if(falling?.has(i))return {line:'#c2410c',fill:'#fff3ea',mark:true};
 if(under?.has(i))return {line:'#1d4ed8',fill:'#edf2ff',mark:true};
 return {line:INK,fill:PALE}
}
// A raised edge, as browsers drew the borders of tables and buttons.
function bevel(c,w,h,fill,line,k=1){
 c.fillStyle=fill;c.fillRect(-w/2,-h/2,w,h);
 const e=2.5*k;
 c.fillStyle='#fff';c.fillRect(-w/2,-h/2,w,e);c.fillRect(-w/2,-h/2,e,h);
 c.fillStyle='rgba(55,72,98,.30)';c.fillRect(-w/2,h/2-e,w,e);c.fillRect(w/2-e,-h/2,e,h);
 c.strokeStyle=line;c.lineWidth=1.1*k;c.strokeRect(-w/2,-h/2,w,h)
}
function slab(c,s,p,look,alpha=1){
 const z=v.z,w=s.w*z,h=s.h*z,n=nodes[s.id],small=narrow(),top=v.tops.includes(s.id);
 c.save();c.globalAlpha=alpha;c.translate(X(p.x),Y(p.y));c.rotate(-(p.rot||0));
 bevel(c,w,h,look.fill,look.line,z);
 if(top){c.strokeStyle=look.line;c.lineWidth=1*z;c.strokeRect(-w/2+3*z,-h/2+3*z,w-6*z,h-6*z)}
 if(look.target){c.strokeStyle='#000';c.lineWidth=2.4;c.strokeRect(-w/2,-h/2,w,h)}
 const t=v.no.get(s.id)+'  '+title(s.id),size=(small?13:14.5)*z;
 c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#000';c.font='bold '+size+'px '+FONT;
 const tw=c.measureText(t).width,r=3.6*z;
 c.fillText(t,r*1.6,-2*z);
 c.fillStyle=colors[n.lib];const dx=-tw/2-r*.9,dy=-6.5*z;c.beginPath();
 if(n.type===1){c.moveTo(dx,dy-r*1.2);c.lineTo(dx+r*1.2,dy);c.lineTo(dx,dy+r*1.2);c.lineTo(dx-r*1.2,dy)}
 else if(n.type===2)c.rect(dx-r*.9,dy-r*.9,r*1.8,r*1.8);
 else c.arc(dx,dy,r,0,7);
 c.fill();
 c.fillStyle='#485365';c.font=(small?11:12)*z+'px '+FONT;c.fillText(note(s.id),0,11.2*z);
 c.restore()
}
function post(c,s,p,look,alpha=1){
 const z=v.z,w=s.w*z,h=s.h*z,cap=Math.min(4*z,h*.2),web=s.w>40?w*.86:w*.56;
 c.save();c.globalAlpha=alpha;c.translate(X(p.x),Y(p.y));c.rotate(-(p.rot||0));
 c.strokeStyle=look.line;c.lineWidth=1.1*z;
 c.fillStyle=s.direct?(look.mark?look.fill:'#dfe5ee'):'#fff';
 c.fillRect(-web/2,-h/2,web,h);
 if(!s.direct)c.setLineDash([4*z,3*z]);
 c.beginPath();c.moveTo(-web/2,-h/2+cap);c.lineTo(-web/2,h/2-cap);c.moveTo(web/2,-h/2+cap);c.lineTo(web/2,h/2-cap);c.stroke();c.setLineDash([]);
 for(const y of [-h/2,h/2-cap]){c.fillStyle=look.mark?look.fill:'#eef1f6';c.fillRect(-w/2,y,w,cap);c.strokeRect(-w/2,y,w,cap)}
 c.restore()
}
// A broken piece still shows its own part of the block's face, lettering included.
function piece(c,q,p,look,alpha){
 const z=v.z,cos=Math.cos(p.rot),sin=Math.sin(p.rot);
 c.save();c.translate(X(p.x),Y(p.y));c.rotate(-p.rot);
 const edge=()=>{c.beginPath();q.poly.forEach((a,k)=>{const x=(a.x-q.mid.x)*z,y=-(a.y-q.mid.y)*z;k?c.lineTo(x,y):c.moveTo(x,y)});c.closePath()};
 c.save();edge();c.clip();
 c.rotate(p.rot);c.translate(-X(p.x),-Y(p.y));
 (q.kind==='slab'?slab:post)(c,q.s,{x:p.x-q.mid.x*cos+q.mid.y*sin,y:p.y-q.mid.x*sin-q.mid.y*cos,rot:p.rot},{...look,target:false},alpha);
 c.restore();
 if(q.kind==='slab'||q.s.direct){c.globalAlpha=alpha;c.strokeStyle=look.target?'#000':look.line;c.lineWidth=look.target?1.8:1.1*z;c.lineJoin='round';edge();c.stroke()}
 c.restore()
}
function ghost(c,s){
 const z=v.z;c.save();c.translate(X(s.x),Y(s.y));c.setLineDash([2,4]);c.strokeStyle='#98a3b5';c.lineWidth=1;
 c.strokeRect(-s.w*z/2,-s.h*z/2,s.w*z,s.h*z);
 c.fillStyle='#6b7688';c.textAlign='center';c.textBaseline='middle';c.font=13*z+'px '+FONT;c.fillText(v.no.get(s.id),0,0);c.restore()
}
function paint(){
 if(!ctx||!v.w)return;
 const c=ctx,w=v.w,h=v.h;
 c.clearRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,0,w,h);
 // The ground, hatched as in an engineering drawing.
 const g=h-GROUND;c.save();c.beginPath();c.rect(0,g,w,10);c.clip();c.strokeStyle='#9aa6b8';c.lineWidth=1;c.beginPath();
 for(let x=-10;x<w+10;x+=8){c.moveTo(x,g+10);c.lineTo(x+10,g)}c.stroke();c.restore();
 c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.moveTo(0,g+.5);c.lineTo(w,g+.5);c.stroke();
 if(!v.plan){
  c.fillStyle='#000';c.textAlign='center';c.font='20px '+FONT;c.fillText(v.missing?'That result is not in this snapshot':'Choose a tower, or find any result',w/2,h*.45);return
 }
 const film=v.sim||v.back?.film,frame=v.back?film.reel[Math.max(0,Math.floor(v.back.at))]:null;
 const loose=new Set();if(film)for(const q of film.parts)if(q.loose)loose.add(q.s);
 const standing=new Set(v.standing),aim=!v.sim&&!v.back?(v.hover>=0?v.hover:v.target):-1,lit=aim>=0&&standing.has(aim);
 const falling=lit?new Set(willFall(aim)):film&&!v.back?film.fallen:null,under=lit?new Set([...v.uses.below.get(aim)]):null;
 const home=s=>({x:s.x,y:s.y});
 for(const s of v.plan.slabs)if(!standing.has(s.id)&&!loose.has(s))ghost(c,s);
 for(const s of v.plan.posts)if(standing.has(s.user)&&!loose.has(s)){
  const look=lit&&falling.has(s.user)&&falling.has(s.used)?tint(s.user,falling):lit&&(s.user===aim||under.has(s.user))?tint(s.used,null,under):tint(-1);
  post(c,s,home(s),look)
 }
 // A post that passes behind a block stops short of its edges, so it never seems to touch.
 for(const s of v.plan.slabs)if(standing.has(s.id)&&!loose.has(s)){
  if(v.plan.posts.some(p=>p.behind.includes(s.id)&&standing.has(p.user))){c.fillStyle='#fff';c.fillRect(X(s.x-s.w/2)-1,Y(s.y+s.h/2)-5*v.z,s.w*v.z+2,s.h*v.z+10*v.z);
   for(const p of v.plan.posts)if(standing.has(p.user)&&!loose.has(p)&&(p.user===s.id||p.used===s.id)){c.save();c.beginPath();c.rect(X(s.x-s.w/2)-1,Y(s.y+s.h/2)-5*v.z,s.w*v.z+2,s.h*v.z+10*v.z);c.clip();post(c,p,home(p),lit&&falling.has(p.user)&&falling.has(p.used)?tint(p.user,falling):lit&&(p.user===aim||under.has(p.user))?tint(p.used,null,under):tint(-1));c.restore()}}
 }
 for(const s of v.plan.slabs)if(standing.has(s.id)&&!loose.has(s))slab(c,s,home(s),{...tint(s.id,falling,under),target:s.id===aim&&lit});
 if(film){
  const alpha=v.sim?1-Math.min(1,v.fade):1;
  for(const layer of ['post','slab','own'])film.parts.forEach((q,k)=>{
   if(!q.loose||(q.own?'own':q.kind)!==layer)return;
   const at=frame?frame[k]:q.gone?null:film.pose(q);if(!at)return;
   const look=q.kind==='slab'?{...tint(q.s.id,film.fallen),target:!!q.own&&!v.back}:{line:INK,fill:'#fff'};
   if(q.shard)piece(c,q,at,look,alpha);else (q.kind==='slab'?slab:post)(c,q.s,at,look,alpha)
  });
  c.save();c.globalAlpha=alpha;c.fillStyle=INK;
  for(const chip of film.chips){const q=film.chip(chip,frame?frame.time:film.time);if(q)c.fillRect(X(q.x)-chip.r*v.z,Y(q.y)-chip.r*v.z,2*chip.r*v.z,2*chip.r*v.z)}
  c.restore()
 }
 // Uses that carry no weight, because a chain of other blocks already implies them.
 if(lit){
  c.save();c.strokeStyle='#1d4ed8';c.lineWidth=1.4;c.setLineDash([1.5,4]);c.lineCap='round';
  const at=i=>v.plan.slabs.find(s=>s.id===i),a=at(aim),held=new Set(v.uses.edges.filter(e=>e.user===aim).map(e=>e.used));
  for(const i of v.uses.direct.get(aim))if(!held.has(i)){
   const b=at(i),side=b.x>=a.x?1:-1,x1=X(a.x+side*a.w/2),y1=Y(a.y),x2=X(b.x+side*b.w/2),y2=Y(b.y),far=side>0?Math.max(x1,x2)+26:Math.min(x1,x2)-26;
   c.beginPath();c.moveTo(x1,y1);c.bezierCurveTo(far,y1,far,y2,x2,y2);c.stroke()
  }
  c.restore()
 }
}

// ---- Size --------------------------------------------------------------------
function resize(){
 setup();
 const stage=el('stage');if(!active()||!canvas||canvas.hidden)return;
 const w=stage.clientWidth;if(!w)return;
 const was=v.w;v.w=w;
 if(v.root&&!v.shown.length)raise();
 // Keep the standing tower as it is while someone plays; it only changes scale.
 else if(v.plan&&!v.past.length&&!v.sim&&!v.back&&was&&Math.abs(w-(v.fitted||w))>90){
  const small=was<560;if(small!==(w<560))raise();else place();
  list()
 }
 const pw=(v.plan?.width||600)+(w<560?14:36),ph=(v.plan?.height||260);
 // A tall tower shrinks a little on a wide screen, so that it and its buttons fit on one screen.
 const tall=w<560?1:Math.max(.8,((window.innerHeight||900)-150)/(ph+HEADROOM+GROUND));
 v.z=Math.min(1,w/pw,tall)*v.zoom;
 const roomy=document.body.classList.contains('expanded')?stage.clientHeight:0;
 const need=Math.ceil(ph*v.z+HEADROOM*Math.min(1,v.z)+GROUND);
 v.h=Math.max(roomy,need);
 const most=Math.max(0,(pw*v.z-w)/2);v.panX=Math.max(-most,Math.min(most,v.panX));
 // Expanded, the drawing fills the screen, and the board scrolls when the tower is taller.
 stage.style.minHeight=roomy?need+'px':'';if(!roomy)stage.style.height=v.h+'px';
 const d=Math.min(2.5,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(v.h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(v.h*d)}
 canvas.style.width=w+'px';canvas.style.height=v.h+'px';
 ctx.setTransform(d,0,0,d,0,0);paint()
}
function zoomBy(f){v.zoom=Math.max(.6,Math.min(2.4,v.zoom*f));resize();el('zoom').textContent=Math.round(v.zoom*100)+'%'}
function fit(){v.zoom=1;v.panX=0;resize();el('zoom').textContent='100%'}

// ---- The words around it -----------------------------------------------------
function setup(){
 if(canvas||typeof document==='undefined')return;
 canvas=el('towercanvas');if(!canvas)return;
 ctx=canvas.getContext('2d');canvas.tabIndex=0;
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);
 canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',cancel);
 canvas.addEventListener('pointerleave',()=>{if(!v.down&&v.hover>=0){v.hover=-1;refresh()}});
 canvas.addEventListener('keydown',key);
 const click=e=>{
  const b=e.target.closest('[data-tower]');if(!b||b.disabled)return;
  e.preventDefault();e.stopPropagation();
  const [act,arg]=b.dataset.tower.split(':');
  if(act==='open')open(TOWERS[+arg].tops[0],true);
  else if(act==='pull')pull(arg?+arg:v.target);
  else if(act==='aim'){v.target=+arg;refresh()}
  else if(act==='undo')undo();else if(act==='reset')reset();
  else if(act==='read'){if(v.target>=0)inspect(v.target)}
  else if(act==='root'){if(v.target>=0)open(nodes[v.target].name,true)}
  else if(act==='find'){const q=el('q');q.focus();el('lookup').scrollIntoView({block:'nearest'})}
 };
 el('towerpick').addEventListener('click',click);
 el('towerpick').addEventListener('change',e=>{const t=TOWERS[e.target.value===''?-1:+e.target.value];if(t)open(t.tops[0],true)});
el('towerdock').addEventListener('click',click);
 const over=e=>{const r=e.target.closest('tr[data-row]');const i=r?+r.dataset.row:-1;if(i!==v.hover&&!v.sim){v.hover=v.standing.includes(i)?i:-1;paint();line()}};
 el('towerdock').addEventListener('pointerover',over);el('towerdock').addEventListener('pointerleave',over);
 load().catch(()=>{});
 document.fonts?.ready?.then(()=>paint())
}
const button=(act,label,off=false)=>`<button type="button" data-tower="${act}" ${off?'disabled':''}>${label}</button>`;
function list(){
 const p=v.preset;
 const known=TOWERS.map((t,k)=>[t,k]).filter(([t])=>byName(t.tops[0])>=0),find='<button type="button" class="textlink" data-tower="find">any other result</button>';
 // On a phone the list would push the tower off the screen, so it becomes a menu.
 el('towerpick').innerHTML=(narrow()?`<p class="towerlist"><label>Tower <select data-tower-pick>${p?'':`<option value="" selected>${esc(v.tops.length?title(v.tops[0]):'choose one')}</option>`}${known.map(([t,k])=>`<option value="${k}" ${t===p?'selected':''}>${esc(t.title)}</option>`).join('')}</select></label> or ${find}</p>`
  :`<p class="towerlist"><b>Towers:</b> ${known.map(([t,k])=>t===p?`<b aria-current="true">${esc(t.title)}</b>`:`<a href="#map/tower?root=${encodeURIComponent(t.tops[0])}" data-tower="open:${k}">${esc(t.title)}</a>`).join('&nbsp;<span aria-hidden="true">·</span> ')}&nbsp;<span aria-hidden="true">·</span> ${find}</p>`)
  +(p?`<p class="towerwhy"><span>${esc(p.why)}</span> ${!v.no.has(byName(p.pull))?'':button('pull:'+byName(p.pull),'Pull '+v.no.get(byName(p.pull))+', '+esc(title(byName(p.pull))),!v.standing.includes(byName(p.pull)))}</p>`:'');
 el('towerdock').innerHTML=`<div class="towerbar"><p id="towerline" role="status"></p><div class="toweracts">${button('pull','Pull it out')}${button('undo','Undo')}${button('reset','Reset')}${button('read','Read statement')}${button('root','Build its own tower')}</div></div>
 <p class="towercaption"><b>Figure 1.</b> A post stands under a result for each result that it needs. A dashed post, or a number in brackets, leads through results that are not shown. <span class="above">Orange</span> blocks rest on the one you point at, and <span class="below">blue</span> blocks hold it up. The blocks fall under gravity as stone would, with one rule added: a proof needs all of its supports, so when one goes, the others go too. A falling block breaks where it is hit hard enough, after about half a storey of free fall for one of ordinary size. Larger blocks break more easily and small pieces less, as in real stone. What still stands never breaks, because a result does not depend on what rests on it.</p>
 <div class="wide"><table class="towertable"><thead><tr><th class="num">No.</th><th>Result</th><th class="kind">Kind</th><th>Uses</th><th class="num">Falls with it</th></tr></thead><tbody></tbody></table></div>`;
 rows();line()
}
function rows(){
 const body=el('towerdock').querySelector('tbody');if(!body)return;
 const up=new Set(v.standing);
 body.innerHTML=v.shown.map(i=>{
  const n=nodes[i],drop=up.has(i)?willFall(i).length-1:0,text=title(i),lean=short(n);
  return `<tr data-row="${i}" class="${up.has(i)?'':'fell'}${i===v.target?' picked':''}"><td class="num"><button type="button" class="textlink" data-tower="aim:${i}" aria-label="Point at ${v.no.get(i)}, ${esc(text)}">${v.no.get(i)}</button></td><td>${resultLink(n,esc(text))}${text===lean?'':` <code>${esc(lean)}</code>`}</td><td class="kind">${dot(n.lib)} ${kindLabel(n.kind)}</td><td>${esc(note(i).replace(/^uses /,''))}</td><td class="num">${up.has(i)?drop||'nothing':'fallen'}</td></tr>`
 }).join('')
}
function line(){
 const out=el('towerline');if(!out)return;
 const i=v.hover>=0?v.hover:v.target,on=i>=0&&v.standing.includes(i),drop=on?willFall(i).length-1:0;
 out.innerHTML=v.last&&!(on&&v.hover>=0)?esc(v.last):on?`<b>${v.no.get(i)} ${esc(title(i))}.</b> ${drop?'Pull it out and '+count(drop,'result falls','results fall')+' with it.':'Nothing here rests on it.'}`:v.shown.length>1?(window.matchMedia?.('(hover: none)').matches?'Tap a block to see what rests on it. Tap it again, or drag it out, to pull it.':'Point at a block to see what rests on it. Click it, or drag it out, to pull it.'):v.shown.length?'This result uses nothing else in the index, so it stands alone.':'';
 const q=a=>el('towerdock').querySelector(`[data-tower="${a}"]`);
 if(!q('pull'))return;
 q('pull').disabled=!canPull();q('undo').disabled=q('reset').disabled=!v.past.length;
 q('read').disabled=v.target<0;q('root').disabled=v.target<0||nodes[v.target].name===v.root
}
function refresh(push=false){
 if(!active())return;
 const n=v.shown.length,rest=v.cone?.size||0;
 el('heading').innerHTML=`<span class="stats">${!n?(v.missing?'No result named <b>'+esc(v.missing)+'</b> in this snapshot':'Pick a tower'):`<b>${esc(v.preset?.title||title(v.tops[0]))}</b> · ${n<rest?`a sample: ${fmt(n)} of the ${fmt(rest)} results in ${v.tops.length>1?'these proofs':'this proof'}`:n===1?'one result, which uses nothing else in the index':`all ${fmt(n)} results in this proof`}${v.past.length?' · '+fmt(v.standing.length)+' standing':''}`}</span>`;
 el('key').innerHTML='';el('loading').hidden=true;
 if(n)list();else{list();el('towerdock').innerHTML=''}
 resize();
 if(push)updateURL(true)
}
function show(){
 setup();if(!canvas)return;
 el('board').classList.add('tower-mode');el('stage').classList.remove('depth-grid');
 for(const k of ['graph','overlay','labels','tip','axis','jump'])el(k).hidden=true;
 for(const k of ['towercanvas','towerpick','towerdock','expand'])el(k).hidden=false;
 el('less').disabled=el('more').disabled=false;el('zoom').title='Reset tower size (F)';el('zoom').textContent=Math.round(v.zoom*100)+'%';
 v.w=el('stage').clientWidth;
 if(state.towerRoot!==v.root||!v.shown.length)open(state.towerRoot||v.missing||TOWERS[0].tops[0]);else refresh()
}
function hide(){
 if(!canvas||!el('board').classList.contains('tower-mode'))return;
 settle();el('board').classList.remove('tower-mode');
 for(const k of ['towercanvas','towerpick','towerdock'])el(k).hidden=true;
 for(const k of ['graph','overlay','labels'])el(k).hidden=false;
 el('stage').style.height=el('stage').style.minHeight=''
}
function select(i){v.target=v.no.has(i)?i:-1;if(v.target>=0)v.last='';if(active()){rows();line();paint()}}

// ---- Input -------------------------------------------------------------------
const spot=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
const world=p=>({x:(p.x-v.w/2-v.panX)/v.z,y:(v.h-GROUND-p.y)/v.z});
function hit(p){
 const q=world(p);
 const s=v.plan?.slabs.find(s=>v.standing.includes(s.id)&&Math.abs(q.x-s.x)<=s.w/2&&Math.abs(q.y-s.y)<=s.h/2);
 return s?s.id:-1
}
function down(e){
 if(!active()||e.button)return;
 const p=spot(e),i=v.sim&&!v.sim.out?-1:hit(p);
 v.down={i,p,at:p,touch:e.pointerType!=='mouse',panX:v.panX};
 if(i>=0||v.zoom>1)canvas.setPointerCapture?.(e.pointerId)
}
function move(e){
 if(!active())return;
 const p=spot(e),d=v.down;
 if(d){
  d.at=p;
  if(d.tug){const q=world(p);v.sim?.drag(q.x,q.y);return}
  if(Math.hypot(p.x-d.p.x,p.y-d.p.y)<6)return;
  d.moved=true;
  if(d.i>=0&&!calm()&&typeof planck!=='undefined'){
   const q=world(d.p);if(pull(d.i,q)){d.tug=true;v.down=d;const t=world(p);v.sim.drag(t.x,t.y);canvas.style.cursor='grabbing'}
  }else if(d.i<0&&v.zoom>1){v.panX=d.panX+p.x-d.p.x;resize()}
  return
 }
 if(e.pointerType!=='mouse')return;
 const i=v.sim||v.back?-1:hit(p);canvas.style.cursor=i>=0?'grab':'default';
 if(i!==v.hover){v.hover=i;if(i>=0)v.target=i;rows();line();paint()}
}
function lift(){
 const d=v.down;v.down=null;canvas.style.cursor='default';if(!d)return;
 if(d.tug){
  v.sim?.release();
  // Let go too soon and the block goes back where it was.
  if(v.sim&&!v.sim.out){v.back={film:v.sim,at:Math.max(0,v.sim.reel.length-1)};v.sim=null;run()}
  return
 }
 if(d.moved)return;
 if(d.i<0){v.target=-1;refresh();return}
 if(d.touch&&v.target!==d.i){v.last='';v.target=d.i;refresh();return}
 pull(d.i)
}
function cancel(){if(v.down?.tug)lift();else v.down=null}
function key(e){
 if(!active()||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key,done=()=>{e.preventDefault();e.stopPropagation()};
 if(k==='u'){done();undo();return}
 if(k==='r'){done();reset();return}
 const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];
 if(step&&v.plan){
  done();const up=v.plan.slabs.filter(s=>v.standing.includes(s.id)),a=up.find(s=>s.id===v.target);
  if(!up.length)return;
  let best=a?null:up.find(s=>v.tops.includes(s.id))||up[0],least=1e9;
  if(a)for(const s of up){
   const dx=s.x-a.x,dy=s.y-a.y,along=dx*step[0]+dy*step[1],off=Math.abs(step[0]?dy*2.2:dx);
   if(s===a||along<4||step[0]&&Math.abs(dy)>C.ROW*1.5)continue;
   const far=step[0]?along+off:along*2+off;if(far<least){least=far;best=s}
  }
  if(best){v.last='';v.hover=-1;v.target=best.id;refresh()}
  return
 }
 if((k==='Enter'||k===' '||k==='p')&&!e.repeat&&canPull()){done();pull(v.target);return}
 if(k==='i'&&v.target>=0){done();inspect(v.target)}
}
return {view:v,active,open,show,hide,select,resolve,resize,zoomBy,fit,pull,undo,reset,key,note,title,paint,settle}
})();
