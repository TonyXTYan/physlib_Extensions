'use strict';
// The falling blocks of the Tower, in a thread of their own, so that the page is left free to draw.
importScripts('vendor/planck.min.js','tower-core.js');
const hear=towerCore.serve(planck,m=>postMessage(m,[m.at.buffer]));
onmessage=e=>hear(e.data);
postMessage({ready:true,heap:towerCore.weigh(planck)});
