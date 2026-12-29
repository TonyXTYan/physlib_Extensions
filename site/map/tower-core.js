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
// so free fall is 9.81 m/s^2 at that scale. Two things are added to it: how pieces
// break, just below, and the rule in `collapse` that a proof needs all its supports.
// Time runs in steps of 1/240 s, or of 1/120 s while more than `CROWD` pieces move.
const UNIT=60,STONE=BLOCK/.3,G=9.81*STONE/UNIT,TICK=1/240,CROWD=110;

// ---- How they break ----------------------------------------------------------
// A blow absorbs the energy J v / 2, from its impulse J and its closing speed v.
// A piece of size d breaks once it has absorbed TOUGH * SIZE / d per unit of mass:
// larger pieces hold larger flaws, so they are weaker (Griffith). TOUGH is chosen,
// not derived: a block of ordinary size survives a flat drop of about `DROP` px.
// A piece from close to a blow keeps some of its cracks (`CRACKED`), so it breaks again sooner.
const DROP=22,SIZE=78,TOUGH=G*DROP/UNIT,SMALLEST=9,CRACKED=.6,TIRED=.3,ORDINARY=260;
const area=p=>p.reduce((a,q,k)=>{const r=p[(k+1)%p.length];return a+q.x*r.y-r.x*q.y},0)/2;
function centre(p){
 let a=0,x=0,y=0;p.forEach((q,k)=>{const r=p[(k+1)%p.length],c=q.x*r.y-r.x*q.y;a+=c;x+=(q.x+r.x)*c;y+=(q.y+r.y)*c});
 return {x:x/3/a,y:y/3/a}
}
// The part of a convex piece that is nearer to a than to b.
function nearer(p,a,b){
 const nx=b.x-a.x,ny=b.y-a.y,m=(b.x*b.x+b.y*b.y-a.x*a.x-a.y*a.y)/2,side=q=>q.x*nx+q.y*ny-m,out=[];
 p.forEach((q,k)=>{
  const r=p[(k+1)%p.length],s=side(q),t=side(r);
  if(s<=0)out.push(q);
  if(s<0&&t>0||s>0&&t<0){const u=s/(s-t);out.push({x:q.x+(r.x-q.x)*u,y:q.y+(r.y-q.y)*u})}
 });
 return out.filter((q,k)=>{const r=out[(k+1)%out.length];return Math.hypot(q.x-r.x,q.y-r.y)>.05})
}
// Split a convex piece into the cells around n points, most of them near the blow.
// The cells tile the piece exactly, so nothing is lost or added.
function shatter(p,at,n,rnd,fine=1){
 const xs=p.map(q=>q.x),ys=p.map(q=>q.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const reach=Math.min(x1-x0,y1-y0)*.9,inside=q=>p.every((a,k)=>{const b=p[(k+1)%p.length];return (b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x)>0});
 // A slender piece snaps across, as a beam does, so its points keep to its middle line.
 const wide=x1-x0>y1-y0,thick=Math.min(x1-x0,y1-y0),loose=Math.max(0,Math.min(1,(thick-14)/20)),mx=(x0+x1)/2,my=(y0+y1)/2,apart=thick*(1-loose)*1.1/fine+5/fine;
 let seeds=[];
 for(let k=0;k<n*30&&seeds.length<n;k++){
  const near=seeds.length%5<3,d=reach*(rnd()+rnd()),t=rnd()*Math.PI*2;
  const q=near?{x:at.x+d*Math.cos(t),y:at.y+d*Math.sin(t)}:{x:x0+rnd()*(x1-x0),y:y0+rnd()*(y1-y0)};
  if(wide)q.y=my+(q.y-my)*loose;else q.x=mx+(q.x-mx)*loose;
  if(inside(q)&&seeds.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>apart))seeds.push(q)
 }
 for(;;){
  const cells=seeds.map(a=>seeds.reduce((c,b)=>b===a||c.length<3?c:nearer(c,a,b),p));
  const bad=cells.findIndex(c=>c.length<3||c.length>8||area(c)<22/fine/fine);
  if(bad<0||seeds.length<2)return seeds.length<2?[p]:cells;
  seeds=seeds.filter((_,k)=>k!==bad)
 }
}
function world(P,plan,opt={}){
 // Margins that suit pieces of a few pixels: 0.05 px of overlap, and 1 px around each in the search for neighbours.
 P.Settings.linearSlop=.0008;P.Settings.aabbExtension=.015;
 const V=(x,y)=>new P.Vec2(x/UNIT,y/UNIT),w=new P.World({gravity:new P.Vec2(0,-G),allowSleep:true,continuousPhysics:false});
 // The ground and the walls are thick, so that nothing can pass through them in one step.
 const solid=(b,x0,y0,x1,y1,friction)=>b.createFixture({shape:new P.Box((x1-x0)/2/UNIT,(y1-y0)/2/UNIT,V((x0+x1)/2,(y0+y1)/2),0),friction});
 solid(w.createBody(),-9000,-300,9000,0,.6);
 // Edges of the page, so that rubble stays in view.
 const edge=w.createBody();if(opt.wall){solid(edge,-opt.wall-300,0,-opt.wall,9000,.1);solid(edge,opt.wall,0,opt.wall+300,9000,.1)}
 const parts=[],slab=new Map();let moving=0;
 const box=s=>{const x=s.w/2-.05,y=s.h/2;return [{x:-x,y:-y},{x,y:-y},{x,y},{x:-x,y}]};
 const add=(s,kind)=>{
  const loose=opt.loose?opt.loose(s,kind):true;
  const b=w.createBody({type:loose?'dynamic':'static',position:V(s.x,s.y),linearDamping:0,angularDamping:.02});
  b.createFixture({shape:new P.Box((s.w/2-.05)/UNIT,s.h/2/UNIT,new P.Vec2(0,0),0),density:1,friction:.45,restitution:.06,filterCategoryBits:loose?1:2});
  const part={kind,s,b,loose,home:{x:s.x,y:s.y},poly:box(s),mid:{x:0,y:0},reach:Math.hypot(s.w,s.h)/2,worn:0,mass:b.getMass()};b.setUserData(part);parts.push(part);if(loose)moving++;return part
 };
 for(const s of plan.slabs)if(!opt.gone||!opt.gone.has(s.id))slab.set(s.id,add(s,'slab'));
 for(const p of plan.posts)if(!opt.gone||!opt.gone.has(p.user)){const q=add(p,'post');q.behind=new Set(p.behind)}
 // A post drawn behind a slab is behind it: the two never meet.
 w.on('pre-solve',c=>{
  const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();if(!a||!b)return;
  if(a.behind?.has(b.s.id)&&b.kind==='slab'||b.behind?.has(a.s.id)&&a.kind==='slab')c.setEnabled(false)
 });
 // Every blow is weighed where it lands. Only what falls can break: what still stands
 // is untouched, because a result does not depend on what rests on it.
 const rnd=random(opt.seed||1),blows=new Map(),struck=new Set();
 const speed=(b,q,at)=>{
  if(!q?.loose)return {x:0,y:0};
  const c=b.getPosition();return {x:q.vx-q.va*(at.y-c.y),y:q.vy+q.va*(at.x-c.x)}
 };
 if(opt.breaks)w.on('post-solve',(c,hit)=>{
  const js=hit.normalImpulses;let J=0;for(const j of js)J+=j||0;if(J<.02)return;
  const A=c.getFixtureA().getBody(),B=c.getFixtureB().getBody(),a=A.getUserData(),b=B.getUserData();
  // Most contacts only carry weight. Leave them out before the costly part.
  const most=q=>q?.loose?Math.hypot(q.vx,q.vy)+Math.abs(q.va)*q.reach/UNIT:0;if(most(a)+most(b)<1)return;
  const m=c.getWorldManifold(null);if(!m||!m.points.length)return;
  const at={x:0,y:0};let J1=0;m.points.forEach((q,k)=>{const j=js[k]||0;if(!q||!j)return;at.x+=q.x*j;at.y+=q.y*j;J1+=j});if(!J1)return;
  at.x/=J1;at.y/=J1;
  const u=speed(A,a,at),t=speed(B,b,at),close=(u.x-t.x)*m.normal.x+(u.y-t.y)*m.normal.y;
  if(close<1)return;
  for(const [q,b0,o,sign] of [[a,A,B,-1],[b,B,A,1]]){
   if(!q?.loose||q.gone||q.whole)continue;
   const d=Math.sqrt(q.mass)*UNIT,share=J*close/2/q.mass/(TOUGH*SIZE/d);
   if(share<.12)continue;
   q.worn+=share;if(q.set)struck.add(q);
   const l=b0.getLocalPoint(new P.Vec2(at.x,at.y));q.scar={x:l.x,y:l.y};
   const old=blows.get(q);if(!old||old.share<share)blows.set(q,{share,J,at:{...at},n:{x:m.normal.x*sign,y:m.normal.y*sign},o,close})
  }
 });
 // Rubble that has come to rest is set in place, where it costs nothing, until something
 // strikes it or what it lies on gives way.
 const settle=q=>{
  // Whatever holds it up must have been set first, or it could slip away and leave this in the air.
  const y=q.b.getPosition().y;
  for(let c=q.b.getContactList();c;c=c.next){const n=c.other.getUserData();if(n?.loose&&!n.set&&c.contact.isTouching()&&c.contact.isEnabled()&&c.other.getPosition().y<y)return}
  for(let c=q.b.getContactList();c;c=c.next){const n=c.other.getUserData();if(n&&c.contact.isTouching()&&c.contact.isEnabled()){(q.near||=new Set()).add(n);(n.near||=new Set()).add(q)}}
  q.set=true;q.b.setType('static');moving--
 };
 const wake=q=>{
  for(const todo=[q];todo.length;){
   const a=todo.pop();if(a.gone)continue;
   const y=a.b.getPosition().y;
   if(a.set){a.set=false;a.b.setType('dynamic');moving++}
   a.calm=0;a.b.setAwake(true);
   for(const n of a.near||[])if(n.set&&n.b.getPosition().y>y)todo.push(n);
   a.near=null
  }
 };
 const fineness=()=>Math.min(SMALLEST/4,Math.max(1,(api.most/ORDINARY)**.6)*(1+.6*api.age)),wide=q=>Math.sqrt(q.mass)*UNIT;
 const room=q=>moving<=api.most*(q.shard?.92:1.15)&&w.getBodyCount()<api.total;
 // Cracked stone under load goes on failing slowly (static fatigue), so while the computer has
 // time to spare the cracked pieces come apart too: `age` runs from 0 to 1 over two such seconds,
 // and takes the damage that a piece can bear from 1 down to `TIRED`. That pace is chosen.
 const owing=()=>parts.filter(q=>q.worn>=1-(1-TIRED)*api.age&&q.loose&&!q.gone&&!q.whole&&wide(q)>=SMALLEST/fineness()&&!q.solid);
 const split=(q,hit)=>{
  const b=q.b,d=wide(q),fine=fineness();
  // Late in a big collapse the smaller pieces stop breaking first, so that every block still can.
  if(d<SMALLEST/fine||!room(q))return;
  const l=b.getLocalPoint(new P.Vec2(hit.at.x,hit.at.y)),at={x:l.x*UNIT+q.mid.x,y:l.y*UNIT+q.mid.y};
  const xs=q.poly.map(p=>p.x),ys=q.poly.map(p=>p.y),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys);
  const n=Math.max(2,Math.round(fine*Math.min(7,.8+Math.sqrt(q.worn)+.2*Math.max(W/H,H/W))));
  const cells=shatter(q.poly,at,n,rnd,fine);if(cells.length<2){q.solid=true;return}
  if(q.set||q.near)wake(q);
  // The contact pushed only until the piece gave way, so the rest of the push is taken
  // back from both sides. What is left of the motion goes to the pieces unchanged.
  const back=hit.o?hit.J*(1-1/Math.sqrt(Math.max(1,q.worn))):0,point=new P.Vec2(hit.at.x,hit.at.y);
  // If the other piece broke in the same instant, that has been done already.
  if(hit.o&&!hit.o.getUserData()?.gone){
   b.applyLinearImpulse(new P.Vec2(-hit.n.x*back,-hit.n.y*back),point,true);
   if(hit.o.isDynamic())hit.o.applyLinearImpulse(new P.Vec2(hit.n.x*back,hit.n.y*back),point,true)
  }
  const spin=b.getAngularVelocity(),turn=b.getAngle();
  q.gone=true;q.bits=[];
  for(const cell of cells){
   const mid=centre(cell),where=b.getWorldPoint(new P.Vec2((mid.x-q.mid.x)/UNIT,(mid.y-q.mid.y)/UNIT)),v=b.getLinearVelocityFromWorldPoint(where);
   const body=w.createBody({type:'dynamic',position:where,angle:turn,angularDamping:.02});
   body.createFixture({shape:new P.Polygon(cell.map(p=>new P.Vec2((p.x-mid.x)/UNIT,(p.y-mid.y)/UNIT))),density:1,friction:.55,restitution:.08,filterMaskBits:q.front?~2:~0});
   body.setLinearVelocity(v);body.setAngularVelocity(spin);
   const part={kind:q.kind,s:q.s,b:body,loose:true,home:q.home,poly:cell,mid,reach:Math.max(...cell.map(p=>Math.hypot(p.x-mid.x,p.y-mid.y))),worn:CRACKED*Math.exp(-Math.hypot(mid.x-at.x,mid.y-at.y)/d),shard:true,age:(q.age||0)+1,behind:q.behind,front:q.front,own:q.own,mass:body.getMass()};
   moving++;body.setUserData(part);parts.push(part);q.bits.push(part)
  }
  // Chips fly from the blow on plain parabolas, too light to push anything.
  for(let k=!hit.o?1:q.shard?Math.min(4,1+Math.round(q.worn)):Math.min(9,3+Math.round(q.worn*2));k--;){
   const t=(rnd()-.5)*2.6,f=hit.close*(.15+.5*rnd()),nx=hit.n.x*Math.cos(t)-hit.n.y*Math.sin(t),ny=hit.n.x*Math.sin(t)+hit.n.y*Math.cos(t);
   api.chips.push({x:hit.at.x*UNIT,y:hit.at.y*UNIT,vx:nx*f*UNIT,vy:ny*f*UNIT,r:.7+1.1*rnd(),t:api.time})
  }
  w.destroyBody(b);moving--;api.broken.push(q);api.onbreak?.(q)
 };
 const api={world:w,wake,edge,most:opt.most||ORDINARY,total:opt.total||2000,owed:0,age:0,parts,slab,time:0,left:0,knocked:[],chips:[],broken:[],
  pose(q){const p=q.b.getPosition();return {x:p.x*UNIT,y:p.y*UNIT,rot:q.b.getAngle()}},
  moved(q){const p=api.pose(q);return Math.hypot(p.x-q.home.x,p.y-q.home.y)+Math.abs(p.rot)*q.s.w/2},
  step(dt){
   api.left+=dt;
   while(api.left>=TICK-1e-9){
    const h=w.getBodyCount()>CROWD&&api.left>=2*TICK-1e-9?2*TICK:TICK;
    if(opt.breaks)for(const q of parts)if(q.loose&&!q.gone){const u=q.b.getLinearVelocity();q.vx=u.x;q.vy=u.y;q.va=q.b.getAngularVelocity()}
    if(w.getBodyCount()>300)w.step(h,6,3);else w.step(h,8,4);api.left-=h;api.time+=h;
    if(blows.size){for(const [q,hit] of blows)if(q.worn>=1)split(q,hit);blows.clear()}
    if(struck.size){for(const q of struck)if(!q.gone)wake(q);struck.clear()}
    if(opt.breaks){
     for(const q of parts)if(q.front&&!q.gone&&!q.set&&!q.whole){
      const still=q.b.getLinearVelocity().lengthSquared()<.0036&&Math.abs(q.b.getAngularVelocity())<.25;
      q.calm=still?(q.calm||0)+h:0;if(q.calm>.3&&q.b.getContactList())settle(q)
     }
     const spare=opt.ages&&api.time>1.2&&moving<api.most*.7;if(spare)api.age=Math.min(1,api.age+h/2);
     const due=api.age?owing():[];api.owed=due.length;
     if(due.length&&spare){
      const q=due.reduce((a,b)=>b.mass>a.mass?b:a),c=q.scar||{x:0,y:0},p=q.b.getWorldPoint(new P.Vec2(c.x,c.y));
      split(q,{at:{x:p.x,y:p.y},n:{x:0,y:1},J:0,o:null,close:1})
     }
    }
    api.after?.()
   }
  },
  moving:()=>moving,
  still(){return !(api.owed&&w.getBodyCount()<api.total)&&parts.every(q=>!q.loose||q.gone||q.set||!q.b.isAwake())}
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
 const sim=world(P,plan,{gone,wall:opt.wall,most:opt.most,total:opt.total,breaks:opt.breaks!==false,ages:true,seed:pulled+1,loose:(s,kind)=>fallen.has(kind==='slab'?s.id:s.user)});
 const block=sim.slab.get(pulled);block.own=block.whole=true;
 const lost=new Map(),legs=new Map();
 for(const q of sim.parts)if(q.kind==='post'&&q.loose){if(!legs.has(q.s.user))legs.set(q.s.user,[]);legs.get(q.s.user).push(q)}
 // The pulled block comes out in front of the page: it meets only its own supports,
 // the supports that stood on it, and the floor.
 sim.world.on('pre-solve',c=>{
  const A=c.getFixtureA().getBody(),B=c.getFixtureB().getBody(),a=A.getUserData(),b=B.getUserData();
  if(!sim.out&&(A===sim.edge&&b?.own||B===sim.edge&&a?.own))c.setEnabled(false);
  if(!a||!b)return;
  const o=a.own?b.own?null:b:b.own?a:null;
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
 sim.release=()=>{if(joint){sim.world.destroyJoint(joint);joint=null}block.whole=false};
 const waiting=new Set([...fallen].filter(v=>v!==pulled)),due=[],knocked=new Map();
 // A block that has broken no longer stands, wherever its pieces are.
 sim.onbreak=q=>{if(q.kind==='slab'&&!q.shard){waiting.delete(q.s.id);if(!lost.has(q.s.id))lost.set(q.s.id,sim.time)}};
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
   if(!q.loose||q.gone||q.front||since===undefined||sim.time-since<.8)continue;
   if(q.b.getLinearVelocity().length()<.9||sim.time-since>2.2){q.front=true;q.b.getFixtureList().setFilterData({groupIndex:0,categoryBits:1,maskBits:~2});q.b.setAwake(true)}
  }
  for(const v of waiting){
   const q=sim.slab.get(v),p=sim.pose(q);
   if(!lost.has(v)&&sim.moved(q)>9)lost.set(v,sim.time);
   const down=q.home.y-p.y>GAP*.8;
   if(down)waiting.delete(v);
   // One that has tipped is on its way, but it may still land upright on what is left, so keep watching it.
   if(down||Math.abs(p.rot)>.4){if(!lost.has(v))lost.set(v,sim.time);continue}
   const bad=legs.get(v).filter(l=>lost.has(l.s.used)),since=Math.min(Infinity,...bad.map(l=>lost.get(l.s.used)));
   if(knocked.has(v)){
    // A leg that is wedged against its neighbours gives up holding the block at all.
    if(sim.time-knocked.get(v)>.9){for(const l of legs.get(v)){l.behind.add(v);if(!l.gone)l.b.setAwake(true)}q.b.setAwake(true)}
   }else if(sim.time-since>patience){
    // Starting beside the lost support makes the block tip instead of dropping flat.
    const from=bad[0].s.x;sim.knocked.push(v);knocked.set(v,sim.time);if(!lost.has(v))lost.set(v,sim.time);
    legs.get(v).slice().sort((x,y)=>Math.abs(x.s.x-from)-Math.abs(y.s.x-from)).forEach((l,i)=>due.push({at:sim.time+i*.13,l,side:l.s.x===from?(q.s.x>from?-1:1):Math.sign(from-l.s.x)}));
    due.sort((x,y)=>x.at-y.at)
   }
  }
 };
 const kick=({l,side})=>{
  if(l.gone)return;
  if(l.set||l.near)sim.wake(l);
  for(let f=l.b.getFixtureList();f;f=f.getNext())f.setFriction(.02);
  for(let k=l.b.getContactList();k;k=k.next)k.contact.setFriction(.02);
  l.b.setAwake(true);l.b.setLinearVelocity(new P.Vec2(side*4,.4));l.b.setAngularVelocity(-side*3)
 };
 return sim
}

// ---- In a thread of its own --------------------------------------------------
// The page keeps a `film`: what each collapse looks like, and every picture of it so far.
// `serve` runs the collapse behind it, in tower-worker.js or in the page, and answers
// each message with what is new: pieces, chips, and where everything is.
function film(plan,standing,pulled,fallen){
 const up=new Set(standing),parts=[],f={plan,parts,chips:[],fallen,pulled,reel:[],now:null,time:0,out:false,rest:false,owed:0,bodies:0,moving:0,cost:0};
 for(const s of plan.slabs)if(up.has(s.id))parts.push({kind:'slab',s,loose:fallen.has(s.id),own:s.id===pulled});
 for(const s of plan.posts)if(up.has(s.user))parts.push({kind:'post',s,loose:fallen.has(s.user)});
 f.now={time:0,at:Float32Array.from(parts.flatMap(q=>q.loose?[q.s.x,q.s.y,0]:[NaN,NaN,NaN]))};f.reel.push(f.now);
 f.take=m=>{
  for(const q of m.born)parts.push({...q,s:q.kind==='slab'?plan.slabs[q.s]:plan.posts[q.s],loose:true,shard:true});
  f.chips.push(...m.chips);f.now={time:m.time,at:m.at};
  f.time=m.time;f.out=m.out;f.rest=m.rest;f.owed=m.owed;f.bodies=m.bodies;f.moving=m.moving;f.cost=m.cost;f.fresh=true;
  // Sixty pictures a second are enough to play it backwards.
  if(m.time-f.reel[f.reel.length-1].time>=1/60-1e-4&&f.reel.length<600)f.reel.push(f.now)
 };
 return f
}
const chipAt=(c,t)=>{t-=c.t;if(t<0)return null;const y=c.y+c.vy*t-G*UNIT*t*t/2;if(y>c.r)return {x:c.x+c.vx*t,y};const T=(c.vy+Math.sqrt(c.vy*c.vy+2*G*UNIT*Math.max(0,c.y-c.r)))/(G*UNIT);return {x:c.x+c.vx*T,y:c.r}};
// How long this computer takes over a heap of rubble: a sixtieth of a second of `n` pieces
// costs it about `weigh() * n ** 1.5` ms, once they lie on one another.
const HEAP=1.5;
function weigh(P){
 const slabs=[];for(let k=0;k<160;k++)slabs.push({id:k,x:(k%16-7.5)*24+(k/16|0)%2*9,y:14+(k/16|0)*24,w:16+k%5*3,h:14+k%3*4});
 const sim=world(P,{slabs,posts:[]},{wall:210,breaks:true}),t=[];sim.most=0;
 for(let k=0;k<90;k++){const a=performance.now();sim.step(1/60);if(k>50)t.push(performance.now()-a)}
 // Rubble from a real collapse was found to cost about 1.3 times as much as this tidy heap.
 return 1.3*t.sort((a,b)=>a-b)[t.length>>1]/160**HEAP
}
function serve(P,send){
 let on=null;
 const clock=()=>typeof performance==='undefined'?0:performance.now();
 const report=cost=>{
  const {sim,place}=on,at=new Float32Array(3*sim.parts.length).fill(NaN);
  sim.parts.forEach((q,k)=>{if(q.loose&&!q.gone){const p=sim.pose(q);at[3*k]=p.x;at[3*k+1]=p.y;at[3*k+2]=p.rot}});
  const born=sim.parts.slice(on.parts).map(q=>({kind:q.kind,s:place.get(q.s),own:!!q.own,poly:q.poly,mid:q.mid})),chips=sim.chips.slice(on.chips);
  on.parts=sim.parts.length;on.chips=sim.chips.length;
  send({id:on.id,born,chips,at,time:sim.time,out:sim.out,rest:sim.still(),bodies:sim.world.getBodyCount(),moving:sim.moving(),owed:sim.owed&&sim.world.getBodyCount()<sim.total?sim.owed:0,cost})
 };
 return m=>{
  if(m.act==='pull'){
   const sim=collapse(P,m.plan,m.standing,m.pulled,m.below,m.opt),place=new Map();
   m.plan.slabs.forEach((s,k)=>place.set(s,k));m.plan.posts.forEach((s,k)=>place.set(s,k));
   on={id:m.id,sim,place,parts:sim.parts.length,chips:0}
  }else if(on?.id!==m.id)return;
  else if(m.act==='step'){const t=clock();on.sim.most=m.most;on.sim.total=m.total;if(m.tug)on.sim.drag(m.tug.x,m.tug.y);on.sim.step(m.dt);report(clock()-t)}
  else if(m.act==='release')on.sim.release();
  else if(m.act==='end')on=null
 }
}
return {film,serve,weigh,HEAP,chipAt,UNIT,G,world,collapse,HEAD,BLOCK,GAP,ROW,POST,reach,uses,supports,falls,choose,layout,random,area,shatter,TOUGH,SIZE}
})();
if(typeof module!=='undefined')module.exports=towerCore;
