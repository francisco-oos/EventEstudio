'use strict';
const assert=require('node:assert/strict');
const V=require('../public/photo-viewer.js');
assert.equal(V.wrapIndex(-1,3),2);assert.equal(V.wrapIndex(3,3),0);assert.equal(V.wrapIndex(3,0),0);
assert.equal(V.classify(-70,1,1),'next');assert.equal(V.classify(80,1,1),'previous');assert.equal(V.classify(2,90,1),'close');assert.equal(V.classify(70,80,1),'none');assert.equal(V.classify(-70,1,2),'pan');
assert.equal(V.constrain({scale:5,x:900,y:-999},300,400,200,300).scale,4);
assert.equal(V.constrain({scale:1,x:900,y:-999},300,400,200,300).x,0);
assert.equal(V.constrain({scale:2,x:900,y:-999},300,400,200,300).x,50);
console.log('UX02: 11 geometry and gesture contracts OK');
