import {feats,change} from "./specialisations.js";
import {registerAttacks} from "./attacks.js";
import {place,customize} from "./art.js";
import {ID,item,inventory,report,plan,accepts,labels,label,tiers,pieces,hands,flags} from "./model.js";
import {acUpdate} from "./core.js";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const title=k=>k[0].toUpperCase()+k.slice(1);
const sets=()=>game.settings.get(ID,"sets");
const active=()=>{
 const t=(typeof canvas==="undefined"?game.canvas:canvas)?.tokens?.controlled?.[0];
 const c=game.user.character??game.user._source?.character;
 return t?.actor??t?.document?.actor??(typeof c==="string"?game.actors?.get(c):c);
};
const btn=(key,text)=>`<button type="button" data-do="${key}">${text}</button>`;
const opt=(keys,val)=>keys.map(k=>`<option value="${k}" ${k===val?"selected":""}>${title(k)}</option>`).join("");
const field=(k,text,v,type="text")=>`<label>${text}<input type="${type}" name="${k}" value="${esc(v)}"></label>`;
const tick=(k,text,on)=>`<label>${text}<input type="checkbox" name="${k}" ${on?"checked":""}></label>`;
const prompt=(title,html,ok="Save")=>foundry.applications.api.DialogV2.prompt({
 window:{title},position:{width:485},content:`<section class="eq-form">${html}</section>`,
 ok:{label:ok,callback:(_,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false
});
const icon=x=>`<img src="${esc(x.img)}" alt="" draggable="false">`;
const status=x=>x.pool==="none"?"":title(x.pool)+(x.attuned?" ◆":" ◇");
const wearKey=x=>"equipped" in x.i.system?"system.equipped":"flags."+ID+".worn";
// Keep the walking bonus separate from the actor's permanent walking speed.
async function syncWalk(a,v){
 const managed=Array.from(a.effects??[]).filter(e=>e.flags?.[ID]?.stalwartWalk);
 const keep=v.featWalk ? managed.shift() : null;
 if(managed.length)await a.deleteEmbeddedDocuments("ActiveEffect",managed.map(e=>e.id));
 if(!v.featWalk)return;
 if(keep){
   if(keep.disabled)await keep.update({disabled:false});
   return;
 }
 await a.createEmbeddedDocuments("ActiveEffect",[{
   name:"Stalwart Recovery · Walking speed",img:"icons/svg/wingfoot.svg",
   flags:{[ID]:{stalwartWalk:true}},
   system:{changes:[{key:"system.attributes.movement.walk",type:"add",value:String(v.featWalk),priority:20}]}
 }]);
}
async function sync(a){
 if(a.type!=="character")return;
 const v=report(a,inventory(a),sets());
 if(v.conflicts.length)throw Error("Resolve slot conflicts before syncing AC.");
 await a.update(acUpdate(a,v));
 await syncWalk(a,v);
}
async function edit(x){
 const v=await prompt(x.name,`<label>Slot<select name="kind">${opt(["full",...pieces,"hand",...Object.keys(labels).slice(5),"ring","misc"],x.kind)}</select></label>
 <label>Armour type<select name="category">${opt(["light","medium","heavy"],x.category||"light")}</select></label>
 ${field("base","Full suit AC before magic",x.base,"number")}${field("magic","Enhancement",x.magic,"number")}
 ${field("str","Strength requirement",x.str,"number")}
 <label>Attunement<select name="pool">${opt(["none","standard","legendary"],x.pool)}</select></label>
 ${tick("two","Uses both hands",x.two)}${tick("stealth","Stealth disadvantage",x.stealth)}
 ${field("note","Passive or drawback",x.note)}
 <small>Saving returns the item to inventory. Armour fields affect EA5E only.</small>`);
 if(!v)return false;
 for(const k of ["base","magic","str"])v[k]=Number(v[k]);
 if([...pieces,"full"].includes(v.kind)&&v.base<8)throw Error("Enter full suit AC of at least 8.");
 if(v.pool!==x.pool&&x.attuned)throw Error("Unlink before changing attunement type.");
 const data={...flags(x.i),...v,two:!!v.two,stealth:!!v.stealth,slot:null,worn:false};
 const patch={["flags."+ID]:data};
 if("equipped" in x.i.system)patch["system.equipped"]=false;
 await x.i.update(patch);return true;
}
async function split(a,x){
 if(!a.isOwner||x.kind!=="full")return;
 if(a.items.some(i=>flags(i).origin===x.id))throw Error("Pieces already exist.");
 if(x.equipped||x.attuned)throw Error("Unequip and unlink the suit first.");
 const f=await prompt("Create three pieces",`<p>Keep the original. Copies inherit artwork and EA5E properties. Native effects, activities and value are not duplicated.</p>
 ${field("base","Full suit AC",x.base,"number")}${field("magic","Magic bonus",x.magic,"number")}
 ${pieces.map(k=>field(k,label(k),x.name+" · "+label(k))+field(k+"Img","Image path",x.img)).join("")}`,"Create pieces");
 if(!f)return;
 if(+f.base<8||pieces.some(k=>!f[k]?.trim()))throw Error("Check names and armour value.");
 await a.createEmbeddedDocuments("Item",pieces.map(k=>({
   name:f[k],type:"equipment",img:f[k+"Img"]||x.img,
   system:{type:{value:"trinket"},equipped:false,quantity:1,attunement:x.pool==="standard"?"required":""},
   flags:{[ID]:{kind:k,category:x.category||"light",base:+f.base,magic:+f.magic,pool:x.pool,origin:x.id,
     str:k==="chest"?x.str:0,stealth:k==="legs"&&x.stealth,note:k==="chest"?x.note:""}}
 })));
}
async function configure(){
 if(!game.user.isGM)return;
 const v=sets();
 const form=await prompt("Cumulative set bonuses",Object.entries(v).map(([key,lines])=>lines.map((s,i)=>field(key+i,title(key)+" "+(i+1),s)).join("")).join(""));
 if(form)await game.settings.set(ID,"sets",Object.fromEntries(Object.keys(v).map(k=>[k,[0,1,2].map(i=>form[k+i]) ])));
}
export async function link(x,items){
 if(!x.attuned&&items.filter(y=>y.attuned&&y.pool===x.pool).length>=3)throw Error("All three slots are occupied.");
 if(x.pool==="legendary")return x.i.setFlag(ID,"linked",!x.attuned);
 if(typeof x.i.system.attunement==="number")return x.i.update({"system.attunement":x.attuned?1:2});
 if(!("attuned" in x.i.system))throw Error("This item does not support native attunement.");
 await x.i.update({"system.attuned":!x.attuned});
}
const figure=`<svg viewBox="0 0 200 410" aria-hidden="true">
 <g fill="none" stroke="#35536a"><circle cx="100" cy="165" r="94"/><circle cx="100" cy="165" r="84" stroke-dasharray="1 5"/><path d="M100 0V409M5 165H195"/></g>
 <g fill="#294259" stroke="#7094aa" stroke-width="1.2" stroke-linejoin="round">
 <path d="M80 30 Q80 7 100 7 Q120 7 120 30 L116 50 106 61H94L84 50Z"/>
 <path d="M86 57L84 68 56 78 48 98 69 139 75 173 67 200 100 220 133 200 125 173 131 139 152 98 144 78 116 68 114 57 100 70Z"/>
 ${["","translate(200 0) scale(-1 1)"].map(t=>`<path transform="${t}" d="M55 80Q36 80 36 108L30 144 21 163 16 206 9 219 12 237 21 241 29 220 27 208 47 164 53 143 65 120Z M67 202L60 241 65 287 61 316 71 369 56 393 56 399 84 398 87 371 88 321 91 289 100 222Z"/>`).join("")}
 <path fill="#203649" d="M62 91L100 104 138 91 127 134 100 154 73 134Z M73 170L127 170 132 186 68 186Z"/></g></svg>`;
function doll(slots){
 const slot=k=>{
   const x=slots[k],physical=[...pieces,...hands].includes(k);
   return `<button type="button" class="eq-slot ${physical?"physical":""}" data-slot="${k}" title="${esc(x?x.name+" "+status(x):label(k))}" aria-label="${label(k)} ${esc(x?.name)}">
    ${x?icon(x):'<i class="fa-regular fa-gem"></i>'}<small>${label(k)}</small>${x&&x.pool!=="none"?`<em>${x.attuned?"◆":"◇"}</em>`:""}</button>`;
 };
 const row=keys=>keys.map(slot).join("");
 const repeat=(k,n)=>Array.from({length:Math.max(n,...Object.keys(slots).filter(t=>t.startsWith(k)).map(t=>Number(t.slice(k.length))+1))},(_,i)=>k+(i+1));
 return `<div class="eq-body">${figure}
 <div>${row(["hood","face","cloak","wrist","left","feet"])}</div>
 <div class="eq-mid">${row(pieces)}</div>
 <div>${row(["band","neck","clothes","gloves","right","belt"])}</div></div>
 <div class="eq-rings">${row([...repeat("ring",4),...repeat("misc",2)])}</div>`;
}
function chosen(s){
 if(!s?.owned)return "";
 const {owned:f,rank,active,defence}=s;
 return `<details class="eq-chosen"><summary>${f.name}${rank===2?" II":""} · ${active?"Active":"Inactive"}</summary>
 <small>${f.gear} · ${f.freq}</small>
 ${f.key==="UUH"?"<p>Guard mode · "+(defence?"Unarmoured Defence":"Improved block")+"</p>":""}
 ${f.rules.map(p=>"<p>"+p+"</p>").join("")}</details>`;
}

function browser(root,a,v,app){
 const s=v.specialisation;
 const cards=[...feats].sort((l,r)=>score(r)-score(l));
 function score(f){return f===s.owned?2:f===s.match?1:0;}
 root.innerHTML=`<header>${btn("back","← Equipment")}<strong>Armour specialisations</strong><span>${esc(a.name)}</span></header>
 <div>One specialisation per character. Manage minor feat costs, level changes and limited uses manually. Changing gear suspends a mismatched feat.</div>
 <header><input type="search" placeholder="Find a feat or armour type…" aria-label="Filter specialisations">
 <span>${s.match?"Current fit · "+s.match.name:"Check armour training and slot conflicts"}</span>
 <b>${s.owned?s.owned.name+(s.rank===2?" II":"")+" · "+(s.active?"Active":"Inactive"):"No feat purchased"}</b></header>
 <div class="eq-catalogue">${cards.map(f=>{
   const owns=s.owned===f, fits=s.match===f;
   const buy=fits&&(!s.owned||(owns&&f.key==="HHH"&&s.rank===1));
   return `<article data-key="${f.key}" class="${owns||fits?"highlight":""}">
   <small>${f.gear}</small><h4>${f.name}${owns&&s.rank===2?" II":""}</h4>
   <b>${f.freq}</b>${f.rules.map(p=>"<p>"+p+"</p>").join("")}
   <div>${owns?btn("remove",s.rank===2?"Remove rank II":"Remove"):""}
   ${owns&&f.key==="UUH"?btn("mode","Guard mode · "+(s.defence?"Unarmoured Defence":"Improved block")+" ⇄"):""}
   ${buy?btn("buy",owns?"Buy rank II":"Buy · 1 minor feat"):!owns&&fits?"Remove current feat to buy":""}</div></article>`;
 }).join("")}</div><small hidden>No matching feats.</small>`;
 game.eaTheme?.paint(root,a);
 const search=root.querySelector("input");
 search.oninput=()=>{
   let count=0;
   for(const card of root.querySelectorAll("article")){
     card.hidden=!card.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
     if(!card.hidden)count++;
   }
   root.lastElementChild.hidden=!!count;
 };
 root.onclick=async e=>{
   const b=e.target.closest("button");
   if(!b||app.busy)return;
   const op=b.dataset.do;
   if(op==="back"){app.browsing=false;return app.render();}
   app.busy=true;
   try{
     const live=report(a,inventory(a),sets());
     const next=change(a,live.specialisation,op,b.closest("article").dataset.key);
     const patch={["flags."+ID+".specialisation"]:next};
     if(!next){delete patch["flags."+ID+".specialisation"];patch["flags."+ID+".-=specialisation"]=null;}
     if(!live.conflicts.length && (live.featAC || live.specialisation.owned?.key==="UUH" || next?.key==="UUH" || live.specialisation.match?.ac)){
       const preview={type:a.type,system:a.system,items:a.items,flags:{[ID]:{specialisation:next}}};
       Object.assign(patch,acUpdate(a,report(preview,inventory(a),sets())));
     }
     await a.update(patch);
     await syncWalk(a,report(a,inventory(a),sets()));
   }catch(err){ui.notifications.error(err.message);}
   finally{app.busy=false;app.render();}
 };
 return root;
}

function summary(r,npc){
 return `<div class="eq-score"><strong>${r.total}</strong><div>${npc?"Statblock AC":`Flat armour class<small>8 base · ${r.points} armour · ${r.block} shield<br>${r.skills.length} skills · ${r.extra} class${r.featAC?" · "+r.featAC+" feat":""}</small>`}</div></div>
 <small>${r.skills.map(esc).join(" · ")}</small>
 <h4>Attunement</h4><div>Standard ◆ ${r.usage[0]}/3　<span>Legendary ◆ ${r.usage[1]}/3</span></div>
 <h4>Set bonuses</h4>${npc?"":btn("browse","Browse armour feats")}<br>${Object.entries(r.counts).filter(([,n])=>n).map(([k,n])=>`<b>${title(k)} ${n}/3</b>`).join(" · ")}
 ${r.effects.map(t=>`<p>+ ${esc(t)}</p>`).join("")}
 ${chosen(r.specialisation)}
 <h4>Local AC</h4>${Object.entries(r.local).map(([k,n])=>title(k)+" "+n).join(" · ")}
 ${r.warnings.map(w=>`<p class="warn">${esc(w)}</p>`).join("")}`;
}

class Wardrobe extends foundry.applications.api.ApplicationV2{
 static DEFAULT_OPTIONS={classes:["eq-window"],window:{title:"Equipment Manager",icon:"fa-solid fa-shirt",resizable:true},position:{width:1060,height:758}};
 constructor(a){super();this.subject=a;this.query="";this.focusId=null;}
 _replaceHTML(result,content){content.replaceChildren(result);}
 async _renderHTML(){
  const a=this.subject,items=inventory(a),v=report(a,items,sets());
  if(a.type==="npc")Object.assign(v.local,a.getFlag(ID,"local"));
  const root=document.createElement("section");
  root.className="eq-app";
  if(this.browsing&&a.type==="character")return browser(root,a,v,this);
  const find=id=>items.find(x=>x.id===id);
  const q=k=>root.querySelector(k);
  root.innerHTML=`<header><strong>${esc(a.name)}</strong><span>Equipment</span>${game.user.isGM?btn("sets","Edit sets"):""}${btn("art","Artwork")}${btn("theme","Appearance")}${btn("refresh","Refresh")}${a.type==="character"?btn("sync","Apply AC & sync"):""}</header>
   <div class="eq-grid"><section><h4>Inventory · ${items.length}</h4><input type="search" placeholder="Find equipment…" aria-label="Find equipment" value="${esc(this.query)}">
   <div class="eq-list"></div></section>
   <section class="eq-centre"><div class="eq-key"><b>◆ Physical</b><span>◆ Accessories</span></div>${doll(v.slots)}</section>
   <section class="eq-info"><div class="eq-preview"></div><div class="eq-detail"></div>${summary(v,a.type==="npc")}<div class="eq-actions">${btn("called","Called shot")}${game.user.isGM?btn("checks","Configure"):""}</div></section></div>
   <footer>Drag an item or select it and click a highlighted slot. Right-click to inspect. ◆ Linked　◇ Unlinked</footer>`;
  place(root,a.flags?.[ID]?.portrait);game.eaTheme?.paint(root,a);
  const slots=Array.from(root.querySelectorAll("[data-slot]"));
  const list=q(".eq-list"),detail=q(".eq-detail"),preview=q(".eq-preview");
  const renderList=()=>{
    list.innerHTML=items.filter(x=>(x.name+" "+x.kind+" "+x.category).toLowerCase().includes(this.query.toLowerCase())).map(x=>
      `<button type="button" draggable="true" data-item="${x.id}" aria-pressed="${x.id===this.focusId}">${icon(x)}<div>${esc(x.name)}
      <small>${x.equipped?"Worn · ":""}${esc(x.category)} ${esc(label(x.kind))} ${status(x)}</small></div></button>`).join("")||"<small>No matching gear</small>";
  };
  const compare=(x,k)=>{
    if(!x||!accepts(x,k)){preview.innerHTML="";return;}
    const after=plan(items,x,k),r=report(a,after,sets());
    const changes=[...r.effects.filter(t=>!v.effects.includes(t)).map(t=>"+ "+t),...v.effects.filter(t=>!r.effects.includes(t)).map(t=>"− "+t)];
    if(v.specialisation?.active!==r.specialisation?.active)changes.push((r.specialisation.active?"+ ":"− ")+v.specialisation.owned.name);
    preview.innerHTML=`<strong>${esc(x.name)} · AC ${v.total} → ${r.total}</strong>${items.filter((y,i)=>y.equipped&&!after[i].equipped).map(y=>"Replaces "+esc(y.name)).concat(changes.map(esc),r.warnings.filter(w=>!v.warnings.includes(w)).map(esc)).join("<br>")}`;
  };
  const focus=x=>{
    this.focusId=x?.id;
    slots.forEach(b=>b.classList.toggle("valid",!!x&&accepts(x,b.dataset.slot)));
    preview.innerHTML="";
    for(const b of list.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.item===x?.id));
    detail.innerHTML=x?`<strong>${esc(x.name)}</strong><small>${esc(x.category)} ${esc(label(x.kind))} · ${status(x)||"No attunement"} ${x.two?"· Two hands":""}</small>
    ${x.category?`<small>Suit AC ${x.base} + ${x.magic} · STR ${x.str||"—"} ${x.stealth?"· Stealth disadvantage":""}</small>`:""}
    <div>${btn("view","Inspect")}${btn("edit","Slot & traits")}${x.equipped?btn("off","Unequip"):""}${x.pool!=="none"?btn("link",x.attuned?"Unlink":"Attune"):""}${a.isOwner&&x.kind==="full"?btn("split","Split suit"):""}</div>`:"";
    if(x&&!x.equipped){
      const dest=slots.find(b=>accepts(x,b.dataset.slot)&&!v.slots[b.dataset.slot])??slots.find(b=>accepts(x,b.dataset.slot));
      if(dest)compare(x,dest.dataset.slot);
    }
  };
  const run=async fn=>{
    if(this.busy)return;
    this.busy=true;
    try{if(!a.isOwner)throw Error("Actor ownership required.");await fn();}
    catch(e){console.error(ID,e);ui.notifications.error(e.message);}
    finally{this.busy=false;this.render();}
  };
  const equip=(x,k)=>run(async()=>{
    const live=inventory(a),current=live.find(y=>y.id===x.id);
    if(!current)throw Error("Item changed. Select it again.");
    if(current.kind==="full"&&k&&live.some(y=>flags(y.i).origin===x.id))throw Error("Original kept as a backup. Equip its pieces instead.");
    const next=plan(live,current,k);
    const updates=next.flatMap((y,i)=>y.equipped!==live[i].equipped||y.slot!==live[i].slot?
      [{_id:y.id,[wearKey(y)]:y.equipped,["flags."+ID+".slot"]:y.slot??null}]:[]);
    if(updates.length)await a.updateEmbeddedDocuments("Item",updates);
    this.focusId=null;
    await sync(a);
  });
  renderList();focus(find(this.focusId));
  q("input").oninput=e=>{this.query=e.target.value;renderList();};
  root.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    const {item:id,slot,do:action}=b.dataset;
    const x=find(this.focusId);
    if(id)return focus(id===this.focusId?null:find(id));
    if(slot){
      if(x&&accepts(x,slot)&&v.slots[slot]!==x)return equip(x,slot);
      return focus(v.slots[slot]);
    }
    if(action==="browse"){this.browsing=true;return this.render();}
    if(action==="theme")return game.eaTheme.open(a);
    if(action==="art")return run(()=>customize(a,root));
    if(action==="view")return x.i.sheet.render(true);
    if(action==="refresh")return this.render();
    if(action==="off")return equip(x,null);
    return run(async()=>{
      if(action==="called")await called(a);
      if(action==="checks")await checks(a);
      if(action==="sets")await configure();
      if(action==="split")await split(a,x);
      if(action==="edit"&&await edit(x)&&x.equipped)await sync(a);
      if(action==="link"){const live=inventory(a);await link(live.find(i=>i.id===x.id),live);if(x.equipped)await sync(a);}
      if(action==="sync"){await sync(a);ui.notifications.info("EA5E armour and abilities synced.");}
    });
  };
  root.oncontextmenu=e=>{
    const b=e.target.closest("button");if(!b)return;
    const x=find(b.dataset.item)??v.slots[b.dataset.slot];
    if(x){e.preventDefault();x.i.sheet.render(true);}
  };
  list.ondragstart=e=>{
    const x=find(e.target.closest("button")?.dataset.item);if(!x)return;
    focus(x);e.dataTransfer.setData("text/plain",JSON.stringify({type:"Item",uuid:x.i.uuid}));
  };
  for(const b of slots){
    const k=b.dataset.slot;
    b.onmouseenter=()=>compare(find(this.focusId),k);
    b.onmouseleave=()=>preview.innerHTML="";
    b.ondragover=e=>{e.preventDefault();e.stopPropagation();};
    b.ondragenter=()=>compare(find(this.focusId),k);
    b.ondrop=e=>{
      e.preventDefault();e.stopPropagation();
      try{
        const d=JSON.parse(e.dataTransfer.getData("text/plain"));
        const x=items.find(y=>y.i.uuid===d.uuid&&d.uuid);
        if(!x)throw Error("Drop an item owned by this character.");
        if(!accepts(x,k))throw Error("Use Slot & traits to change the item’s slot.");
        equip(x,k);
      }catch(err){ui.notifications.warn(err.message);}
    };
  }
  return root;
 }
}
function open(a=active()){
 if(!a?.isOwner)return ui.notifications.warn("Select a character you own.");
 return new Wardrobe(a).render({force:true});
}
Hooks.once("init",()=>{
 game.settings.register(ID,"sets",{scope:"world",config:false,type:Object,default:tiers});
 game.settings.register(ID,"checks",{scope:"world",config:false,type:Object,default:{
  head:{penalty:5,effect:"disadvantage on the resulting concentration check"},
  chest:{penalty:2,effect:"a DM-approved complication"},
  arms:{penalty:4,effect:"loss of a readied action"},
  legs:{penalty:4,effect:"reduced movement until next turn"}
 }});
 registerAttacks();
 game.eaEquipment={open,report:(a=active())=>report(a,inventory(a),sets())};
});
Hooks.on("getSceneControlButtons",controls=>{
 const tools=controls.tokens?.tools;if(!tools)return;
 const tool={name:ID,title:"Equipment Manager",icon:"fa-solid fa-shirt",button:true,onClick:()=>open()};
 if(Array.isArray(tools))tools.push(tool);else tools[ID]=tool;
});

// The GM supplies situational modifiers. This never rolls a second attack or consumes resources.
async function called(a){
 const targets=Array.from(game.user.targets??[]);
 if(targets.length!==1||!targets[0].actor)throw Error("Target exactly one token first.");
 const t=targets[0].actor;
 const config=game.settings.get(ID,"checks");
 const loc=await prompt("Called shot · "+t.name,`<p>Use an attack roll, including spell attacks. Area saves don’t qualify.</p>
 <label>Location<select name="key">${opt(Object.keys(config),"chest")}</select></label>
 ${field("roll","Attack total before penalty","","number")}
 <label>Natural roll<select name="natural">${opt(["normal","critical","miss"],"normal")}</select></label>`,"Compare");
 if(!loc||loc.roll==="")return;
 const entry=config[loc.key];
 const adjusted=Number(loc.roll)-entry.penalty;
 const msg=`<b>${esc(a.name)} · ${esc(title(loc.key))}</b> against ${esc(t.name)}<br>${Number(loc.roll)} − ${entry.penalty} = <b>${adjusted}</b> · ${esc(loc.natural)}
 <br>On a hit, resolve a save before applying ${esc(entry.effect)}.`;
 const speaker=ChatMessage.getSpeaker({actor:a});
 await ChatMessage.create({speaker,content:msg});
 const gms=game.users.filter(u=>u.isGM).map(u=>u.id);
 if(!gms.length)return;
 const npc=t.type==="npc",v=report(t,inventory(t),sets());
 const ac=npc?Number(t.getFlag(ID,"local")?.[loc.key]??v.total):v.local[loc.key]+(Number(t.system.attributes.ac.value??v.total)-Number(t.system.attributes.ac.flat??v.total));
 const hit=loc.natural==="critical"||loc.natural!=="miss"&&adjusted>=ac;
 await ChatMessage.create({speaker,whisper:gms,content:`${msg}<hr>GM estimate · AC ${ac} · ${hit?"Hit — resolve save":"Miss"}. Check conditional effects.`});
}
async function checks(a){
 if(!game.user.isGM)return;
 const cfg=structuredClone(game.settings.get(ID,"checks"));
 const npc=a.type==="npc";
 const form=await prompt("Called shot settings",Object.entries(cfg).map(([k,v])=>
 field(k,title(k)+" penalty",v.penalty,"number")+field(k+"Effect","On failed save",v.effect)+
 (npc?field(k+"AC","This NPC’s "+k+" AC",a.getFlag(ID,"local")?.[k]??a.system.attributes.ac.value,"number"):"")).join(""));
 if(!form)return;
 const local={};
 for(const k of Object.keys(cfg)){
   cfg[k]={penalty:Math.abs(Number(form[k])),effect:form[k+"Effect"]};
   if(npc)local[k]=Number(form[k+"AC"]);
 }
 await game.settings.set(ID,"checks",cfg);
 if(npc)await a.setFlag(ID,"local",local);
}

