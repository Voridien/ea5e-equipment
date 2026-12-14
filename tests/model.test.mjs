import {test} from "node:test";
import assert from "node:assert/strict";
import {ID,item,inventory,plan,report,layout,tiers,pieces} from "../model.js";
const a={type:"character",items:[],system:{traits:{armorProf:{value:new Set(["lgt","med","hvy"])}},attributes:{ac:{}},abilities:{str:{value:15}},skills:{}}};
function make(kind,id=kind,more={}){
 return item({id,name:id,type:"equipment",img:"icons/"+id+".webp",system:{equipped:true,type:{value:"heavy"},armor:{value:18}},flags:{[ID]:{kind,base:16,magic:2,...more}}});
}
const suit=pieces.map(k=>make(k));
test("three +2 pieces give +2 combined",()=>{
 const v=report(a,suit);
 assert.equal(v.total,18);
 assert.deepEqual(v.parts,{head:2.5,chest:5,legs:2.5});
 assert.equal(v.effects.length,3);
 assert.equal(v.local.arms,18);
});
test("mixed sets floor once",()=>{
 const r=report(a,[make("head","1",{magic:0}),make("chest","2",{category:"medium",base:12,magic:0}),make("legs","3",{category:"light",base:10,magic:0})]);
 assert.equal(r.points,4.5);assert.equal(r.total,12);assert.equal(r.effects.length,3);
});
test("half physical contribution and no tier when untrained",()=>{
 const r=report({...a,system:{...a.system,traits:{}}},suit);
 assert.equal(r.total,14);assert.equal(r.effects.length,0);assert.equal(r.counts.unarmoured,0);
});
test("empty slots and shield",()=>{
 const shield=item({id:"s",name:"Shield",type:"equipment",system:{type:{value:"shield"},armor:{value:2},equipped:true}});
 assert.equal(report(a,[]).effects.length,3);
 const v=report(a,[shield]);assert.equal(v.local.head,10);assert.equal(v.effects.length,0);
});
test("full suit occupies three slots and is replaced as a unit",()=>{
 const x=make("full"),y={...suit[0],equipped:false};
 const next=plan([x,y],y,"head");
 assert.equal(next[0].equipped,false);assert.equal(report(a,next).counts.unarmoured,2);
 assert.throws(()=>plan([x,y],y,"legs"));
});
test("accessories coexist and rings expand",()=>{
 const rings=Array.from({length:7},(_,i)=>make("ring","r"+i));
 const {slots}=layout([...suit,...rings,make("band"),make("hood")]);
 assert.ok(slots.ring7&&slots.band&&slots.hood&&slots.head);
});
test("both hands reserve and release together",()=>{
 const x=make("hand","x",{two:true}),y=make("hand","y");
 const slots=layout([x]).slots;
 assert.equal(slots.left,slots.right);
 const next=plan([x,{...y,equipped:false}],y,"right");
 assert.ok(!layout(next).slots.left);
});
test("attunement pools and enchantment",()=>{
 const x=make("full","x",{pool:"legendary",linked:false});
 assert.equal(report(a,[x]).total,16);
 const linked={...x,attuned:true};
 const y={...make("ring"),pool:"standard",attuned:true};
 assert.deepEqual(report(a,[linked,y]).usage,[1,1]);
 assert.equal(report(a,[linked,y]).total,18);
});
test("NPC statblock AC",()=>{
 assert.equal(report({...a,type:"npc",system:{...a.system,attributes:{ac:{value:17}}}},[]).local.head,17);
});
test("mock ApplicationV2 displays item artwork in inventory and physical slots",async()=>{
 const hooks={},settings={};
 globalThis.Hooks={once:(k,f)=>hooks[k]=f,on:(k,f)=>hooks[k]=f};
 globalThis.game={user:{isGM:true},settings:{register:(id,k,c)=>settings[k]=c.default,get:(id,k)=>settings[k]}};
 globalThis.foundry={applications:{api:{ApplicationV2:class{render(){return this._renderHTML();}}}}};
 class Node{
  nodes={};querySelector(k){return this.nodes[k]??=new Node();}
  querySelectorAll(){return [];}
 }
 globalThis.document={createElement:()=>new Node()};
 await import("../equipment.js");hooks.init();
 const el=await game.eaEquipment.open({...a,name:"Example",isOwner:true,items:suit.map(x=>x.i)});
 for(const x of suit){
  assert.ok(el.innerHTML.includes(x.img));
  assert.ok(el.querySelector(".eq-list").innerHTML.includes(x.img));
 }
});
