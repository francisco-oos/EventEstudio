'use strict';
// Shared selection-based search, independent of EventStudio views.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EventStudioSearch=api;})(typeof globalThis==='object'?globalThis:this,function searchFactory(){
  function normalize(value){
    return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es-MX").trim().replace(/\s+/g," ");
  }
  function names(value){
    return String(value??"").split(/\r?\n|,|;|\s+y\s+/i).map(x=>x.trim().slice(0,120)).filter(Boolean);
  }
  function buildIndex(guests){
    return guests.map(guest=>{
      const members=names(guest.attendee_names);
      const fields=[guest.family_name,...members,guest.phone,guest.table_name,guest.status,
        {pending:"Pendiente",confirmed:"Confirmada confirmado",declined:"No asistirá"}[guest.status]].map(normalize).filter(Boolean);
      const digits=String(guest.phone??"").replace(/\D/g,"");if(digits)fields.push(digits);
      return {guest,members,fields,haystack:fields.join(" ")};
    });
  }
  function rank(record,query){
    if(!query)return 1;
    const terms=query.split(" ");
    if(!terms.every(term=>record.haystack.includes(term)))return 0;
    if(record.fields.includes(query))return 4;
    if(record.fields.some(field=>field.startsWith(query)))return 3;
    if(record.fields.some(field=>field.includes(query)))return 2;
    return 1;
  }
  function filter(index,{query="",id=null,status=""}={}){
    const q=normalize(query);
    return index.filter(row=>(!status||row.guest.status===status)
      &&(id!==null?String(row.guest.id)===String(id):rank(row,q)>0)).map(row=>row.guest);
  }
  function suggest(index,value,status="",limit=8){
    const q=normalize(value);
    if(!q)return [];
    return index.map((row,order)=>({row,order,score:(!status||row.guest.status===status)?rank(row,q):0}))
      .filter(item=>item.score>0).sort((a,b)=>b.score-a.score||a.order-b.order)
      .slice(0,limit).map(({row})=>{
        const g=row.guest;
        const member=row.members.find(name=>normalize(name).includes(q));
        return {id:String(g.id),label:String(g.family_name??""),detail:[member,g.table_name,g.phone?("••"+String(g.phone).replace(/\D/g,"").slice(-4)):null].filter(Boolean).join(" · ")};
      });
  }
  // Generic selection-based search surface. Adapters supply data and applied-filter behavior.
  function mount({input,list,applyButton,clearButton,live,activeLabel,getSuggestions,onApply}){
    let applied={query:"",id:null}, choices=[],active=-1,open=false;
    const doc=input.ownerDocument;
    function close(){
      choices=[];active=-1;open=false;list.hidden=true;list.replaceChildren();
      input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");
    }
    function focusOption(i){
      if(!choices.length)return;
      active=Math.max(0,Math.min(choices.length-1,i));
      Array.from(list.children).forEach((node,n)=>node.setAttribute("aria-selected",String(n===active)));
      const option=list.children[active];
      input.setAttribute("aria-activedescendant",option.id);option.scrollIntoView({block:"nearest"});
    }
    function refresh(){
      const q=input.value.trim();
      choices=q?getSuggestions(q):[];active=-1;list.replaceChildren();
      for(const [i,item] of choices.entries()){
        const option=doc.createElement("div");option.id=list.id+"-"+i;option.setAttribute("role","option");option.setAttribute("aria-selected","false");
        option.className="es-search-option";const title=doc.createElement("strong");title.textContent=item.label;option.append(title);
        if(item.detail){const detail=doc.createElement("small");detail.textContent=item.detail;option.append(detail);}
        option.addEventListener("pointerdown",event=>event.preventDefault());
        option.addEventListener("click",()=>commit(item));list.append(option);
      }
      open=choices.length>0;list.hidden=!open;input.setAttribute("aria-expanded",String(open));input.removeAttribute("aria-activedescendant");
      live.textContent=q?(choices.length?choices.length+" sugerencias disponibles. Selecciona o pulsa Enter para buscar.":"Sin sugerencias. Pulsa Enter para buscar."): "";
    }
    function commit(item=null){
      applied=item?{query:"",id:item.id}:{query:input.value.trim(),id:null};
      if(item)input.value=item.label;
      activeLabel.textContent=applied.id!==null||applied.query?"Filtro aplicado: "+input.value:"Sin filtro de búsqueda";
      close();live.textContent="Filtro actualizado.";onApply({...applied});
    }
    function clear(notify=true){
      applied={query:"",id:null};input.value="";activeLabel.textContent="Sin filtro de búsqueda";close();live.textContent="";
      if(notify)onApply({...applied});
    }
    input.addEventListener("input",refresh);
    input.addEventListener("focus",()=>{if(input.value.trim()&&(applied.id===null||!activeLabel.textContent.endsWith(input.value)))refresh();});
    input.addEventListener("keydown",event=>{
      if(event.isComposing)return;
      if(event.key==="ArrowDown"||event.key==="ArrowUp"){
        if(!open)refresh();if(!choices.length)return;event.preventDefault();
        focusOption(event.key==="ArrowDown"?active+1:(active<0?choices.length-1:active-1));
      }else if(event.key==="Enter"){event.preventDefault();commit(active>=0&&open?choices[active]:null);}
      else if(event.key==="Escape"){close();live.textContent="";}
    });
    input.addEventListener("blur",()=>{close();live.textContent="";});
    applyButton.addEventListener("click",()=>commit());
    clearButton.addEventListener("click",()=>{clear();input.focus();});
    return {clear,refreshIfOpen:()=>{if(open)refresh();},getApplied:()=>({...applied})};
  }
  return {normalize,names,buildIndex,filter,suggest,mount};
});
