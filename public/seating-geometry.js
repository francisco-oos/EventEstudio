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
  function seatLabel(person,mode="name"){
    if(!person||mode==="none")return "";
    return String(mode==="family"?person.family:(person.name||person.family)).trim();
  }
  function physicalBox(item,bounds){
    return {x:bounds.x+Number(item.x)*bounds.w/100,y:bounds.y+Number(item.y)*bounds.h/100,w:Number(item.width)*bounds.w/100,h:Number(item.height)*bounds.h/100,rotation:Number(item.rotation||0)};
  }
  function seatPoint(box,seat){
    const a=box.rotation*Math.PI/180,dx=(seat.x/100-.5)*box.w,dy=(seat.y/100-.5)*box.h;
    return {x:box.x+box.w/2+dx*Math.cos(a)-dy*Math.sin(a),y:box.y+box.h/2+dx*Math.sin(a)+dy*Math.cos(a)};
  }
  function rotatedBounds(box){
    const a=box.rotation*Math.PI/180,w=Math.abs(box.w*Math.cos(a))+Math.abs(box.h*Math.sin(a)),h=Math.abs(box.w*Math.sin(a))+Math.abs(box.h*Math.cos(a));
    return {x:box.x+(box.w-w)/2,y:box.y+(box.h-h)/2,w,h};
  }
  function intersects(a,b,pad=2){return a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;}
  // Labels stay outside furniture and one another, never shrink below the chosen type size.
  // Unplaced labels are returned for a detailed table view rather than silently discarded.
  function labelPlan(tables,zones,people,bounds,mode,measure,{height=13,maxWidth=145,gap=5}={}){
    const labels=[],omitted=[],occupied=[...tables,...zones].map(item=>rotatedBounds(physicalBox(item,bounds)));
    if(mode==="none")return {labels,omitted};
    for(const table of tables){
      if(!table.id)continue;
      const box=physicalBox(table,bounds),outer=rotatedBounds(box);
      for(const seat of seatStates(table,people)){
        if(!seat.person)continue;
        const text=seatLabel(seat.person,mode),point=seatPoint(box,seat),w=Math.ceil(measure(text))+8,h=height;
        const item={tableId:table.id,seatIndex:seat.index,text,point};
        if(!text||w>maxWidth){omitted.push(item);continue;}
        const cx=box.x+box.w/2,cy=box.y+box.h/2;
        const dirs=[{x:outer.x+outer.w+gap,y:point.y-h/2,score:(point.x-cx)/Math.max(1,box.w)},{x:outer.x-w-gap,y:point.y-h/2,score:(cx-point.x)/Math.max(1,box.w)},{x:point.x-w/2,y:outer.y-h-gap,score:(cy-point.y)/Math.max(1,box.h)},{x:point.x-w/2,y:outer.y+outer.h+gap,score:(point.y-cy)/Math.max(1,box.h)}].sort((a,b)=>b.score-a.score);
        let placed=null;
        for(const d of dirs){
          const r={x:d.x,y:d.y,w,h};
          if(r.x<bounds.x+2||r.y<bounds.y+2||r.x+r.w>bounds.x+bounds.w-2||r.y+r.h>bounds.y+bounds.h-2||occupied.some(o=>intersects(r,o)))continue;
          placed=r;break;
        }
        if(placed){occupied.push(placed);labels.push({...item,...placed});}else omitted.push(item);
      }
    }
    return {labels,omitted};
  }
  return {positions,seatStates,roster,assignmentTarget,clampZoom,addedPersonKeys,seatLabel,physicalBox,seatPoint,labelPlan,intersects};
});
