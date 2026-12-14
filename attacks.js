import {ID,inventory,report} from "./model.js";
const selections=new WeakMap(), processes=new WeakSet();
const enabled=()=>game.settings.get(ID,"inline");
const visible=()=>game.user.isGM||game.settings.get(ID,"reveal");
function target(){
 const targets=Array.from(game.user.targets??[]);
 return targets.length===1?targets[0]:null;
}
function local(a,key){
 if(a.type==="npc")return Number(a.getFlag(ID,"local")?.[key]??a.system.attributes.ac.value);
 const r=report(a,inventory(a),game.settings.get(ID,"sets"));
 const ac=a.system.attributes.ac;
 return r.local[key]+(ac.calc==="flat"?Number(ac.value??ac.flat)-Number(ac.flat):0);
}
export function adjust(cfg,choice){
 if(!Array.isArray(cfg.parts))return false;
 if(!choice&&!cfg.options?.eaCalled)return true;
 cfg.options??={};
 const old=cfg.options.eaCalled;
 if(old&&cfg.parts[old.index]===old.term)cfg.parts.splice(old.index,1);
 delete cfg.options.eaCalled;
 if(!choice)return true;
 const term=String(-Math.abs(Number(choice.penalty)));
 cfg.options.eaCalled={...choice,index:cfg.parts.length,term};
 cfg.parts.push(term);
 return true;
}
function inject(app,html){
 const el=app.element?.querySelector?app.element:html;
 if(!el?.querySelector||!enabled())return;
 const isAttack=app?.options?.eaAttack===true||el.classList?.contains("ea-attack")||app.options?.classes?.includes?.("ea-attack")||
   processes.has(app.config)||processes.has(app.process)||/AttackRoll/.test(app.constructor.name)||
   app.options?.rollType==="attack"||app.config?.rolls?.[0]?.options?.type==="attack"||app.rolls?.[0]?.options?.type==="attack"||app.rolls?.[0]?.constructor?.name==="AttackRoll";
 if(!isAttack||el.querySelector(".ea-called"))return;
 const t=target();
 if(!t?.actor||!t.document?.uuid||app.rolls?.length>1)return;
 const host=el.querySelector(".dialog-content")??el.querySelector(".window-content")??el.querySelector("form")??el;
 const div=document.createElement("div");
 div.className="ea-called";
 div.innerHTML='<label>Called shot <select name="eaLocation"><option value="">Standard attack</option></select></label><small></small>';
 const select=div.querySelector("select"),note=div.querySelector("small");
 const cfg=game.settings.get(ID,"checks");
 for(const [key,c] of Object.entries(cfg)){
   const o=document.createElement("option");
   o.value=key;o.textContent=key.toUpperCase()+" (−"+c.penalty+")";
   select.append(o);
 }
 const uuid=t.document.uuid;
 const previous=selections.get(app);
 if(previous?.uuid===uuid)select.value=previous.key;
 const update=()=>{
   const key=select.value,entry=cfg[key];
   if(!key||!entry){selections.delete(app);note.textContent="";return;}
   selections.set(app,{key,uuid,penalty:entry.penalty,effect:entry.effect});
   note.textContent=(visible()?"AC "+local(t.actor,key)+" · ":"")+"On failed save: "+entry.effect;
 };
 select.addEventListener("input",update);
 select.addEventListener("change",update);
 update();
 host.prepend(div);
 app.setPosition?.({height:"auto"});
}
function card(message,html){
 if(message.isContentVisible===false||html.querySelector(".ea-called-result"))return;
 const roll=message.rolls?.find(r=>r.options?.eaCalled);
 const c=roll?.options?.eaCalled;
 if(!c)return;
 const box=document.createElement("div");box.className="ea-result ea-called-result";
 let result="";
 if(visible()){
   const lookup=globalThis.foundry?.utils?.fromUuidSync??globalThis.fromUuidSync;
   const a=lookup?.(c.uuid)?.actor;
   if(a){
     const ac=local(a,c.key);
     const hit=!roll.isFumble&&(roll.isCritical||roll.total>=ac);
     result=" · Local AC "+ac+" · "+(hit?"Hit — save required":"Miss");
   }
 }
 box.textContent="Called shot · "+c.key+" (−"+c.penalty+")"+result+" · On failed save: "+c.effect;
 (html.querySelector(".message-content")??html).append(box);
}
export function registerAttacks(){
 for(const [key,name,def] of [["inline","Called shots in attack dialogs",true],["reveal","Show local AC and results to players",false]])
   game.settings.register(ID,key,{name,scope:"world",config:true,type:Boolean,default:def});
 const pre=(process,dialog)=>{
   if(!enabled()||!target()||!dialog||dialog.configure===false)return;
   if(process&&typeof process==="object")processes.add(process);
   if(!Object.isExtensible(dialog))return;
   for(const opts of [dialog,dialog.options]){
     if(!opts||!Object.isExtensible(opts))continue;
     opts.eaAttack=true;
     if(!opts.classes||Array.isArray(opts.classes))opts.classes=[...new Set([...(opts.classes??[]),"ea-attack"])];
   }
 };
 for(const k of ["dnd5e.preRollAttack","dnd5e.preRollAttackV2"])Hooks.on(k,pre);
 for(const k of ["renderRollConfigurationDialog","renderAttackRollConfigurationDialog","renderAttackRollDialog"])Hooks.on(k,inject);
 Hooks.on("renderApplicationV2",(app,html)=>{
   if(/Roll.*Dialog/.test(app.constructor.name)||app.element?.classList?.contains("ea-attack"))inject(app,html);
 });
 Hooks.on("dnd5e.buildRollConfig",(app,cfg,form,index)=>{
   const choice=selections.get(app);
   if(index>0||(!choice&&!cfg?.options?.eaCalled))return;
   adjust(cfg,choice);
 });
 Hooks.on("dnd5e.postBuildRollConfiguration",(process,cfg,index,options)=>{
   const app=options?.app,choice=selections.get(app);
   if(!app||(!choice&&!cfg?.options?.eaCalled))return;
   if(index>0)return;
   if(choice&&target()?.document?.uuid!==choice.uuid){
     ui.notifications.warn("Target changed. Reopen the attack dialog.");
     process.eaInvalid=true;return;
   }
   if(!adjust(cfg,choice))ui.notifications.warn("Use the manual called shot assistant for this roll.");
 });
 Hooks.on("dnd5e.postRollConfiguration",(rolls,process)=>{
   if(process?.eaInvalid)return false;
   const choice=rolls?.[0]?.options?.eaCalled;
   if(choice&&target()?.document?.uuid!==choice.uuid)return false;
 });
 Hooks.on("renderChatMessageHTML",card);
}
