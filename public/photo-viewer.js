'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EventStudioPhotoViewer=api;})(typeof globalThis==='object'?globalThis:this,function viewerFactory(){
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function wrapIndex(index,count){return count>0?((index%count)+count)%count:0;}
  function constrain({scale,x,y},stageW,stageH,imageW,imageH){
    scale=clamp(scale,1,4);const maxX=Math.max(0,(imageW*scale-stageW)/2),maxY=Math.max(0,(imageH*scale-stageH)/2);
    return {scale,x:clamp(x,-maxX,maxX),y:clamp(y,-maxY,maxY)};
  }
  function classify(dx,dy,scale){
    if(scale>1.01)return "pan";
    if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.2)return dx<0?"next":"previous";
    if(dy>=80&&dy>Math.abs(dx)*1.2)return "close";
    return "none";
  }
  function mount({root,stage,image,counter,previous,next,close,zoom,getItems,labels}){
    let items=[],index=0,opened=false,ownsScrollLock=false,previousFocus=null,scrollY=0;
    let state={scale:1,x:0,y:0},pointers=new Map(),gesture=null,preloads=[],lastTap=null;
    const doc=root.ownerDocument,win=doc.defaultView;
    function draw(){
      state=constrain(state,stage.clientWidth,stage.clientHeight,image.offsetWidth,image.offsetHeight);
      image.style.transform="translate("+state.x+"px,"+state.y+"px) scale("+state.scale+")";
      zoom.textContent=state.scale>1.01?labels().zoomOut:labels().zoomIn;
      zoom.setAttribute("aria-label",zoom.textContent);
    }
    function reset(){state={scale:1,x:0,y:0};draw();}
    function changeScale(scale,point){
      const nextScale=clamp(scale,1,4),ratio=nextScale/state.scale;
      const rect=stage.getBoundingClientRect();
      const px=point?point.x-rect.left-rect.width/2:0,py=point?point.y-rect.top-rect.height/2:0;
      state={scale:nextScale,x:px-(px-state.x)*ratio,y:py-(py-state.y)*ratio};draw();
    }
    function show(i){
      index=wrapIndex(i,items.length);reset();pointers.clear();gesture=null;lastTap=null;
      image.alt=labels().photo+" "+(index+1);image.src=items[index];counter.textContent=(index+1)+" / "+items.length;
      previous.hidden=next.hidden=items.length<2;
      const adjacent=new Set([wrapIndex(index-1,items.length),wrapIndex(index+1,items.length)]);adjacent.delete(index);
      preloads=Array.from(adjacent,i=>{const img=new win.Image();img.decoding="async";img.src=items[i];return img;});
    }
    function open(i,origin=null){
      items=getItems().slice();if(!items.length)return;
      if(!opened){
        previousFocus=origin||doc.activeElement;scrollY=win.scrollY;ownsScrollLock=!doc.body.classList.contains("no-scroll");
        doc.body.classList.add("no-scroll","es-photo-viewer-open");root.classList.remove("hidden");opened=true;
      }
      const copy=labels();root.setAttribute("aria-label",copy.photo);close.setAttribute("aria-label",copy.close);
      previous.setAttribute("aria-label",copy.previous);next.setAttribute("aria-label",copy.next);
      show(i);close.focus({preventScroll:true});
    }
    function dismiss(){
      if(!opened)return;opened=false;root.classList.add("hidden");doc.body.classList.remove("es-photo-viewer-open");
      if(ownsScrollLock)doc.body.classList.remove("no-scroll");
      pointers.clear();gesture=null;preloads=[];lastTap=null;
      image.removeAttribute("src");
      const focusTarget=previousFocus,restoreY=scrollY;
      win.scrollTo({top:restoreY,behavior:"instant"});
      win.requestAnimationFrame(()=>{if(!opened&&focusTarget?.isConnected)focusTarget.focus({preventScroll:true});});
    }
    function move(step){if(opened&&items.length>1)show(index+step);}
    function toggleZoom(point){changeScale(state.scale>1.01?1:2.5,point);}
    function pair(){
      const [a,b]=Array.from(pointers.values());
      return {distance:Math.hypot(a.x-b.x,a.y-b.y),center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
    }
    stage.addEventListener("pointerdown",event=>{
      if(!opened||event.button!==0)return;
      stage.setPointerCapture?.(event.pointerId);
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(pointers.size===1)gesture={kind:"single",startX:event.clientX,startY:event.clientY,x:state.x,y:state.y,at:Date.now()};
      else if(pointers.size===2){const p=pair();gesture={kind:"pinch",distance:p.distance,center:p.center};}
      else gesture={kind:"cancelled"};
    });
    stage.addEventListener("pointermove",event=>{
      if(!pointers.has(event.pointerId)||!gesture)return;
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(gesture.kind==="pinch"&&pointers.size===2){
        const p=pair();
        if(gesture.distance>0){changeScale(state.scale*p.distance/gesture.distance,gesture.center);state.x+=p.center.x-gesture.center.x;state.y+=p.center.y-gesture.center.y;draw();}
        gesture={kind:"pinch",distance:p.distance,center:p.center};
      }else if(gesture.kind==="single"&&state.scale>1.01){
        state.x=gesture.x+event.clientX-gesture.startX;state.y=gesture.y+event.clientY-gesture.startY;draw();
      }
    });
    function end(event,cancelled=false){
      if(!pointers.has(event.pointerId))return;
      const g=gesture;pointers.delete(event.pointerId);
      if(pointers.size){gesture={kind:"cancelled"};return;}
      gesture=null;if(cancelled||g?.kind!=="single")return;
      const dx=event.clientX-g.startX,dy=event.clientY-g.startY,action=classify(dx,dy,state.scale);
      if(action==="next"){move(1);return;}if(action==="previous"){move(-1);return;}if(action==="close"){dismiss();return;}
      if(event.pointerType!=="mouse"&&Math.hypot(dx,dy)<12&&Date.now()-g.at<300){
        if(lastTap&&Date.now()-lastTap.at<320&&Math.hypot(lastTap.x-event.clientX,lastTap.y-event.clientY)<35){toggleZoom({x:event.clientX,y:event.clientY});lastTap=null;}
        else lastTap={x:event.clientX,y:event.clientY,at:Date.now()};
      }
    }
    stage.addEventListener("pointerup",event=>end(event));stage.addEventListener("pointercancel",event=>end(event,true));
    stage.addEventListener("dblclick",event=>{if(!event.sourceCapabilities?.firesTouchEvents)toggleZoom({x:event.clientX,y:event.clientY});});
    image.addEventListener("load",draw);image.addEventListener("error",reset);
    previous.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));close.addEventListener("click",dismiss);zoom.addEventListener("click",()=>toggleZoom());
    root.addEventListener("click",event=>{if(event.target===root)dismiss();});
    doc.addEventListener("keydown",event=>{
      if(!opened)return;
      if(event.key==="Escape"){event.preventDefault();dismiss();}
      else if(event.key==="ArrowLeft"){event.preventDefault();move(-1);}
      else if(event.key==="ArrowRight"){event.preventDefault();move(1);}
      else if(event.key==="Tab"){
        const controls=[close,zoom,previous,next].filter(node=>!node.hidden);
        const current=controls.indexOf(doc.activeElement);
        if(event.shiftKey&&(current<=0)){event.preventDefault();controls.at(-1).focus();}
        else if(!event.shiftKey&&(current===controls.length-1||current<0)){event.preventDefault();controls[0].focus();}
      }
    });
    win.addEventListener("resize",()=>{if(opened)draw();});
    return {open,dismiss,getState:()=>({...state,index,opened})};
  }
  return {wrapIndex,constrain,classify,mount};
});
