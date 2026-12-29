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
// Rigid bodies from an engine, Rapier or Box2D (see `world`). A block is 38 px, taken as 30 cm of stone,
// so free fall is 9.81 m/s^2 at that scale. Two things are added to it: how pieces
// break, just below, and the rule in `collapse` that a proof needs all its supports.
// Time runs in steps of 1/240 s, or of 1/120 s with more pieces than the engine's `crowd`.
const UNIT=60,STONE=BLOCK/.3,G=9.81*STONE/UNIT;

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
// Second moment of area about the origin, which is the middle of the piece.
const inertia=p=>p.reduce((a,q,k)=>{const r=p[(k+1)%p.length],c=q.x*r.y-r.x*q.y;return a+c*(q.x*q.x+q.x*r.x+r.x*r.x+q.y*q.y+q.y*r.y+r.y*r.y)},0)/12;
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
// The kinds of piece, one bit each, so that each can say which of them it meets.
const FLOOR=1,EDGES=2,LOOSE=4,STANDING=8,LEG=16,PULLED=32,ALL=63;
// `E` is the engine that moves the pieces: tower-physics.js (Rust), or tower-planck.js.
// Both take lengths in units of 60 px, and call each piece by its number.
function world(E,plan,opt={}){
 const e=E.world(G),{tick,crowd}=E,U=UNIT;
 // The ground and the walls are thick, so that nothing can pass through them in one step.
 const box=(w,h)=>[{x:-w/2,y:-h/2},{x:w/2,y:-h/2},{x:w/2,y:h/2},{x:-w/2,y:h/2}],small=p=>p.map(q=>({x:q.x/U,y:q.y/U}));
 const solid=(x0,y0,x1,y1,friction,kind)=>e.add({poly:small(box(x1-x0,y1-y0)),x:(x0+x1)/2/U,y:(y0+y1)/2/U,fixed:true,friction,kind,meets:ALL});
 solid(-9000,-300,9000,0,.6,FLOOR);
 // Edges of the page, so that rubble stays in view.
 if(opt.wall){solid(-opt.wall-300,0,-opt.wall,9000,.1,EDGES);solid(opt.wall,0,opt.wall+300,9000,.1,EDGES)}
 const parts=[],slab=new Map(),by=[],key=new Map(plan.slabs.map((s,k)=>[s.id,k]));let moving=0,count=opt.wall?3:1;
 const enter=(q,spec)=>{
  q.i=e.add({...spec,poly:small(spec.poly),fixed:!q.loose,kind:q.sort,meets:q.meets,key:q.kind==='slab'?key.get(q.s.id):-1});
  for(const v of q.behind||[])e.hide(q.i,key.get(v));
  q.mass=area(spec.poly)/U/U;q.turn=inertia(spec.poly)/U**4;by[q.i]=q;parts.push(q);count++;if(q.loose)moving++;return q
 };
 const add=(s,kind)=>{
  const loose=opt.loose?opt.loose(s,kind):true,sort=loose?opt.sort?.(s,kind)||LOOSE:STANDING,poly=box(s.w-.1,s.h);
  return enter({kind,s,loose,sort,meets:sort===PULLED?FLOOR|LEG|PULLED:ALL,home:{x:s.x,y:s.y},poly,mid:{x:0,y:0},worn:0,
   // A post drawn behind a slab is behind it: the two never meet.
   behind:kind==='post'?new Set(s.behind.filter(v=>key.has(v)&&!opt.gone?.has(v))):null},{poly,x:s.x/U,y:s.y/U,angle:opt.lean||0,friction:.45,bounce:.06})
 };
 for(const s of plan.slabs)if(!opt.gone||!opt.gone.has(s.id))slab.set(s.id,add(s,'slab'));
 for(const p of plan.posts)if(!opt.gone||!opt.gone.has(p.user))add(p,'post');
 // Where a piece is and how it moves, in units; and a point of it, seen from the page or from the piece.
 const at=q=>{const s=e.state,k=7*q.i;return {x:s[k],y:s[k+1],rot:s[k+2],vx:s[k+3],vy:s[k+4],spin:s[k+5],awake:s[k+6]>0}};
 const inside=(m,x,y)=>{const c=Math.cos(m.rot),s=Math.sin(m.rot),dx=x-m.x,dy=y-m.y;return {x:c*dx+s*dy,y:c*dy-s*dx}};
 const outside=(m,x,y)=>{const c=Math.cos(m.rot),s=Math.sin(m.rot);return {x:m.x+c*x-s*y,y:m.y+s*x+c*y}};
 // Give a piece the push (jx, jy) at the point (x, y).
 const shove=(q,jx,jy,x,y)=>{const m=at(q);e.push(q.i,m.vx+jx/q.mass,m.vy+jy/q.mass,m.spin+((x-m.x)*jy-(y-m.y)*jx)/q.turn)};
 // Every blow is weighed where it lands. Only what falls can break: what still stands
 // is untouched, because a result does not depend on what rests on it.
 const rnd=random(opt.seed||1),blows=new Map(),struck=new Set();
 const feel=({a,b,J,x,y,nx,ny,close})=>{
  a=by[a];b=by[b];
  for(const [q,o,sign] of [[a,b,-1],[b,a,1]]){
   if(!q?.loose||q.gone||q.whole)continue;
   const share=J*close/2/q.mass/(TOUGH*SIZE/wide(q));
   if(share<.12)continue;
   q.worn+=share;if(q.set)struck.add(q);
   q.scar=inside(at(q),x,y);
   const old=blows.get(q);if(!old||old.share<share)blows.set(q,{share,J,at:{x,y},n:{x:nx*sign,y:ny*sign},o,fresh:true,close})
  }
 };
 // Rubble that has come to rest is set in place, where it costs nothing, until something
 // strikes it or what it lies on gives way.
 const settle=(q,near)=>{
  // Whatever holds it up must have been set first, or it could slip away and leave this in the air.
  const y=at(q).y;if(near.some(k=>{const n=by[k];return n?.loose&&!n.set&&at(n).y<y}))return;
  for(const k of near){const n=by[k];if(n){(q.near||=new Set()).add(n);(n.near||=new Set()).add(q)}}
  q.set=true;e.fix(q.i,true);moving--
 };
 const wake=q=>{
  for(const todo=[q];todo.length;){
   const a=todo.pop();if(a.gone)continue;
   const y=at(a).y;
   if(a.set){a.set=false;e.fix(a.i,false);moving++}
   a.calm=0;e.wake(a.i);
   for(const n of a.near||[])if(n.set&&at(n).y>y)todo.push(n);
   a.near=null
  }
 };
 const fineness=()=>Math.min(SMALLEST/3,Math.max(1,(api.most/ORDINARY)**.6)*(1+.6*api.age)),wide=q=>Math.sqrt(q.mass)*UNIT;
 const room=q=>moving<=api.most*(q.shard?.92:1.15)&&count<api.total;
 // Cracked stone under load goes on failing slowly (static fatigue), so while the computer has
 // time to spare the cracked pieces come apart too: `age` runs from 0 to 1 over two such seconds,
 // and takes the damage that a piece can bear from 1 down to `TIRED`. That pace is chosen.
 const owing=()=>parts.filter(q=>q.worn>=1-(1-TIRED)*api.age&&q.loose&&!q.gone&&!q.whole&&wide(q)>=SMALLEST/fineness()&&!q.solid);
 const split=(q,hit)=>{
  const d=wide(q),fine=fineness();
  // Late in a big collapse the smaller pieces stop breaking first, so that every block still can.
  if(d<SMALLEST/fine||!room(q))return;
  const l=inside(at(q),hit.at.x,hit.at.y),mark={x:l.x*U+q.mid.x,y:l.y*U+q.mid.y};
  const xs=q.poly.map(p=>p.x),ys=q.poly.map(p=>p.y),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys);
  const n=Math.max(2,Math.round(fine*Math.min(7,.8+Math.sqrt(q.worn)+.2*Math.max(W/H,H/W))));
  const cells=shatter(q.poly,mark,n,rnd,fine);if(cells.length<2){q.solid=true;return}
  if(q.set||q.near)wake(q);
  // The contact pushed only until the piece gave way, so the rest of the push is taken
  // back from both sides. What is left of the motion goes to the pieces unchanged.
  // If the other piece broke in the same instant, that has been done already.
  if(hit.fresh&&!hit.o?.gone){
   // A piece caught between two others feels both, so no more is taken than stopping it needed.
   const give=p=>{const m=at(p),r=(hit.at.x-m.x)*hit.n.y-(hit.at.y-m.y)*hit.n.x;return 1/p.mass+r*r/p.turn};
   const stop=hit.close/(give(q)+(hit.o?.loose&&!hit.o.set?give(hit.o):0)),back=Math.min(hit.J,stop)*(1-1/Math.sqrt(Math.max(1,q.worn)));
   shove(q,-hit.n.x*back,-hit.n.y*back,hit.at.x,hit.at.y);
   if(hit.o?.loose&&!hit.o.set)shove(hit.o,hit.n.x*back,hit.n.y*back,hit.at.x,hit.at.y)
  }
  const m=at(q);
  q.gone=true;q.bits=[];
  for(const cell of cells){
   const mid=centre(cell),p=outside(m,(mid.x-q.mid.x)/U,(mid.y-q.mid.y)/U),poly=cell.map(p=>({x:p.x-mid.x,y:p.y-mid.y}));
   const part=enter({kind:q.kind,s:q.s,loose:true,sort:q.sort,meets:q.meets,home:q.home,poly:cell,mid,worn:CRACKED*Math.exp(-Math.hypot(mid.x-mark.x,mid.y-mark.y)/d),shard:true,age:(q.age||0)+1,behind:q.behind,front:q.front,own:q.own},
    {poly,x:p.x,y:p.y,angle:m.rot,friction:.55,bounce:.08});
   e.push(part.i,m.vx-m.spin*(p.y-m.y),m.vy+m.spin*(p.x-m.x),m.spin);q.bits.push(part)
  }
  // Chips fly from the blow on plain parabolas, too light to push anything.
  for(let k=!hit.fresh?1:q.shard?Math.min(4,1+Math.round(q.worn)):Math.min(9,3+Math.round(q.worn*2));k--;){
   const t=(rnd()-.5)*2.6,f=hit.close*(.15+.5*rnd()),nx=hit.n.x*Math.cos(t)-hit.n.y*Math.sin(t),ny=hit.n.x*Math.sin(t)+hit.n.y*Math.cos(t);
   api.chips.push({x:hit.at.x*UNIT,y:hit.at.y*UNIT,vx:nx*f*UNIT,vy:ny*f*UNIT,r:.7+1.1*rnd(),t:api.time})
  }
  e.remove(q.i);by[q.i]=null;count--;moving--;api.broken.push(q);api.onbreak?.(q)
 };
 const api={engine:e,wake,shove,at,most:opt.most||ORDINARY,total:opt.total||2000,owed:0,age:0,parts,slab,time:0,left:0,knocked:[],chips:[],broken:[],
  pose(q){const s=e.state,k=7*q.i;return {x:s[k]*U,y:s[k+1]*U,rot:s[k+2]}},
  moved(q){const p=api.pose(q);return Math.hypot(p.x-q.home.x,p.y-q.home.y)+Math.abs(p.rot)*q.s.w/2},
  // Change which kinds a piece meets, also for what it breaks into.
  meet(q,meets){q.meets=meets;e.meets(q.i,meets)},
  step(dt){
   api.left+=dt;
   while(api.left>=tick-1e-9){
    const h=count>crowd&&api.left>=2*tick-1e-9?2*tick:tick;
    const hits=e.step(h,.02,1);api.left-=h;api.time+=h;
    if(opt.breaks){
     hits.forEach(feel);
     if(blows.size){for(const [q,hit] of blows)if(q.worn>=1)split(q,hit);blows.clear()}
     if(struck.size){for(const q of struck)if(!q.gone)wake(q);struck.clear()}
     for(const q of parts)if(q.front&&!q.gone&&!q.set&&!q.whole){
      const s=e.state,k=7*q.i;
      q.calm=s[k+3]*s[k+3]+s[k+4]*s[k+4]<.0036&&Math.abs(s[k+5])<.25?(q.calm||0)+h:0;
      if(q.calm>.3){const near=e.touching(q.i);if(near.length)settle(q,near)}
     }
     const spare=opt.ages&&api.time>1.2&&moving<api.most*.7;if(spare)api.age=Math.min(1,api.age+h/2);
     const due=api.age?owing():[];api.owed=due.length;
     if(due.length&&spare){
      const q=due.reduce((a,b)=>b.mass>a.mass?b:a),c=q.scar||{x:0,y:0};
      split(q,{at:outside(at(q),c.x,c.y),n:{x:0,y:1},J:0,o:null,close:1})
     }
    }
    api.after?.()
   }
  },
  moving:()=>moving,bodies:()=>count,
  still(){return !(api.owed&&count<api.total)&&parts.every(q=>!q.loose||q.gone||q.set||!e.state[7*q.i+6])}
 };
 return api
}
// Pull one result out sideways. Everything that rests on it is let go at once and
// left to gravity; what still stands does not move, and rubble cannot knock it over.
// Stone can balance on the supports it has left, but a proof cannot, so a block that
// has lost a support and is still up after `patience` seconds loses the others too.
function collapse(E,plan,standing,pulled,below,opt={}){
 const fallen=new Set(falls(below,standing,pulled)),up=new Set(standing),patience=opt.patience??.4;
 const gone=new Set(plan.slabs.map(s=>s.id).filter(v=>!up.has(v)));
 // The pulled block comes out in front of the page: it meets only its own supports,
 // the supports that stood on it, and the floor.
 const sort=(s,kind)=>kind==='slab'?s.id===pulled?PULLED:LOOSE:s.user===pulled||s.used===pulled?LEG:LOOSE;
 const sim=world(E,plan,{gone,wall:opt.wall,most:opt.most,total:opt.total,breaks:opt.breaks!==false,ages:true,seed:pulled+1,sort,loose:(s,kind)=>fallen.has(kind==='slab'?s.id:s.user)});
 const e=sim.engine,block=sim.slab.get(pulled);block.own=block.whole=true;
 const lost=new Map(),legs=new Map();
 for(const q of sim.parts)if(q.kind==='post'&&q.loose){if(!legs.has(q.s.user))legs.set(q.s.user,[]);legs.get(q.s.user).push(q)}
 const grip=opt.grip||{x:block.s.x,y:block.s.y};
 let held=false;
 sim.drag=(x,y)=>{if(block.gone)return;if(!held){e.hold(block.i,grip.x/UNIT,grip.y/UNIT);held=true}e.wake(block.i);e.drag(x/UNIT,y/UNIT)};
 sim.release=()=>{if(held){e.release();held=false}block.whole=false};
 const waiting=new Set([...fallen].filter(v=>v!==pulled)),due=[],knocked=new Map();
 // A block that has broken no longer stands, wherever its pieces are.
 sim.onbreak=q=>{if(q.kind==='slab'&&!q.shard){waiting.delete(q.s.id);if(!lost.has(q.s.id))lost.set(q.s.id,sim.time)}};
 Object.assign(sim,{fallen,lost,block,pulled,out:false});
 sim.after=()=>{
  if(opt.auto){
   const t=sim.time/.34,side=opt.auto;
   if(t<1)sim.drag(grip.x+side*(block.s.w*.5+130)*t*t*(3-2*t),grip.y+6);else sim.release()
  }
  if(!sim.out&&(sim.moved(block)>Math.min(60,block.s.w*.4)||opt.auto&&sim.time>.4)){
   sim.out=true;
   // From here on the edges of the page hold it too.
   for(const q of sim.parts)if(q.own&&!q.gone)sim.meet(q,q.meets|EDGES)
  }
  if(sim.out&&!lost.has(pulled))lost.set(pulled,sim.time);
  while(due.length&&due[0].at<=sim.time)kick(due.shift());
  if(!sim.out)return;
  // Rubble that comes to rest on something that still stands slips off in front of it,
  // so that in the end all that fell lies on the floor.
  for(const q of sim.parts){
   if(!q.loose||q.gone||q.front)continue;
   const since=lost.get(q.kind==='slab'?q.s.id:q.s.user);
   if(since===undefined||sim.time-since<.8)continue;
   const m=sim.at(q);
   if(Math.hypot(m.vx,m.vy)<.9||sim.time-since>2.2){q.front=true;sim.meet(q,q.meets&~STANDING);e.wake(q.i)}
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
    if(sim.time-knocked.get(v)>.9&&!q.freed){
     q.freed=true;const all=sim.parts.filter(l=>l.kind==='post'&&l.s.user===v&&!l.gone);
     legs.get(v).forEach(l=>l.behind.add(v));for(const l of all){l.behind.add(v);e.hide(l.i,plan.slabs.findIndex(s=>s.id===v));e.wake(l.i)}
     e.wake(q.i)
    }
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
  e.slip(l.i,.02);e.push(l.i,side*4,.4,-side*3)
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
// costs it about `weigh() * n ** E.exponent` ms, once they lie on one another.
function weigh(E){
 const slabs=[];for(let k=0;k<160;k++)slabs.push({id:k,x:(k%16-7.5)*24+(k/16|0)%2*9,y:14+(k/16|0)*24,w:16+k%5*3,h:14+k%3*4});
 const sim=world(E,{slabs,posts:[]},{wall:210,breaks:true}),t=[];sim.most=0;
 for(let k=0;k<90;k++){const a=performance.now();sim.step(1/60);if(k>50)t.push(performance.now()-a)}
 // Rubble from a real collapse was found to cost about 1.3 times as much as this tidy heap.
 return 1.3*t.sort((a,b)=>a-b)[t.length>>1]/160**E.exponent
}
function serve(E,send){
 let on=null;const use={engine:E};
 const clock=()=>typeof performance==='undefined'?0:performance.now();
 const report=cost=>{
  const {sim,place}=on,at=new Float32Array(3*sim.parts.length).fill(NaN);
  sim.parts.forEach((q,k)=>{if(q.loose&&!q.gone){const p=sim.pose(q);at[3*k]=p.x;at[3*k+1]=p.y;at[3*k+2]=p.rot}});
  const born=sim.parts.slice(on.parts).map(q=>({kind:q.kind,s:place.get(q.s),own:!!q.own,poly:q.poly,mid:q.mid})),chips=sim.chips.slice(on.chips);
  on.parts=sim.parts.length;on.chips=sim.chips.length;
  send({id:on.id,born,chips,at,time:sim.time,out:sim.out,rest:sim.still(),bodies:sim.bodies(),moving:sim.moving(),owed:sim.owed&&sim.bodies()<sim.total?sim.owed:0,cost})
 };
 // A better engine may arrive later: `use.engine` then takes over from the next pull.
 return Object.assign(m=>{
  if(m.act==='pull'){
   const sim=collapse(use.engine,m.plan,m.standing,m.pulled,m.below,m.opt),place=new Map();
   m.plan.slabs.forEach((s,k)=>place.set(s,k));m.plan.posts.forEach((s,k)=>place.set(s,k));
   on={id:m.id,sim,place,parts:sim.parts.length,chips:0}
  }else if(on?.id!==m.id)return;
  else if(m.act==='step'){const t=clock();on.sim.most=m.most;on.sim.total=m.total;if(m.tug)on.sim.drag(m.tug.x,m.tug.y);on.sim.step(m.dt);report(clock()-t)}
  else if(m.act==='release')on.sim.release();
  else if(m.act==='end')on=null
 },{use})
}
return {film,serve,weigh,chipAt,UNIT,G,world,collapse,HEAD,BLOCK,GAP,ROW,POST,reach,uses,supports,falls,choose,layout,random,area,shatter,TOUGH,SIZE}
})();
if(typeof module!=='undefined')module.exports=towerCore;
