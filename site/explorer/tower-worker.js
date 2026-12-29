'use strict';
// The falling blocks of the Tower, in a thread of their own, so that the page is left free to draw.
// The small engine in JavaScript is ready first. The one in Rust carries several times as many
// pieces, and takes over once it is here, unless the browser cannot run it.
importScripts('vendor/planck.min.js','tower-planck.js','tower-core.js','tower-physics.js');
const hear=towerCore.serve(towerPlanck(planck),m=>postMessage(m,[m.at.buffer]));
onmessage=e=>hear(e.data);
const ready=E=>{const heap=towerCore.weigh(E);hear.use.engine=E;postMessage({ready:true,heap,exponent:E.exponent,name:E.name})};
ready(hear.use.engine);
fetch('vendor/tower-physics.wasm').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(towerPhysics).then(ready).catch(()=>{});
