import {ID} from "./model.js";
export function place(root,art){
 const body=root.querySelector(".eq-body");
 if(!body?.querySelector)return;
 const svg=body.querySelector("svg");
 if(!svg?.style)return;
 body.querySelector(".eq-art")?.remove();
 svg.style.visibility="";
 if(!art?.src)return;
 const layer=document.createElement("aside");
 layer.className="eq-art";
 const img=document.createElement("img");
 img.onerror=()=>{svg.style.visibility="";layer.remove();};
 img.src=art.src;
 img.style.transform=`translate(${+art.x||0}%, ${+art.y||0}%) scale(${(+art.zoom||100)/100})`;
 img.style.opacity=String(art.opacity/100);
 svg.style.visibility="hidden";
 layer.append(img);body.prepend(layer);
}
export async function customize(a,root){
 const old=a.getFlag(ID,"portrait")??{};
 const defaults={zoom:100,x:0,y:0,opacity:95};
 const result=await foundry.applications.api.DialogV2.prompt({
  window:{title:"Paper doll artwork"},position:{width:420},
  content:`<section class="eq-form"><input type="text" name="src" placeholder="Image path">
   <button type="button" data-browse>Browse images</button>
   <button type="button" data-portrait>Use actor portrait</button>
   ${Object.entries(defaults).map(([k,n])=>`<label>${k}<input type="range" name="${k}" min="${k==="zoom"?25:n===0?-100:0}" max="${k==="zoom"?300:100}" value="${Number(old[k]??n)}"></label>`).join("")}
   <button type="button" data-reset>Restore silhouette</button></section>`,
  render:(_,dialog)=>{
   const el=dialog.element??dialog;
   const src=el.querySelector('[name="src"]');src.value=old.src??"";
   const show=()=>place(root,Object.fromEntries(new FormData(src.form)));
   el.querySelector(".eq-form").oninput=show;
   el.querySelector("[data-browse]").onclick=()=>game.eaTheme.browse(src.value,s=>{src.value=s;show();});
   el.querySelector("[data-portrait]").onclick=()=>{src.value=a.img;show();};
   el.querySelector("[data-reset]").onclick=()=>{src.value="";for(const [k,n] of Object.entries(defaults))src.form.elements[k].value=n;show();};
  },
  ok:{label:"Save",callback:(_,b)=>Object.fromEntries(new FormData(b.form))},rejectClose:false
 });
 if(result)await a.setFlag(ID,"portrait",result);
}
