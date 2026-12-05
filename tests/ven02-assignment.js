'use strict';
const assert=require('node:assert/strict'),G=require('../public/seating-geometry');
const t={id:10,capacity:4,shape:'rect',blockedSeatIndices:[2]},people=[{guestId:1,personKey:'adult-1',name:'Ana',assignment:{tableId:10,seatIndex:1}},{guestId:1,personKey:'adult-2',name:'Acompañante',assignment:null},{guestId:2,personKey:'adult-1',name:'Ana'}];
assert.equal(G.assignmentTarget(t,people,1,2,'adult-1').reason,'occupied');assert.equal(G.assignmentTarget(t,people,2,1,'adult-2').reason,'occupied');assert.equal(G.assignmentTarget(t,people,3,1,'adult-3').reason,'missing-person');assert.equal(G.assignmentTarget(t,people,2.5,1,'adult-2').reason,'invalid-seat');assert.equal(G.assignmentTarget(t,people,5,1,'adult-2').reason,'invalid-seat');assert.deepEqual(G.assignmentTarget(t,people,3,1,'adult-2').body,{guestId:1,personKey:'adult-2',tableId:10,seatIndex:3});assert.equal(G.assignmentTarget(t,people,1,1,'adult-1').ok,true);assert.equal(G.clampZoom(10),2.5);assert.equal(G.clampZoom(0),1);assert.equal(G.clampZoom(1.5),1.5);console.log('VEN02: 10 assignment and viewport contracts OK');

assert.deepEqual(G.addedPersonKeys([{personKey:'adult-1'},{personKey:'adult-2'},{personKey:'child-1'}],1,1),['adult-2']);
assert.deepEqual(G.addedPersonKeys([{personKey:'adult-1'},{personKey:'adult-2'},{personKey:'child-1'},{personKey:'child-2'}],2,1),['child-2']);
assert.deepEqual(G.addedPersonKeys([{personKey:'adult-1'},{personKey:'adult-2'}],2,0),[]);
console.log('VEN02: 3 expansion identity contracts OK');
