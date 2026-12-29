'use strict';
// The Tower without its page: which results to show, where they stand, and how
// they fall. No DOM here, so Node can test the same code that the page runs.
const towerCore=(()=>{
const HEAD=15,BLOCK=38,GAP=32,ROW=BLOCK+GAP,POST=16,EDGE=9;
const id=x=>x.i??x;

// ---- What rests on what ------------------------------------------------------
function reach(graph,from,way='out'){
 const seen=new Set([from]),todo=[from];
 while(todo.length)for(const x of graph[todo.pop()][way]){const v=id(x);if(!seen.has(v)){seen.add(v);todo.push(v)}}
 return seen
}
// Every use among the shown results. A use is direct when Lean records it, and
// passes through results that are not shown when only a longer chain leads there.
function uses(graph,shown){
 const keep=new Set(shown),direct=new Map(),through=new Map();
 for(const u of shown){
  const near=new Set(graph[u].out.map(id).filter(v=>keep.has(v)&&v!==u)),far=new Set(),seen=new Set(),todo=[];
  for(const x of graph[u].out){const v=id(x);if(!keep.has(v)&&!seen.has(v)){seen.add(v);todo.push(v)}}
  while(todo.length)for(const x of graph[todo.pop()].out){
   const v=id(x);
   if(keep.has(v)){if(!near.has(v)&&v!==u)far.add(v)}
   else if(!seen.has(v)){seen.add(v);todo.push(v)}
  }
  direct.set(u,near);through.set(u,far)
 }
 return {direct,through}
}
// Uses that carry weight: those that no longer chain of shown results implies.
// Dropping one of the others would never change what falls.
function supports(graph,shown){
 const {direct,through}=uses(graph,shown),all=new Map(),below=new Map();
 for(const u of shown)all.set(u,new Set([...direct.get(u),...through.get(u)]));
 const under=u=>{
  if(below.has(u))return below.get(u);
  const s=new Set();below.set(u,s);
  for(const v of all.get(u)){s.add(v);for(const w of under(v))s.add(w)}
  return s
 };
 shown.forEach(under);
 const edges=[];
 for(const u of shown)for(const v of all.get(u)){
  if([...all.get(u)].some(w=>w!==v&&below.get(w).has(v)))continue;
  edges.push({user:u,used:v,direct:direct.get(u).has(v)})
 }
 return {edges,direct,through,below}
}
// What falls when `pulled` goes: itself and every standing result that rests on it.
function falls(below,standing,pulled){return standing.filter(u=>u===pulled||below.get(u).has(pulled))}

// ---- Which results to show ---------------------------------------------------
function worth(graph,n,rank){
 let s=Math.min(30,8*Math.log2(1+rank));
 if(n.kind==='theorem')s+=26;else if(['def','abbrev'].includes(n.kind))s+=6;else if(['structure','class'].includes(n.kind))s+=2;else s-=40;
 if(n.summary)s+=22;if(n.headline)s+=24;
 if(n.ext)s-=16;
 return s
}
function choose(graph,tops,limit){
 const cone=new Set();for(const t of tops)for(const v of reach(graph,t))cone.add(v);
 if(cone.size<=limit)return {shown:[...cone],cone:cone.size};
 const inside=[...cone],users=new Map(inside.map(v=>[v,0]));
 // Count users within the cone from the top down; a few hundred results at most matter.
 const near=inside.length>900?new Set([...reachBy(graph,tops,900)]):cone;
 for(const u of near)for(const v of reach(graph,u))if(v!==u&&users.has(v))users.set(v,users.get(v)+1);
 const pool=inside.filter(v=>!tops.includes(v)&&near.has(v)).map(v=>[worth(graph,graph[v],users.get(v)),v]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,70).map(p=>p[1]);
 let shown=[...tops];
 const fine=list=>{
  const {edges}=supports(graph,list),need=new Map(),used=new Set();
  for(const e of edges){need.set(e.user,(need.get(e.user)||0)+1);used.add(e.user)}
  const feet=list.filter(v=>!used.has(v)).length;
  return edges.length<=list.length+Math.ceil(list.length/4)&&Math.max(0,...need.values())<=3&&feet<=Math.max(2,Math.ceil(limit*.34))
 };
 for(let pass=0;pass<3&&shown.length<limit;pass++)for(const v of pool){
  if(shown.length>=limit)break;
  if(!shown.includes(v)&&fine([...shown,v]))shown.push(v)
 }
 return {shown,cone:cone.size}
}
function reachBy(graph,tops,cap){
 const seen=new Set(tops),line=[...tops];
 for(let i=0;i<line.length&&seen.size<cap;i++)for(const x of graph[line[i]].out){const v=id(x);if(!seen.has(v)){seen.add(v);line.push(v)}}
 return seen
}

// ---- Where they stand --------------------------------------------------------
// Each result is a slab, and each weight-bearing use is a post from the user down
// to the result it uses. Slabs never touch, so a contact always is a dependency.
function random(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function layout(shown,edges,opt={}){
 const target=opt.width||900,label=opt.label||(()=>150),n=shown.length;
 const at=new Map(shown.map((v,i)=>[v,i])),E=edges.map(e=>[at.get(e.user),at.get(e.used)]);
 const up=shown.map(()=>[]),down=shown.map(()=>[]);
 E.forEach(([u,v],e)=>{down[u].push(e);up[v].push(e)});
 const wide=shown.map(v=>label(v)),low=[];
 const height=v=>low[v]??(low[v]=down[v].reduce((m,e)=>Math.max(m,height(E[e][1])+1),0));
 shown.forEach((_,v)=>height(v));
 const top=Math.max(0,...low),m=E.length;
 // State: the row of every slab, the place of every post, and a place for a slab
 // that has none. Everything else follows from the top row down: a post widens into
 // a pier where it must catch what stands on the block above it, and so on below.
 const pa=new Float64Array(m),pb=new Float64Array(m),L=new Float64Array(n),R=new Float64Array(n),order=shown.map((_,v)=>v);
 let spread=0;
 const shape=s=>{
  spread=0;
  for(let e=0;e<m;e++){pa[e]=s.x[e]-POST/2;pb[e]=s.x[e]+POST/2}
  for(let i=1;i<n;i++){const v=order[i];let j=i-1;while(j>=0&&s.row[order[j]]<s.row[v]){order[j+1]=order[j];j--}order[j+1]=v}
  for(const v of order){
   let a=1e9,b=-1e9,from=1e9,to=-1e9,first=-1,last=-1;
   for(const e of up[v]){a=Math.min(a,pa[e]);b=Math.max(b,pb[e])}
   from=a;to=b;
   for(const e of down[v]){
    a=Math.min(a,pa[e]);b=Math.max(b,pb[e]);
    if(first<0||pa[e]<pa[first])first=e;if(last<0||pb[e]>pb[last])last=e
   }
   if(a>b){a=s.c[v]-1;b=s.c[v]+1}
   a-=EDGE;b+=EDGE;const more=wide[v]-(b-a);if(more>0){a-=more/2;b+=more/2}
   if(first>=0){
    const mid=(a+b)/2;from=Math.min(from,mid-12);to=Math.max(to,mid+12);
    if(pa[first]>from){spread+=pa[first]-from;pa[first]=from}
    if(pb[last]<to){spread+=to-pb[last];pb[last]=to}
    a=Math.min(a,pa[first]-EDGE);b=Math.max(b,pb[last]+EDGE)
   }
   L[v]=a;R[v]=b
  }
 };
 let clash=0;
 const cost=s=>{
  let bad=0,c=0,lo=1e9,hi=-1e9;
  shape(s);
  for(let v=0;v<n;v++){lo=Math.min(lo,L[v]);hi=Math.max(hi,R[v]);c+=.12*Math.max(0,R[v]-L[v]-wide[v])}
  for(let v=0;v<n;v++)for(let w=v+1;w<n;w++)if(s.row[v]===s.row[w]){
   const o=Math.min(R[v],R[w])+16-Math.max(L[v],L[w]);if(o>0)bad+=40+o
  }
  for(let e=0;e<m;e++){
   const a=s.row[E[e][0]],b=s.row[E[e][1]];
   if(a<=b)bad+=400*(b-a+1);
   for(let f=e+1;f<m;f++){
    const o=Math.min(pb[e],pb[f])+8-Math.max(pa[e],pa[f]);
    if(o>0&&Math.min(a,s.row[E[f][0]])>Math.max(b,s.row[E[f][1]]))bad+=30+o
   }
   if(a-b>1)for(let v=0;v<n;v++)if(s.row[v]<a&&s.row[v]>b&&pb[e]>L[v]-6&&pa[e]<R[v]+6)c+=60+(pb[e]-pa[e]);
   c+=5*(a-b-1)
  }
  c+=.45*spread;
  for(let v=0;v<n;v++)if(down[v].length>1){
   let a=1e9,b=-1e9;for(const e of down[v]){a=Math.min(a,s.x[e]);b=Math.max(b,s.x[e])}
   c+=Math.max(0,60-(b-a))*.5+.05*Math.abs(a+b-L[v]-R[v])
  }
  const w=hi-lo;clash=bad;
  return bad*6+c+.05*w+Math.max(0,w-target)*3
 };
 const pitch=wide.reduce((a,b)=>a+b,0)/Math.max(1,n);
 const start=rnd=>{
  const row=low.slice(),c=[];
  const order=shown.map((_,v)=>v).sort((a,b)=>row[b]-row[a]||rnd()-.5);
  const seat=[];
  for(const v of order){const k=seat[row[v]]=(seat[row[v]]||0)+1;c[v]=(k%2?-1:1)*Math.floor(k/2)*pitch*(.8+.4*rnd())}
  return {row,c,x:E.map(([u,v])=>(c[u]+c[v])/2+(rnd()-.5)*40)}
 };
 let best=null,bestCost=Infinity;
 const runs=opt.runs||4,steps=opt.steps||7000;
 for(let r=0;r<runs*3;r++){
  if(r>=runs){cost(best);if(!clash)break}
  const rnd=random((opt.seed||1)*7919+r*104729+n*31+m);
  const s=start(rnd);let now=cost(s),heat=160;
  let mine={row:s.row.slice(),c:s.c.slice(),x:s.x.slice()},mineCost=now;
  for(let k=0;k<steps;k++){
   heat=160*Math.pow(.006,k/steps);
   const kind=rnd(),undo=[];
   const put=(list,i,v)=>{undo.push([list,i,list[i]]);list[i]=v};
   if(m&&kind<.34){const e=rnd()*m|0;put(s.x,e,s.x[e]+(rnd()-.5)*(rnd()<.3?500:90))}
   else if(m&&kind<.5){const e=rnd()*m|0,f=rnd()*m|0;if(rnd()<.5){const t=s.x[e];put(s.x,e,s.x[f]);put(s.x,f,t)}else put(s.x,e,s.x[f]+(rnd()<.5?-1:1)*(POST+10))}
   else if(kind<.72){const v=rnd()*n|0,d=(rnd()-.5)*(rnd()<.3?600:160);put(s.c,v,s.c[v]+d);for(const e of up[v].concat(down[v]))put(s.x,e,s.x[e]+d)}
   else if(kind<.86){// a slab with all that is under it, or all that is above it
    const v=rnd()*n|0,d=(rnd()-.5)*300,way=rnd()<.5,seen=new Set([v]),todo=[v];
    while(todo.length){const u=todo.pop();for(const e of way?down[u]:up[u]){const w=E[e][way?1:0];if(!seen.has(w)){seen.add(w);todo.push(w)}}}
    E.forEach(([u,w],e)=>{if(seen.has(u)&&seen.has(w))put(s.x,e,s.x[e]+d)});for(const u of seen)put(s.c,u,s.c[u]+d)
   }else{
    const v=rnd()*n|0;if(!down[v].length)continue;
    put(s.row,v,Math.max(1,s.row[v]+(rnd()<.5?-1:1)));if(s.row[v]>top+(opt.taller||2))s.row[v]=top+(opt.taller||2)
   }
   const next=cost(s);
   if(next<=now||rnd()<Math.exp((now-next)/heat)){
    now=next;
    if(now<mineCost){mineCost=now;mine={row:s.row.slice(),c:s.c.slice(),x:s.x.slice()}}
   }else for(let i=undo.length-1;i>=0;i--)undo[i][0][undo[i][1]]=undo[i][2]
  }
  if(mineCost<bestCost){bestCost=mineCost;best=mine}
 }
 const score=cost(best);
 // Close rows that nobody uses.
 const rows=[...new Set(best.row)].sort((a,b)=>a-b),row=best.row.map(r=>rows.indexOf(r));
 const lo=Math.min(...L),hi=Math.max(...R),mid=(lo+hi)/2;
 const slabs=shown.map((v,i)=>({id:v,row:row[i],x:(L[i]+R[i])/2-mid,w:R[i]-L[i],h:BLOCK,y:row[i]*ROW+BLOCK/2}));
 const posts=edges.map((e,i)=>{
  const from=slabs[E[i][1]].y+BLOCK/2,to=slabs[E[i][0]].y-BLOCK/2;
  const p={user:e.user,used:e.used,direct:e.direct,x:(pa[i]+pb[i])/2-mid,w:pb[i]-pa[i],y:(from+to)/2,h:to-from};
  p.behind=slabs.filter(q=>q.y>from&&q.y<to&&q.x-q.w/2<p.x+p.w/2&&q.x+q.w/2>p.x-p.w/2).map(q=>q.id);
  return p
 });
 return {slabs,posts,width:hi-lo,height:Math.max(...row)*ROW+BLOCK,score,clash}
}

// ---- How they fall -----------------------------------------------------------
// Rigid bodies from Box2D (planck.js). A block is 38 px, taken as 30 cm of stone,
// so free fall is 9.81 m/s^2 at that scale. Nothing is scripted except one rule,
// `knock`, which is written out below and in the page's own words.
const UNIT=60,STONE=BLOCK/.3,G=9.81*STONE/UNIT,TICK=1/240;
function world(P,plan,opt={}){
 P.Settings.linearSlop=.0008;
 const V=(x,y)=>new P.Vec2(x/UNIT,y/UNIT),w=new P.World({gravity:new P.Vec2(0,-G),allowSleep:true});
 const floor=w.createBody();
 floor.createFixture({shape:new P.Edge(V(-9000,0),V(9000,0)),friction:.6});
 // Edges of the page, so that rubble stays in view.
 const edge=w.createBody();if(opt.wall)for(const x of [-opt.wall,opt.wall])edge.createFixture({shape:new P.Edge(V(x,0),V(x,9000)),friction:.1});
 const parts=[],slab=new Map();
 const add=(s,kind)=>{
  const loose=opt.loose?opt.loose(s,kind):true;
  const b=w.createBody({type:loose?'dynamic':'static',position:V(s.x,s.y),linearDamping:0,angularDamping:.02});
  b.createFixture({shape:new P.Box((s.w/2-.05)/UNIT,s.h/2/UNIT,new P.Vec2(0,0),0),density:1,friction:.45,restitution:.06});
  const part={kind,s,b,loose,home:{x:s.x,y:s.y}};b.setUserData(part);parts.push(part);return part
 };
 for(const s of plan.slabs)if(!opt.gone||!opt.gone.has(s.id))slab.set(s.id,add(s,'slab'));
 for(const p of plan.posts)if(!opt.gone||!opt.gone.has(p.user)){const q=add(p,'post');q.behind=new Set(p.behind)}
 // A post drawn behind a slab is behind it: the two never meet.
 w.on('pre-solve',c=>{
  const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();if(!a||!b)return;
  if(a.behind?.has(b.s.id)&&b.kind==='slab'||b.behind?.has(a.s.id)&&a.kind==='slab')c.setEnabled(false)
 });
 const api={world:w,edge,parts,slab,time:0,left:0,knocked:[],
  pose(q){const p=q.b.getPosition();return {x:p.x*UNIT,y:p.y*UNIT,rot:q.b.getAngle()}},
  moved(q){const p=api.pose(q);return Math.hypot(p.x-q.home.x,p.y-q.home.y)+Math.abs(p.rot)*q.s.w/2},
  step(dt){
   api.left+=dt;
   while(api.left>=TICK-1e-9){w.step(TICK,8,4);api.left-=TICK;api.time+=TICK;api.after?.()}
  },
  still(){return parts.every(q=>!q.loose||q.gone||!q.b.isAwake())}
 };
 return api
}
// Pull one result out sideways. Everything that rests on it is let go at once and
// left to gravity; what still stands does not move, and rubble cannot knock it over.
// Stone can balance on the supports it has left, but a proof cannot, so a block that
// has lost a support and is still up after `patience` seconds loses the others too.
function collapse(P,plan,standing,pulled,below,opt={}){
 const fallen=new Set(falls(below,standing,pulled)),up=new Set(standing),patience=opt.patience??.4;
 const gone=new Set(plan.slabs.map(s=>s.id).filter(v=>!up.has(v)));
 const sim=world(P,plan,{gone,wall:opt.wall,loose:(s,kind)=>fallen.has(kind==='slab'?s.id:s.user)});
 const block=sim.slab.get(pulled),lost=new Map(),legs=new Map();
 for(const q of sim.parts)if(q.kind==='post'&&q.loose){if(!legs.has(q.s.user))legs.set(q.s.user,[]);legs.get(q.s.user).push(q)}
 // The pulled block comes out in front of the page: it meets only its own supports,
 // the supports that stood on it, and the floor.
 sim.world.on('pre-solve',c=>{
  const A=c.getFixtureA().getBody(),B=c.getFixtureB().getBody(),a=A.getUserData(),b=B.getUserData();
  if(!sim.out&&(A===sim.edge&&b===block||B===sim.edge&&a===block))c.setEnabled(false);
  if(!a||!b)return;
  if(a.front&&!b.loose||b.front&&!a.loose)c.setEnabled(false);
  const o=a===block?b:b===block?a:null;
  if(o&&!(o.kind==='post'&&(o.s.user===pulled||o.s.used===pulled)))c.setEnabled(false)
 });
 const hold=sim.world.createBody(),grip=opt.grip||{x:block.s.x,y:block.s.y};
 let joint=null;
 sim.drag=(x,y)=>{
  if(!joint){
   joint=sim.world.createJoint(new P.MouseJoint({maxForce:4000*block.b.getMass(),frequencyHz:7,dampingRatio:.9},hold,block.b,new P.Vec2(grip.x/UNIT,grip.y/UNIT)));
   block.b.setAwake(true)
  }
  joint.setTarget(new P.Vec2(x/UNIT,y/UNIT))
 };
 sim.release=()=>{if(joint){sim.world.destroyJoint(joint);joint=null}};
 const waiting=new Set([...fallen].filter(v=>v!==pulled)),due=[],knocked=new Map();
 Object.assign(sim,{fallen,lost,block,pulled,out:false});
 sim.after=()=>{
  if(opt.auto){
   const t=sim.time/.34,side=opt.auto;
   if(t<1)sim.drag(grip.x+side*(block.s.w*.5+130)*t*t*(3-2*t),grip.y+6);else sim.release()
  }
  if(!sim.out&&(sim.moved(block)>Math.min(60,block.s.w*.4)||opt.auto&&sim.time>.4))sim.out=true;
  if(sim.out&&!lost.has(pulled))lost.set(pulled,sim.time);
  while(due.length&&due[0].at<=sim.time)kick(due.shift());
  if(!sim.out)return;
  // Rubble that comes to rest on something that still stands slips off in front of it,
  // so that in the end all that fell lies on the floor.
  for(const q of sim.parts){
   const since=lost.get(q.kind==='slab'?q.s.id:q.s.user);
   if(!q.loose||q.front||since===undefined||sim.time-since<.8)continue;
   if(q.b.getLinearVelocity().length()<.9||sim.time-since>2.2){q.front=true;q.b.setAwake(true)}
  }
  for(const v of waiting){
   const q=sim.slab.get(v),p=sim.pose(q);
   if(!lost.has(v)&&sim.moved(q)>9)lost.set(v,sim.time);
   const down=q.home.y-p.y>GAP*.8||Math.abs(p.rot)>.4;
   if(down){waiting.delete(v);if(!lost.has(v))lost.set(v,sim.time);continue}
   const bad=legs.get(v).filter(l=>lost.has(l.s.used)),since=Math.min(Infinity,...bad.map(l=>lost.get(l.s.used)));
   if(knocked.has(v)){
    // A leg that is wedged against its neighbours gives up holding the block at all.
    if(sim.time-knocked.get(v)>.9){for(const l of legs.get(v)){l.behind.add(v);l.b.setAwake(true)}q.b.setAwake(true)}
   }else if(sim.time-since>patience){
    // Starting beside the lost support makes the block tip instead of dropping flat.
    const from=bad[0].s.x;sim.knocked.push(v);knocked.set(v,sim.time);if(!lost.has(v))lost.set(v,sim.time);
    legs.get(v).slice().sort((x,y)=>Math.abs(x.s.x-from)-Math.abs(y.s.x-from)).forEach((l,i)=>due.push({at:sim.time+i*.13,l,side:l.s.x===from?(q.s.x>from?-1:1):Math.sign(from-l.s.x)}));
    due.sort((x,y)=>x.at-y.at)
   }
  }
 };
 const kick=({l,side})=>{
  for(let f=l.b.getFixtureList();f;f=f.getNext())f.setFriction(.02);
  for(let k=l.b.getContactList();k;k=k.next)k.contact.setFriction(.02);
  l.b.setAwake(true);l.b.setLinearVelocity(new P.Vec2(side*4,.4));l.b.setAngularVelocity(-side*3)
 };
 return sim
}
return {UNIT,G,world,collapse,HEAD,BLOCK,GAP,ROW,POST,reach,uses,supports,falls,choose,layout,random}
})();
if(typeof module!=='undefined')module.exports=towerCore;
