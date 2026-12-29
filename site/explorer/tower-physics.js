'use strict';
// Rigid bodies for the Tower from Rapier, a physics engine in Rust. `tower-physics/`, at the top of
// the repository, holds the source of tower-physics.wasm. The functions are those of
// tower-planck.js, which says what they do.
const towerPhysics=async bytes=>{
 const {instance}=await WebAssembly.instantiate(bytes,{}),r=instance.exports;
 // Memory that grows moves, so its views are made anew when it has.
 let whole=null;const floats=()=>whole?.buffer===r.memory.buffer?whole:whole=new Float32Array(r.memory.buffer);
 return {name:'rapier',exponent:1.1,crowd:300,tick:1/240,world(g){
  r.start(g,4);
  let count=0;
  const e={state:null,
   add({poly,x,y,angle=0,fixed=false,friction,bounce=0,kind,meets,key=-1}){
    floats().set(poly.flatMap(p=>[p.x,p.y]),r.scratch()>>2);
    const i=r.add(poly.length,x,y,angle,fixed?1:0,friction,bounce,kind,meets,key);
    if(i<0)throw Error('not a convex piece');
    count=i+1;look();return i
   },
   remove(i){r.remove(i)},
   fix(i,fixed){r.fix(i,fixed?1:0)},
   wake(i){r.wake(i)},
   push(i,vx,vy,spin){r.push(i,vx,vy,spin)},
   meets(i,meets){r.meets(i,meets)},
   hide(i,key){r.hide(i,key)},
   slip(i,friction){r.slip(i,friction)},
   touching(i){const n=r.touching(i);return Array.from(new Uint32Array(r.memory.buffer,r.nearby(),n))},
   hold(i,x,y){r.hold(i,x,y)},
   drag(x,y){r.drag(x,y)},
   release(){r.let_go()},
   step(dt,least,speed){
    const n=r.step(dt,least,speed),out=[];look();
    const f=floats(),at=r.blows()>>2;
    for(let k=0;k<n;k++){const p=at+8*k;out.push({a:f[p],b:f[p+1],J:f[p+2],x:f[p+3],y:f[p+4],nx:f[p+5],ny:f[p+6],close:f[p+7]})}
    return out
   }
  };
  const look=()=>{const at=r.state()>>2;e.state=floats().subarray(at,at+7*count)};
  return e
 }}
};
if(typeof module!=='undefined')module.exports=towerPhysics;
