import {statusFor} from "./specialisations.js";
import {armor} from "./core.js";
export const ID="ea5e-equipment";
export const tiers={
 light:["+2 Acrobatics","+5 ft walking speed","Ignore nonmagical difficult terrain"],
 medium:["Stand from prone for 5 ft","Reduce opportunity damage by proficiency","+1 Dexterity and Constitution saves"],
 heavy:["Reduce forced movement by 5 ft","Advantage against forced movement and prone","+2 Constitution saves"],
 unarmoured:["Climb and swim at normal cost","+2 AC against opportunity attacks","+2 Dexterity saves"]
};
export const pieces=["head","chest","legs"], hands=["left","right"];
export const labels={head:"Helmet",chest:"Chest",legs:"Greaves",left:"Left hand",right:"Right hand",hood:"Hood",band:"Circlet",face:"Face",neck:"Neck",cloak:"Cloak",clothes:"Clothing",wrist:"Wrists",gloves:"Gloves",belt:"Belt",feet:"Boots"};
export const label=k=>labels[k]??k.replace("ring","Ring ").replace("misc","Extra ");
export const fit=k=>k.replace(/\d+$/,"");
export const flags=i=>i.flags?.[ID]??{};
const acTable=[["studded",10],["leather",9],["padded",9],["half plate",13],["halfplate",13],["breastplate",12],["chain shirt",11],["scale",12],["hide",10],["ring mail",12],["chain",14],["splint",15],["plate",16]];
const patterns=[["band",/circlet|headband|diadem|crown/],["hood",/hood|hat\b|cap\b|helm/],["gloves",/glove|gauntlet/],["wrist",/bracer|bracelet|wrist/],["cloak",/cloak|mantle|cape/],["feet",/boot|shoe|slipper|sandal/],["belt",/belt|sash/],["face",/goggle|lens|mask|spectacle/],["neck",/necklace|amulet|pendant|periapt/],["ring",/\bring\b/],["clothes",/robe|cloth|vest|tunic/]];
export function item(i){
 const s=i.system,f=flags(i),type=s.type?.value,name=i.name.toLowerCase();
 const category=f.category??(["light","medium","heavy"].includes(type)?type:"");
 const kind=f.kind|| (category?"full":type==="shield"||i.type==="weapon"?"hand":type==="ring"?"ring":patterns.find(([,r])=>r.test(name))?.[0]??"misc");
 const magic=Number(f.magic??s.magicalBonus??name.match(/\+(\d+)/)?.[1]??0);
 const base=Number(f.base??acTable.find(([word])=>name.includes(word))?.[1]??s.armor?.value??8);
 const pool=f.pool??(s.attunement==="required"||s.attunement===1||s.attunement===2||s.attuned?"standard":"none");
 const attuned=pool==="legendary"?!!f.linked:pool==="standard"&&(s.attuned===true||s.attunement===2);
 const prop=s.properties;
 return {id:i.id,i,name:i.name,img:i.img||"icons/svg/item-bag.svg",kind,category:pieces.includes(kind)||kind==="full"?category:"",base,magic,pool,attuned,
 equipped:!!(s.equipped??f.worn),slot:f.slot,two:f.two??!!(prop?.has?.("two")||prop?.includes?.("two")||prop?.two),
 shield:type==="shield",str:Number(f.str??s.strength??0),note:f.note??"",stealth:f.stealth??!!s.stealth};
}
export function inventory(a){
 return a.items.filter(i=>["equipment","weapon","tool","loot","consumable"].includes(i.type)||flags(i).kind).map(item).sort((x,y)=>x.name.localeCompare(y.name));
}
export function accepts(x,k){
 return x.kind==="full"?pieces.includes(k):x.kind==="hand"?hands.includes(k):fit(k)===x.kind;
}
export function occupied(x,k){
 return x.kind==="full"?pieces:x.kind==="hand"&&x.two?hands:[k];
}
export function layout(items){
 const slots={},conflicts=[];
 for(const x of items.filter(i=>i.equipped).sort((a,b)=>Number(!!b.slot)-Number(!!a.slot))){
   let k=x.slot;
   if(!k||!accepts(x,k)){
     if(["misc","ring"].includes(x.kind)){
       let n=1;while(slots[x.kind+n])n++;
       k=x.kind+n;
     }else k=x.kind==="full"?"chest":x.kind==="hand"?(slots.left?"right":"left"):x.kind;
   }
   const keys=occupied(x,k);
   if(keys.some(key=>slots[key])) conflicts.push(x);
   else for(const key of keys)slots[key]=x;
 }
 return {slots,conflicts};
}
export function plan(items,x,k){
 if(k&&!accepts(x,k))throw Error("Choose a highlighted slot.");
 const {slots}=layout(items);
 const remove=new Set(k?occupied(x,k).map(key=>slots[key]?.id).filter(Boolean):[]);
 return items.map(y=>y.id===x.id?{...y,equipped:!!k,slot:k}:remove.has(y.id)?{...y,equipped:false}:y);
}
export function report(a,items,sets=tiers,legacy=false){
 const {slots,conflicts}=layout(items);
 const counts={light:0,medium:0,heavy:0,unarmoured:0},warnings=conflicts.map(x=>x.name+" · slot conflict"),local={},parts={};
 const trained=new Set(a.system.traits?.armorProf?.value??[]);
 const shields=hands.map(k=>slots[k]).filter(x=>x?.shield);
 if(shields.length>1) warnings.push("Only the highest shield counts.");
 const block=Math.max(0,...shields.map(x=>Number(x.i.system.armor?.value??2)+(x.pool==="none"||x.attuned?x.magic:0)));
 const extra=armor({system:a.system,items:a.items.filter(i=>["class","subclass"].includes(i.type)).concat(shields.map(x=>x.i))},legacy);
 let points=0;
 for(const k of pieces){
   const x=slots[k];
   if(!x){counts.unarmoured++;parts[k]=0;continue;}
   const cat=x.category||"light";
   const ok=trained.has(({light:"lgt",medium:"med",heavy:"hvy"})[cat])||trained.has(cat);
   if(ok)counts[cat]++;else warnings.push(label(k)+" · untrained, half physical AC");
   const value=Math.max(0,x.base-8)*(ok?1:.5)+(x.pool==="none"||x.attuned?x.magic:0);
   parts[k]=value*(k==="chest"?.5:.25);
   points+=parts[k];
 }
 const specialisation=statusFor(a,counts,conflicts);
 const guard=a.type==="character" && specialisation.active && specialisation.defence &&
   ["Monk","Barbarian"].includes(extra.tag);
 if(pieces.some(k=>slots[k]) && !guard){extra.extra=0;extra.tag="None";}
 if(guard)extra.tag+=" · Iron Guard";
 const base=8+block+extra.skills.length+extra.extra;
 if(a.type==="npc"){
   const flat=Number(a.system.attributes?.ac?.value??a.system.attributes?.ac?.flat??base);
   return {...extra,block:0,points:0,counts,local:Object.fromEntries([...pieces,"arms"].map(k=>[k,flat])),parts,slots,conflicts,effects:[],warnings:[...warnings,"NPC · using statblock AC"],usage:["–","–"],total:flat};
 }
 for(const k of pieces)local[k]=base+Math.floor(parts[k]*(k==="chest"?2:4));
 local.arms=local.chest;
 const effects=[];
 const feat=specialisation.active ? specialisation.owned : null;
 const featAC=feat?.ac??0;
 const featWalk=feat?.walk??0;
 if(featAC)effects.push(feat.name+" · +"+featAC+" general AC");
 if(featWalk)effects.push(feat.name+" · +"+featWalk+" ft walking speed");
 for(const [cat,n] of Object.entries(counts)){
   if(cat==="unarmoured"&&shields.length){if(n)warnings.push("Shield suppresses unarmoured perks.");continue;}
   effects.push(...sets[cat].slice(0,n));
 }
 for(const x of new Set(Object.values(slots))){
   if(x.str>Number(a.system.abilities.str?.value??0))warnings.push(x.name+" · requires STR "+x.str);
   if(x.stealth)warnings.push(x.name+" · Stealth disadvantage");
   if(x.note)effects.push(x.note);
   if(x.pool!=="none"&&!x.attuned)warnings.push(x.name+" · unattuned");
 }
 const usage=["standard","legendary"].map(pool=>items.filter(x=>x.pool===pool&&x.attuned).length);
 if(usage.some(n=>n>3))warnings.push("Attunement capacity exceeded.");
 return {...extra,specialisation,featAC,featWalk,block,points,counts,local,parts,slots,conflicts,effects,warnings,usage,total:base+Math.floor(points)+featAC};
}

