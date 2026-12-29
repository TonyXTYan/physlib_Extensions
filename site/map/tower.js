'use strict';
// The Tower view: a theorem standing on the results it uses. tower-core.js decides
// what is shown, where it stands and what falls; this file draws it and takes input.
const TOWERS=[
 {title:"Two atoms collide and break Bell’s bound",tops:["PhyslibColdAtoms.Scattering.SixTail.collision_chsh_near_max"],pull:"PhyslibColdAtoms.Scattering.LongTail.exists_free_dist",
  why:"After a slow collision two atoms are correlated almost as strongly as quantum mechanics allows. That needs the sum over all partial waves to be finite, because the high ones hardly scatter.",
  show:["PhyslibColdAtoms.Scattering.LongTail.collision_chsh_small","PhyslibColdAtoms.Scattering.LongTail.tendsto_momenta","PhyslibColdAtoms.Scattering.LongTail.packet_out","PhyslibColdAtoms.Scattering.LongTail.packet_after","PhyslibColdAtoms.Scattering.LongTail.tendsto_rest","PhyslibColdAtoms.Scattering.LongTail.tendsto_scattered_free","PhyslibColdAtoms.Scattering.LongTail.tendstoUniformly_waveInSpace","PhyslibColdAtoms.Scattering.LongTail.summable_partialAmplitude","PhyslibColdAtoms.Scattering.LongTail.exists_scatteredPart_bound","PhyslibColdAtoms.Scattering.LongTail.exists_free_dist","PhyslibColdAtoms.Scattering.LongTail.fullAmplitude","PhyslibColdAtoms.Scattering.LongTail.scatteredPacket","PhyslibColdAtoms.Scattering.LongTail"],
  names:{"PhyslibColdAtoms.Scattering.LongTail.packet_after":"Free packet plus outgoing wave","PhyslibColdAtoms.Scattering.LongTail.collision_chsh_small":"Two chosen directions","PhyslibColdAtoms.Scattering.SixTail.collision_chsh_near_max":"S close to 2√2","PhyslibColdAtoms.Scattering.LongTail.exists_free_dist":"High waves hardly scatter","PhyslibColdAtoms.Scattering.LongTail":"A potential with a tail","PhyslibColdAtoms.Scattering.LongTail.tendsto_momenta":"Momenta after the collision","PhyslibColdAtoms.Scattering.LongTail.tendsto_scattered_free":"The outgoing part flies free","PhyslibColdAtoms.Scattering.LongTail.packet_out":"Free again","PhyslibColdAtoms.Scattering.LongTail.scatteredPacket":"Scattered packet","PhyslibColdAtoms.Scattering.LongTail.tendsto_rest":"The rest dies out","PhyslibColdAtoms.Scattering.LongTail.fullAmplitude":"Scattering amplitude","PhyslibColdAtoms.Scattering.LongTail.exists_scatteredPart_bound":"One bound for every wave","PhyslibColdAtoms.Scattering.LongTail.summable_partialAmplitude":"The amplitudes have a finite sum","PhyslibColdAtoms.Scattering.LongTail.tendstoUniformly_waveInSpace":"Partial waves add up"}},
 {title:"Light into a black hole",tops:["PhysLibRelativity.GR.RayFate.absorbed_super"],pull:"PhysLibRelativity.GR.RayFate.rayTo_of_cut",
  why:"Every light ray above the critical impact parameter that starts inside the photon sphere falls in. The proof needs the ray to exist, to be the only one and to stay inside, and each comes down to the same potential.",
  show:["PhysLibRelativity.GR.RayFate.RayTo.absorbed_of_super","PhysLibRelativity.GR.RayFate.MaximalRay.tendsto_zero","PhysLibRelativity.GR.RayFate.MaximalRay.reaches","PhysLibRelativity.GR.RayFate.RayTo.unique","PhysLibRelativity.GR.RayFate.RayTo","PhysLibRelativity.GR.VeffNull","PhysLibRelativity.GR.RayFate.rayTo_of_cut","PhysLibRelativity.GR.RayFate.exists_ray_through","PhysLibRelativity.GR.RayFate.RayTo.exists_maximal","PhysLibRelativity.GR.RayFate.exists_rayTo","PhysLibRelativity.GR.RayFate.RayTo.stays_inside","PhysLibRelativity.GR.lapse","PhysLibRelativity.GR.photonSphere_forbidden_of_gt"],
  names:{"PhysLibRelativity.GR.RayFate.RayTo":"A light ray","PhysLibRelativity.GR.RayFate.rayTo_of_cut":"Solve a tamer equation first","PhysLibRelativity.GR.RayFate.exists_rayTo":"Every start has a ray","PhysLibRelativity.GR.RayFate.RayTo.unique":"One start, one ray","PhysLibRelativity.GR.RayFate.RayTo.exists_maximal":"Follow the ray to its end","PhysLibRelativity.GR.RayFate.exists_ray_through":"Some ray passes each radius","PhysLibRelativity.GR.RayFate.MaximalRay.reaches":"It passes every radius","PhysLibRelativity.GR.RayFate.MaximalRay.tendsto_zero":"It reaches r = 0","PhysLibRelativity.GR.RayFate.RayTo.stays_inside":"It stays inside","PhysLibRelativity.GR.RayFate.RayTo.absorbed_of_super":"Every such ray is absorbed","PhysLibRelativity.GR.RayFate.absorbed_super":"Light falls in","PhysLibRelativity.GR.VeffNull":"Effective potential","PhysLibRelativity.GR.photonSphere_forbidden_of_gt":"The photon sphere is a barrier","PhysLibRelativity.GR.lapse":"f(r) = 1 − 2M/r"}},
 {title:"Bose–Einstein condensation",tops:["PhyslibColdAtoms.DiluteGas.tendsto_condensate_fraction"],pull:"PhyslibColdAtoms.DiluteGas.integral_pairWave_le",
  why:"Atoms that repel each other still gather in one state. The proof squeezes the energy of the trapped gas between a bound from above and one from below, and both rest on the scattering length.",
  show:["PhyslibColdAtoms.DiluteGas.tendsto_trapGround","PhyslibColdAtoms.DiluteGas.trap_upper","PhyslibColdAtoms.DiluteGas.trapWave_energy_le","PhyslibColdAtoms.DiluteGas.lintegral_weighted_le","PhyslibColdAtoms.DiluteGas.lintegral_slope_le","PhyslibColdAtoms.DiluteGas.lintegral_pairTrial_le","PhyslibColdAtoms.DiluteGas.lintegral_radial_pairTrial_le","PhyslibColdAtoms.DiluteGas.integral_pairWave_le","PhyslibColdAtoms.Scattering.ShortRange.scatteringLength","PhyslibColdAtoms.DiluteGas.trap_lower","PhyslibColdAtoms.DiluteGas.condensation","PhyslibColdAtoms.Scattering.ShortRange","PhyslibColdAtoms.DiluteGas.IsWave"],
  names:{"PhyslibColdAtoms.DiluteGas.condensation":"The atoms condense","PhyslibColdAtoms.DiluteGas.tendsto_condensate_fraction":"Condensation in a trap","PhyslibColdAtoms.DiluteGas.IsWave":"Waves of N atoms","PhyslibColdAtoms.DiluteGas.integral_pairWave_le":"A pair at zero energy","PhyslibColdAtoms.DiluteGas.lintegral_radial_pairTrial_le":"A pair, by distance","PhyslibColdAtoms.DiluteGas.lintegral_pairTrial_le":"A pair, over all space","PhyslibColdAtoms.DiluteGas.lintegral_slope_le":"Its slope is finite","PhyslibColdAtoms.DiluteGas.tendsto_trapGround":"Gross–Pitaevskii energy","PhyslibColdAtoms.DiluteGas.trap_lower":"Energy from below","PhyslibColdAtoms.DiluteGas.lintegral_weighted_le":"Energy of one atom","PhyslibColdAtoms.DiluteGas.trapWave_energy_le":"Energy of a trial wave","PhyslibColdAtoms.DiluteGas.trap_upper":"Energy from above","PhyslibColdAtoms.Scattering.ShortRange":"Short-range force","PhyslibColdAtoms.Scattering.ShortRange.scatteringLength":"Scattering length"}},
 {title:"Bosons bunch, fermions keep apart",tops:["PhyslibQuantumMechanics.ManyParticles.Fock.g2_bose","PhyslibQuantumMechanics.ManyParticles.Fock.g2_fermi"],pull:"PhyslibQuantumMechanics.ManyParticles.Fock.ladder_ket",
  why:"Two opposite laws share one foundation. Both need averages over infinitely many states, and those are finite only because one operator moves at most one atom.",
  show:["PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_bose","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_fermi","PhyslibQuantumMechanics.ManyParticles.Fock.thermal","PhyslibQuantumMechanics.ManyParticles.Fock.summable_mean","PhyslibQuantumMechanics.ManyParticles.Fock.prod_ket","PhyslibQuantumMechanics.ManyParticles.Fock.ladder_ket","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean_lower_mul","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean_fill_mul","PhyslibQuantumMechanics.ManyParticles.IsThermal.isWickState","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean","PhyslibQuantumMechanics.ManyParticles.Label"],
  names:{"PhyslibQuantumMechanics.ManyParticles.Fock.g2_bose":"Bosons bunch","PhyslibQuantumMechanics.ManyParticles.Fock.g2_fermi":"Fermions keep apart","PhyslibQuantumMechanics.ManyParticles.Label":"States by occupation","PhyslibQuantumMechanics.ManyParticles.IsThermal.isWickState":"Wick’s theorem","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean":"The thermal mean","PhyslibQuantumMechanics.ManyParticles.Fock.ladder_ket":"One step moves one atom","PhyslibQuantumMechanics.ManyParticles.Fock.prod_ket":"Many steps at once","PhyslibQuantumMechanics.ManyParticles.Fock.summable_mean":"The averages are finite","PhyslibQuantumMechanics.ManyParticles.Fock.thermal":"Thermal averages","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean_lower_mul":"Take a boson through","PhyslibQuantumMechanics.ManyParticles.Fock.thermalMean_fill_mul":"Take a fermion through","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_bose":"Bosons at a temperature","PhyslibQuantumMechanics.ManyParticles.Fock.isThermal_fermi":"Fermions at a temperature"}},
 {title:"The quantum speed limit",tops:["PhyslibQuantumMechanics.Dynamics.orthogonal_time"],pull:"PhyslibQuantumMechanics.Dynamics.evol_mem_unitary",
  why:"A state with energy spread ΔE needs at least the time πħ/2ΔE to reach an orthogonal one. Pull out the fact that time evolution is unitary, and probability, energy and the limit all go.",
  show:["PhyslibQuantumMechanics.Dynamics.abs_deriv_survival_le","PhyslibQuantumMechanics.Dynamics.abs_deriv_mean_le","PhyslibQuantumMechanics.Dynamics.spread_evol","PhyslibQuantumMechanics.Dynamics.mean_evol","PhyslibQuantumMechanics.Dynamics.expectation_hamiltonian_const","PhyslibQuantumMechanics.Dynamics.norm_evol_apply","PhyslibQuantumMechanics.Dynamics.evol_mem_unitary","PhyslibQuantumMechanics.Dynamics.spread_sq","PhyslibQuantumMechanics.Dynamics.inner_eq_mean","PhyslibQuantumMechanics.Dynamics.spread","PhyslibQuantumMechanics.Dynamics.mean","PhyslibQuantumMechanics.Dynamics.evol"],
  names:{"PhyslibQuantumMechanics.Dynamics.mean":"The average","PhyslibQuantumMechanics.Dynamics.spread":"The spread ΔA","PhyslibQuantumMechanics.Dynamics.inner_eq_mean":"Averages are real","PhyslibQuantumMechanics.Dynamics.spread_sq":"Spread from the square","PhyslibQuantumMechanics.Dynamics.mean_evol":"The mean energy is constant","PhyslibQuantumMechanics.Dynamics.spread_evol":"The energy spread is constant","PhyslibQuantumMechanics.Dynamics.abs_deriv_mean_le":"Energy and time","PhyslibQuantumMechanics.Dynamics.abs_deriv_survival_le":"The speed limit","PhyslibQuantumMechanics.Dynamics.orthogonal_time":"Time ≥ πħ/2ΔE","PhyslibQuantumMechanics.Dynamics.evol":"Time evolution","PhyslibQuantumMechanics.Dynamics.evol_mem_unitary":"Evolution is unitary","PhyslibQuantumMechanics.Dynamics.norm_evol_apply":"Conservation of probability","PhyslibQuantumMechanics.Dynamics.expectation_hamiltonian_const":"Conservation of energy"}},
 {title:"A Bell test with extra pairs",tops:["PhyslibQuantumOptics.chsh_bragg"],pull:"PhyslibQuantumOptics.pairLower",
  why:"A real source sometimes makes two pairs at once, and S drops from 2√2 by the factor (1 + μ)/(1 + 3μ). Every coincidence is counted by taking one pair out of the source.",
  show:["PhyslibQuantumOptics.bellCorr_bragg","PhyslibQuantumOptics.bellCorr_eq","PhyslibQuantumOptics.coincRate_equal_gain","PhyslibQuantumOptics.coincRate_eq","PhyslibQuantumOptics.hasSum_pairTerm","PhyslibQuantumOptics.hasSum_crossTerm","PhyslibQuantumOptics.hasSum_normSq_pairLower","PhyslibQuantumOptics.pairLower","PhyslibQuantumOptics.bragg","PhyslibQuantumOptics.bellCorr","PhyslibQuantumOptics.twoPairState","PhyslibQuantumOptics.BeamSplitter","PhyslibQuantumOptics.tmsvFun"],
  names:{"PhyslibQuantumOptics.BeamSplitter":"Beam splitter","PhyslibQuantumOptics.twoPairState":"Two squeezed sources","PhyslibQuantumOptics.pairLower":"Take out one pair","PhyslibQuantumOptics.hasSum_normSq_pairLower":"Pairs in one source","PhyslibQuantumOptics.hasSum_crossTerm":"How they interfere","PhyslibQuantumOptics.hasSum_pairTerm":"Two ways to lose a pair","PhyslibQuantumOptics.coincRate_eq":"Coincidence rate","PhyslibQuantumOptics.bellCorr":"Correlation of the counts","PhyslibQuantumOptics.coincRate_equal_gain":"Signal on a flat floor","PhyslibQuantumOptics.bellCorr_eq":"Extra pairs lower it","PhyslibQuantumOptics.bragg":"Laser pulse as splitter","PhyslibQuantumOptics.bellCorr_bragg":"The Bell correlation","PhyslibQuantumOptics.chsh_bragg":"S = 2√2 (1 + μ)/(1 + 3μ)","PhyslibQuantumOptics.tmsvFun":"Squeezed vacuum"}},
 {title:"The optical theorem",tops:["PhyslibColdAtoms.Scattering.integral_norm_sq_waveSum"],pull:"PhyslibColdAtoms.Scattering.legendre_ode",
  why:"The atoms scattered in all directions are the ones missing from the beam straight ahead. That balance hangs on Legendre’s equation, by more than one route.",
  show:["PhyslibColdAtoms.Scattering.integral_waveSum_mul_conj","PhyslibColdAtoms.Scattering.integral_waveSum_mul_legendre","PhyslibColdAtoms.Scattering.integral_legendre_mul_self","PhyslibColdAtoms.Scattering.integral_legendre_sq","PhyslibColdAtoms.Scattering.integral_legendre_mul_axis","PhyslibColdAtoms.Scattering.integral_mul_legendre","PhyslibColdAtoms.Scattering.legendre_ode","PhyslibColdAtoms.Scattering.hasDerivAt_axisAverage'","PhyslibColdAtoms.Scattering.abs_legendre_le_one","PhyslibColdAtoms.Scattering.legendre_at_one","PhyslibColdAtoms.Scattering.legendre_add_two","PhyslibColdAtoms.Scattering.legendre"],
  names:{"PhyslibColdAtoms.Scattering.legendre":"Legendre polynomials","PhyslibColdAtoms.Scattering.legendre_ode":"Legendre’s equation","PhyslibColdAtoms.Scattering.legendre_add_two":"Each wave from the last two","PhyslibColdAtoms.Scattering.legendre_at_one":"One at the pole","PhyslibColdAtoms.Scattering.abs_legendre_le_one":"Never above one","PhyslibColdAtoms.Scattering.hasDerivAt_axisAverage'":"The average obeys it too","PhyslibColdAtoms.Scattering.integral_mul_legendre":"Averages about an axis","PhyslibColdAtoms.Scattering.integral_legendre_mul_axis":"Nothing shared on an axis","PhyslibColdAtoms.Scattering.integral_legendre_sq":"Size of one wave","PhyslibColdAtoms.Scattering.integral_legendre_mul_self":"One wave repeats itself","PhyslibColdAtoms.Scattering.integral_waveSum_mul_legendre":"The amplitude on one wave","PhyslibColdAtoms.Scattering.integral_waveSum_mul_conj":"The same for two beams","PhyslibColdAtoms.Scattering.integral_norm_sq_waveSum":"The optical theorem"}},
 {title:"Heat picks one distribution",tops:["PhyslibStatisticalMechanics.PhotonMode.minimum"],pull:"PhyslibStatisticalMechanics.negMulLog_le",
  why:"In equilibrium a mode of light has the one distribution with the lowest free energy. That it is lowest, and that it is the only one, are two proofs that meet in one inequality about the logarithm.",
  show:["PhyslibStatisticalMechanics.IsDiscrete.eq_probability_of_freeEnergy_le","PhyslibStatisticalMechanics.IsDiscrete.helmholtzFreeEnergy_le","PhyslibStatisticalMechanics.entropy_le_mean_add_log","PhyslibStatisticalMechanics.eq_gibbs_of_mean_add_log_le","PhyslibStatisticalMechanics.summable_entropy","PhyslibStatisticalMechanics.negMulLog_le","PhyslibStatisticalMechanics.IsDiscrete.freeEnergy_probability","PhyslibStatisticalMechanics.IsDiscrete.partitionFunction_eq","PhyslibStatisticalMechanics.IsDiscrete.probability_eq_gibbs","PhyslibStatisticalMechanics.gibbs","PhyslibStatisticalMechanics.IsDiscrete.mathematicalPartitionFunction_eq","PhyslibStatisticalMechanics.partitionSum"],
  names:{"PhyslibStatisticalMechanics.IsDiscrete.mathematicalPartitionFunction_eq":"Sum over states","PhyslibStatisticalMechanics.IsDiscrete.partitionFunction_eq":"Partition function with h","PhyslibStatisticalMechanics.IsDiscrete.probability_eq_gibbs":"Boltzmann’s weights","PhyslibStatisticalMechanics.partitionSum":"Z","PhyslibStatisticalMechanics.gibbs":"Gibbs weights","PhyslibStatisticalMechanics.negMulLog_le":"A bound on −q log q","PhyslibStatisticalMechanics.summable_entropy":"The entropy is finite","PhyslibStatisticalMechanics.entropy_le_mean_add_log":"Gibbs’ inequality","PhyslibStatisticalMechanics.eq_gibbs_of_mean_add_log_le":"When it is an equality","PhyslibStatisticalMechanics.PhotonMode.minimum":"Light at a temperature","PhyslibStatisticalMechanics.IsDiscrete.freeEnergy_probability":"⟨E⟩ − TS = −kT log Z","PhyslibStatisticalMechanics.IsDiscrete.helmholtzFreeEnergy_le":"Lowest free energy","PhyslibStatisticalMechanics.IsDiscrete.eq_probability_of_freeEnergy_le":"No other is as low"}}
];
const tower=(()=>{
const C=towerCore,HEADROOM=34,GROUND=26,CLEAR=30,PALE='#f1f4f9',INK='#455469',FONT='"Times New Roman",Times,serif';
const v={
 root:'',missing:'',preset:null,tops:[],shown:[],standing:[],past:[],plan:null,uses:null,no:new Map(),
 target:-1,hover:-1,z:1,zoom:1,panX:0,w:0,h:0,sim:null,film:null,back:null,fade:0,raf:0,down:null,heap:.0016,power:1.5,gauge:null,drawn:4000,prompt:0,heavy:0,peak:0,late:0,load:0
};
let canvas,ctx,ask=null,own=false,loading=null,films=0;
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
 for(let n=small?Math.min(all.length,12):all.length;;n--){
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
 // Numbers are part of the labels, so guess them in list order first. A result left out has none.
 v.no.clear();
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
// The physics runs in a worker where the browser allows one, and otherwise in the page.
// `ask` sends it a message once it is ready; `hear` takes what it answers.
const hear=m=>{const s=v.sim;if(s?.id!==m.id)return;s.busy=false;s.take(m);if(s.letgo)drop(s.letgo)};
function load(){
 return loading||(loading=(typeof Worker==='function'?apart().catch(inPage):inPage()).catch(e=>{loading=null;throw e}))
}
function apart(){
 return new Promise((yes,no)=>{
  const w=new Worker('tower-worker.js'),late=setTimeout(()=>fail(),8000);
  const fail=()=>{
   clearTimeout(late);w.terminate();if(!ask)return no(Error('tower-worker.js'));
   // It stopped later on: finish what was falling, and go on in the page.
   ask=null;settle();refresh();loading=inPage();loading.catch(()=>{loading=null})
  };
  w.onerror=e=>{e.preventDefault?.();fail()};
  w.onmessage=e=>{
   if(!e.data.ready)return hear(e.data);
   // It is ready at once with the engine in JavaScript, and again when the one in Rust is there.
   clearTimeout(late);v.gauge=e.data;ask=m=>w.postMessage(m);own=true;yes()
  }
 })
}
function inPage(){
 const start=()=>{const E=towerPlanck(planck);v.gauge={heap:.0016,exponent:E.exponent,name:E.name};ask=C.serve(E,hear);own=false};
 const script=(there,src)=>there?Promise.resolve():new Promise((yes,no)=>{
  const s=document.createElement('script');s.src=src;s.onload=yes;s.onerror=()=>no(Error(src));document.head.append(s)
 });
 const both=typeof planck!=='undefined'&&typeof towerPlanck!=='undefined';
 if(both){start();return Promise.resolve()}
 return Promise.all([script(both,'vendor/planck.min.js'),script(both,'tower-planck.js')]).then(start)
}
// Nothing falls on screen if the reader asked for less motion, or the physics did not load.
const still=()=>calm()||!ask;
const canPull=(i=v.target)=>i>=0&&v.standing.includes(i)&&!v.back&&!(v.sim&&!v.sim.out);
function pull(i,grip=null){
 if(!canPull(i))return false;
 settle();
 v.target=i;
 if(still()){commit(i);v.past[v.past.length-1].film=null;refresh();return true}
 const s=v.plan.slabs.find(q=>q.id===i),side=s.x<0?-1:1,edge=v.w/2/v.z-4;
 const sim=v.sim=C.film(v.plan,v.standing.slice(),i,new Set(willFall(i))),id=sim.id=++films;
 v.fade=0;
 if(v.gauge){v.heap=v.gauge.heap;v.power=v.gauge.exponent;v.engine=v.gauge.name;v.gauge=null}
 sim.drag=(x,y)=>{sim.tug={x,y}};sim.release=()=>{sim.tug=null;ask?.({act:'release',id})};
 ask({act:'pull',id,plan:v.plan,standing:v.standing,pulled:i,below:v.uses.below,opt:{wall:Math.max(edge,v.plan.width/2+20),grip,auto:grip?0:side,most:limit(),total:total()}});
 if(!grip)commit(i);
 refresh();if(!grip)follow();run();return true
}
// A tall tower can reach below the fold, so bring its foot and the buttons into view.
function follow(){
 const box=el('stage').getBoundingClientRect?.(),tall=window.innerHeight;
 if(!box||!tall||!window.scrollBy||document.body.classList.contains('expanded'))return;
 const more=Math.min(box.top-8,box.bottom+96-tall);
 if(more>8)window.scrollBy({top:more,behavior:'smooth'})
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
 if(v.sim){ask?.({act:'end',id:v.sim.id});if(v.peak)v.heap=v.peak}
 // Pictures of the pieces take room, and can be drawn again if the reader goes back.
 for(const f of [v.sim,v.back?.film])if(f){f.atlas=null;for(const q of f.parts)q.art=null}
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
// How many pieces may move at once: as many as this computer can manage without its pictures
// coming late. The physics gives its own limit, because a heap costs far more than the same
// pieces in the air, and by the time it has formed they cannot be put together again.
// `heap` is the time that a sixtieth of a second takes (see `weigh`), measured when the worker
// starts, and again in every collapse. Pieces at rest cost nothing, so as the rubble settles
// there is time to break more of it. All of them have to be drawn: `drawn` is the most there
// may be in total. It comes down when drawing is late, and climbs again once it is not.
const MANY=4000,LONG=9;let beat=16.7;
const total=()=>Math.round(Math.max(narrow()?100:200,Math.min(narrow()?1500:MANY,v.drawn)));
const limit=()=>Math.round(Math.max(narrow()?100:200,Math.min(total(),((own?.75:.4)*16.7/pace()/Math.max(v.heap,v.peak))**(1/v.power))));
// Every picture that is drawn: `gap` is the time since the one before.
function budget(gap){
 const s=v.sim;
 // The time between pictures on this screen, from the shortest gaps seen.
 beat=Math.max(6.9,Math.min(17.5,beat+(gap-beat)*(gap<beat?.2:.002)));
 v.late+=(Math.min(gap,100)-v.late)*.1;v.prompt=v.late<1.25*beat?v.prompt+1:0;
 // With few pieces about, something else is holding the page up, and fewer would not help.
 if(v.late>1.55*beat&&v.load<.8&&s.bodies>limit()*.5)v.drawn=Math.min(v.drawn,s.bodies*.9);
 else if(v.prompt>30&&s.bodies>v.drawn*.8)v.drawn=Math.min(MANY,Math.max(v.drawn,200)*1.01)
}
// Every answer from the physics, which can come less often than pictures do.
function gauge(s){
 v.load+=(s.cost/beat-v.load)*.1;
 if(s.moving>limit()*.6&&s.span>0){v.heavy+=(s.cost/60/s.span/s.moving**v.power-v.heavy)*.1;v.peak=Math.max(v.peak,v.heavy)}
}
// Say how far it broke, once it has come to rest.
function tally(s){
 let n=0;for(let k=0;3*k<s.now.at.length;k++)if(s.parts[k].shard&&s.now.at[3*k]===s.now.at[3*k])n++;
 if(n&&v.last&&!/pieces\.$/.test(v.last)){v.last+=' It broke into '+fmt(n)+' pieces.';line()}
}
// A dragged block counts as pulled once the physics says that it is out. That answer can come
// between two pictures, so a pointer that is let go asks too.
function landed(d=v.down){if(d?.tug&&v.sim?.out&&!d.done){d.done=true;commit(v.sim.pulled);refresh()}}
function run(){
 if(v.raf)return;
 let then=performance.now(),owed=0;v.late=beat;v.load=v.heavy=v.peak=v.prompt=0;
 const tick=now=>{
  const gap=now-then,dt=Math.min(.034,gap/1000)*pace();then=now;v.raf=0;
  if(v.sim){
   const s=v.sim;owed=Math.min(.034,owed+dt);
   if(!s.busy){s.busy=true;s.span=owed;const step={act:'step',id:s.id,dt:owed,most:limit(),total:total(),tug:s.tug};owed=0;ask(step)}
   if(gap>0)budget(gap);if(s.fresh){s.fresh=false;gauge(s)}
   landed();
   if(s.out&&!v.down?.tug&&(s.time>LONG||s.time>4.6&&!s.owed||s.time>1.6&&s.rest)){if(!v.fade)tally(s);v.fade+=dt/.7;if(v.fade>=1){settle();refresh()}}
  }else if(v.back){
   v.back.at-=dt*Math.max(192,v.back.film.reel.length/1.6);if(v.back.at<=0)settle()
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
 c.save();c.globalAlpha=alpha;if(p){c.translate(X(p.x),Y(p.y));c.rotate(-(p.rot||0))}
 bevel(c,w,h,look.fill,look.line,z);
 if(top){c.strokeStyle=look.line;c.lineWidth=1*z;c.strokeRect(-w/2+3*z,-h/2+3*z,w-6*z,h-6*z)}
 if(look.target){c.strokeStyle='#000';c.lineWidth=2.4;c.strokeRect(-w/2,-h/2,w,h)}
 // A broken piece needs only the lettering that crosses it (look.part, in the block's own frame).
 const has=(lo,hi)=>!look.part||look.part.y0<hi&&look.part.y1>lo;
 if(!has(-15,18)){c.restore();return}
 if(has(-3,18)){
  const t=v.no.get(s.id)+'  '+title(s.id),size=(small?13:14.5)*z;
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#000';c.font='bold '+size+'px '+FONT;
  const tw=c.measureText(t).width,r=3.6*z;
  c.fillText(t,r*1.6,-2*z);
  c.fillStyle=colors[n.lib];const dx=-tw/2-r*.9,dy=-6.5*z;c.beginPath();
  if(n.type===1){c.moveTo(dx,dy-r*1.2);c.lineTo(dx+r*1.2,dy);c.lineTo(dx,dy+r*1.2);c.lineTo(dx-r*1.2,dy)}
  else if(n.type===2)c.rect(dx-r*.9,dy-r*.9,r*1.8,r*1.8);
  else c.arc(dx,dy,r,0,7);
  c.fill();
 }
 if(has(-15,-2)){c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#485365';c.font=(small?11:12)*z+'px '+FONT;c.fillText(note(s.id),0,11.2*z)}
 c.restore()
}
function post(c,s,p,look,alpha=1){
 const z=v.z,w=s.w*z,h=s.h*z,cap=Math.min(4*z,h*.2),web=s.w>40?w*.86:w*.56;
 c.save();c.globalAlpha=alpha;if(p){c.translate(X(p.x),Y(p.y));c.rotate(-(p.rot||0))}
 c.strokeStyle=look.line;c.lineWidth=1.1*z;
 c.fillStyle=s.direct?(look.mark?look.fill:'#dfe5ee'):'#fff';
 c.fillRect(-web/2,-h/2,web,h);
 if(!s.direct)c.setLineDash([4*z,3*z]);
 c.beginPath();c.moveTo(-web/2,-h/2+cap);c.lineTo(-web/2,h/2-cap);c.moveTo(web/2,-h/2+cap);c.lineTo(web/2,h/2-cap);c.stroke();c.setLineDash([]);
 for(const y of [-h/2,h/2-cap]){c.fillStyle=look.mark?look.fill:'#eef1f6';c.fillRect(-w/2,y,w,cap);c.strokeRect(-w/2,y,w,cap)}
 c.restore()
}
const span=p=>({y0:Math.min(...p.map(q=>q.y)),y1:Math.max(...p.map(q=>q.y))});
const sheet=(w,h)=>{const s=document.createElement('canvas');s.width=Math.max(1,Math.ceil(w));s.height=Math.max(1,Math.ceil(h));return s};
// A broken piece still shows its own part of the block's face, lettering included.
// There can be hundreds, so each is drawn once, on a sheet with many others, and then only moved and turned.
function piece(c,q,film,x,y,rot,look,d){
 const key=v.z+look.line+!!look.target;
 // Pieces drawn at another zoom are of no more use, nor are the sheets that hold them.
 if(film.zoom!==v.z){film.zoom=v.z;film.atlas=null}
 if(q.art?.key!==key)q.art=portrait(q,look,key,film);
 const a=q.art,k=d/a.fine,cos=Math.cos(rot)*k,sin=Math.sin(rot)*k,px=X(x)*d,py=Y(y)*d;
 c.setTransform(cos,-sin,sin,cos,px,py);c.drawImage(a.image,a.sx,a.sy,a.w,a.h,a.x,a.y,a.w,a.h)
}
const PAGE=1024;
function slot(film,w,h){
 if(w>PAGE||h>PAGE)return {image:sheet(w,h),x:0,y:0};
 let a=film.atlas;
 if(a&&a.x+w>PAGE){a.x=0;a.y+=a.row;a.row=0}
 if(!a||a.y+h>PAGE)a=film.atlas={image:sheet(PAGE,PAGE),x:0,y:0,row:0};
 const at={image:a.image,x:a.x,y:a.y};a.x+=w;a.row=Math.max(a.row,h);return at
}
function portrait(q,look,key,film){
 const z=v.z,fine=Math.max(2,Math.min(2.5,window.devicePixelRatio||1)),pts=q.poly.map(a=>({x:(a.x-q.mid.x)*z,y:-(a.y-q.mid.y)*z}));
 const xs=pts.map(a=>a.x),ys=pts.map(a=>a.y),x=Math.floor((Math.min(...xs)-2)*fine),y=Math.floor((Math.min(...ys)-2)*fine),w=Math.ceil((Math.max(...xs)+2)*fine)-x,h=Math.ceil((Math.max(...ys)+2)*fine)-y;
 const at=slot(film,w,h),c=at.image.getContext('2d'),edge=()=>{c.beginPath();pts.forEach((a,k)=>k?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y));c.closePath()};
 c.setTransform(fine,0,0,fine,at.x-x,at.y-y);
 c.save();edge();c.clip();c.translate(-q.mid.x*z,q.mid.y*z);
 (q.kind==='slab'?slab:post)(c,q.s,null,{...look,target:false,part:span(q.poly)});
 c.restore();
 if(q.kind==='slab'||q.s.direct){c.strokeStyle=look.target?'#000':look.line;c.lineWidth=look.target?1.8:1.1*z;c.lineJoin='round';edge();c.stroke()}
 return {key,fine,image:at.image,sx:at.x,sy:at.y,x,y,w,h}
}
function ghost(c,s){
 const z=v.z;c.save();c.translate(X(s.x),Y(s.y));c.setLineDash([2,4]);c.strokeStyle='#98a3b5';c.lineWidth=1;
 c.strokeRect(-s.w*z/2,-s.h*z/2,s.w*z,s.h*z);
 c.fillStyle='#6b7688';c.textAlign='center';c.textBaseline='middle';c.font=13*z+'px '+FONT;c.fillText(v.no.get(s.id),0,0);c.restore()
}
// While blocks fall, all that stands still is drawn once and kept.
let backdrop=null;
function paint(){
 if(!ctx||!v.w)return;
 const film=v.sim||v.back?.film;
 if(!film){backdrop=null;scene(ctx,null);return}
 const key=[v.w,v.h,v.z,v.panX,canvas.width,v.standing.length].join();
 if(backdrop?.film!==film||backdrop.key!==key){
  const image=sheet(canvas.width,canvas.height),c=image.getContext('2d'),d=canvas.width/v.w;
  c.setTransform(d,0,0,d,0,0);scene(c,film);backdrop={film,key,image}
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backdrop.image,0,0);ctx.restore();
 falling(ctx,film)
}
function scene(c,film){
 const w=v.w,h=v.h;
 c.clearRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,0,w,h);
 // The ground, hatched as in an engineering drawing.
 const g=h-GROUND;c.save();c.beginPath();c.rect(0,g,w,10);c.clip();c.strokeStyle='#9aa6b8';c.lineWidth=1;c.beginPath();
 for(let x=-10;x<w+10;x+=8){c.moveTo(x,g+10);c.lineTo(x+10,g)}c.stroke();c.restore();
 c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.moveTo(0,g+.5);c.lineTo(w,g+.5);c.stroke();
 if(!v.plan){
  c.fillStyle='#000';c.textAlign='center';c.font='20px '+FONT;c.fillText(v.missing?'That result is not in this snapshot':'Choose a tower, or find any result',w/2,h*.45);return
 }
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
// What is falling, or being put back.
function falling(c,film){
 const {at,time}=v.back?film.reel[Math.max(0,Math.floor(v.back.at))]:film.now;
 const alpha=v.sim?1-Math.min(1,v.fade):1,d=canvas.width/v.w,looks=new Map(),wood={line:INK,fill:'#fff'};
 const look=q=>{if(q.kind!=='slab')return wood;let l=looks.get(q.s.id);if(!l)looks.set(q.s.id,l={...tint(q.s.id,film.fallen),target:!!q.own&&!v.back});return l};
 for(const layer of ['post','slab','own']){
  c.save();c.globalAlpha=alpha;
  for(let k=0;3*k<at.length;k++){
   const q=film.parts[k],x=at[3*k];if(x!==x||(q.own?'own':q.kind)!==layer)continue;
   if(q.shard)piece(c,q,film,x,at[3*k+1],at[3*k+2],look(q),d);
   else{c.setTransform(d,0,0,d,0,0);(q.kind==='slab'?slab:post)(c,q.s,{x,y:at[3*k+1],rot:at[3*k+2]},look(q),alpha)}
  }
  c.restore()
 }
 c.save();c.globalAlpha=alpha;c.fillStyle=INK;
 for(const chip of film.chips){const q=C.chipAt(chip,time);if(q)c.fillRect(X(q.x)-chip.r*v.z,Y(q.y)-chip.r*v.z,2*chip.r*v.z,2*chip.r*v.z)}
 c.restore()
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
// Drawing the controls again must not lose the reader's place on the keyboard.
function keep(draw){
 const was=document.activeElement,box=['towerpick','towerdock'].map(el).find(b=>was&&b.contains?.(was));
 draw();
 if(!box||box.contains(was))return;
 const same=[...box.querySelectorAll('button,a,select')].find(q=>q.tagName===was.tagName&&q.dataset.tower===was.dataset.tower&&q.getAttribute('href')===was.getAttribute('href'));
 (same&&!same.disabled?same:canvas).focus({preventScroll:true})
}
const list=()=>keep(drawList),rows=()=>keep(drawRows);
function drawList(){
 const p=v.preset;
 const known=TOWERS.map((t,k)=>[t,k]).filter(([t])=>byName(t.tops[0])>=0),find='<button type="button" class="textlink" data-tower="find">any other result</button>';
 // On a phone the list would push the tower off the screen, so it becomes a menu.
 el('towerpick').innerHTML=(narrow()?`<p class="towerlist"><label>Tower <select data-tower-pick>${p?'':`<option value="" selected>${esc(v.tops.length?title(v.tops[0]):'choose one')}</option>`}${known.map(([t,k])=>`<option value="${k}" ${t===p?'selected':''}>${esc(t.title)}</option>`).join('')}</select></label> or ${find}</p>`
  :`<p class="towerlist"><b>Towers:</b> ${known.map(([t,k])=>t===p?`<b aria-current="true">${esc(t.title)}</b>`:`<a href="#map/tower?root=${encodeURIComponent(t.tops[0])}" data-tower="open:${k}">${esc(t.title)}</a>`).join('&nbsp;<span aria-hidden="true">·</span> ')}&nbsp;<span aria-hidden="true">·</span> ${find}</p>`)
  +(p?`<p class="towerwhy"><span>${esc(p.why)}</span> ${!v.no.has(byName(p.pull))?'':button('pull:'+byName(p.pull),'Pull '+v.no.get(byName(p.pull))+', '+esc(title(byName(p.pull))),!v.standing.includes(byName(p.pull)))}</p>`:'');
 el('towerdock').innerHTML=`<div class="towerbar"><p id="towerline" role="status"></p><div class="toweracts">${button('pull','Pull it out')}${button('undo','Undo')}${button('reset','Reset')}${button('read','Read statement')}${button('root','Build its own tower')}</div></div>
 <p class="towercaption"><b>Figure 1.</b> A post stands under a result for each result that it needs. A dashed post, or a number in brackets, leads through results that are not shown. <span class="above">Orange</span> blocks rest on the one you point at, and <span class="below">blue</span> blocks hold it up. The blocks fall under gravity as stone would, with one rule added: a proof needs all of its supports, so when one goes, the others go too. A falling block breaks where it is hit hard enough, after about a third of a storey of free fall for one of ordinary size. The pieces can break again, and cracked ones go on coming apart <span title="The physics is ${v.engine==='rapier'?'Rapier, written in Rust':'Box2D, written in JavaScript'}, and runs in ${own?'a thread of its own':'the page itself'}">for as long as your computer has time to spare</span>. Larger ones break more easily than small ones, as in real stone, and cracked ones sooner still. What still stands never breaks, because a result does not depend on what rests on it.</p>
 <div class="wide"><table class="towertable"><thead><tr><th class="num">No.</th><th>Result</th><th class="kind">Kind</th><th>Uses</th><th class="num">Falls with it</th></tr></thead><tbody></tbody></table></div>`;
 rows();line()
}
function drawRows(){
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
  if(d.i>=0&&!still()){
   const q=world(d.p);if(pull(d.i,q)){d.tug=true;v.down=d;const t=world(p);v.sim.drag(t.x,t.y);canvas.style.cursor='grabbing'}
  }else if(d.i<0&&v.zoom>1){v.panX=d.panX+p.x-d.p.x;resize()}
  return
 }
 if(e.pointerType!=='mouse')return;
 const i=v.sim||v.back?-1:hit(p);canvas.style.cursor=i>=0?'grab':'default';
 if(i!==v.hover){v.hover=i;if(i>=0)v.target=i;rows();line();paint()}
}
// Let go too soon and the block goes back where it was.
function drop(d){
 landed(d);
 if(v.sim&&!v.sim.out){const film=v.sim;settle();v.back={film,at:film.reel.length-1};run()}
}
function lift(){
 const d=v.down;v.down=null;canvas.style.cursor='default';if(!d)return;
 if(d.tug){
  v.sim?.release();
  // A step that is still on its way may bring the block out, so its answer decides.
  if(v.sim?.busy&&!v.sim.out)v.sim.letgo=d;else drop(d);
  return
 }
 if(d.moved){
  // With no motion the block doesn't follow the pointer, but dragging it clear still pulls it.
  if(d.i>=0&&still()&&Math.hypot(d.at.x-d.p.x,d.at.y-d.p.y)>=CLEAR)pull(d.i);
  return
 }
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
