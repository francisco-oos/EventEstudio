'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EventStudioSeating=api;})(typeof globalThis==='object'?globalThis:this,function geometry(){
  function positions(capacity,shape,width=1,height=1){
    if(!Number.isInteger(capacity)||capacity<1||capacity>30)return [];
    if(shape!=="rect")return Array.from({length:capacity},(_,i)=>({index:i+1,x:50+45*Math.cos(2*Math.PI*i/capacity-Math.PI/2),y:50+45*Math.sin(2*Math.PI*i/capacity-Math.PI/2)}));
    // Stable perimeter order, starting at the top edge; proportionate to aspect.
    const w=Number(width)>0?Number(width):1,h=Number(height)>0?Number(height):1;
    const perimeter=2*(w+h);
    return Array.from({length:capacity},(_,i)=>{
      const d=(i+.5)*perimeter/capacity;
      let x,y;
      if(d<w){x=d/w;y=0;}else if(d<w+h){x=1;y=(d-w)/h;}else if(d<2*w+h){x=1-(d-w-h)/w;y=1;}else{x=0;y=1-(d-2*w-h)/h;}
      return {index:i+1,x:5+90*x,y:5+90*y};
    });
  }
  function seatStates(table,people){
    const byIndex=new Map();
    for(const p of people||[]){const a=p.assignment;if(a&&Number(a.tableId)===Number(table.id)&&Number.isInteger(a.seatIndex))byIndex.set(a.seatIndex,p);}
    const blocked=new Set(table.blockedSeatIndices||[]);
    return positions(Number(table.capacity),table.shape,table.width,table.height).map(s=>({...s,person:byIndex.get(s.index)||null,state:byIndex.has(s.index)?"occupied":blocked.has(s.index)?"outside-view":"free"}));
  }
  function roster(table,people){
    const families=new Map();
    for(const p of (people||[]).filter(p=>Number(p.assignment?.tableId)===Number(table.id)).sort((a,b)=>a.assignment.seatIndex-b.assignment.seatIndex)){
      // Family identity is the invitation ID, not its display name.
      if(!families.has(p.guestId))families.set(p.guestId,{guestId:p.guestId,family:p.family,people:[]});
      families.get(p.guestId).people.push(p);
    }
    return [...families.values()];
  }
  function assignmentTarget(table,people,seatIndex,guestId,personKey){
    if(!table?.id||!Number.isInteger(seatIndex)||seatIndex<1||seatIndex>Number(table.capacity))return {ok:false,reason:"invalid-seat"};
    const person=(people||[]).find(p=>String(p.guestId)===String(guestId)&&p.personKey===personKey);
    if(!person)return {ok:false,reason:"missing-person"};
    const seat=seatStates(table,people).find(s=>s.index===seatIndex);
    if(!seat||seat.state==="outside-view"||(seat.person&&(String(seat.person.guestId)!==String(guestId)||seat.person.personKey!==personKey)))return {ok:false,reason:"occupied"};
    return {ok:true,body:{guestId:Number(guestId),personKey,tableId:Number(table.id),seatIndex}};
  }
  function clampZoom(value){return Math.min(2.5,Math.max(1,Number(value)||1));}
  // Expansion only: existing positions and deliberately unassigned slots are not moved.
  function addedPersonKeys(people,previousAdults,previousChildren){
    return (people||[]).filter(p=>{
      const match=/^(adult|child)-(\d+)$/.exec(p.personKey);
      return match&&Number(match[2])>(match[1]==="adult"?previousAdults:previousChildren);
    }).map(p=>p.personKey);
  }
  return {positions,seatStates,roster,assignmentTarget,clampZoom,addedPersonKeys};
});
