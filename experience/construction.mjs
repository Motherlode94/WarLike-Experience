import {state,replaceEntities,notify} from '../js/core/state.js';
import {prefab3d} from '../js/assets/catalog-3d.js';
import {raycastScene3d,solidBody3d,collisionBox3d,boxesOverlap3d} from '../js/core/collision-3d.js';
import {localPlayer} from './player.mjs';
import {experienceActions} from './hud.mjs';
export const buildCatalog=Object.freeze({
 block:{label:'Bloc',asset:'primitive-cube',w:64,h:64,d:64,color:'#8b929b'},
 wall:{label:'Mur',asset:'primitive-cube',w:192,h:160,d:16,color:'#c0b9a8'},
 floor:{label:'Dalle',asset:'primitive-cube',w:192,h:12,d:192,color:'#898c8a'},
 tent:{label:'Tente',asset:'free-nature-kit-tent-detailedopen',w:160,h:120,d:160},
 tree:{label:'Arbre',asset:'free-nature-kit-tree-oak',w:96,h:256,d:96}
});
const inform=detail=>experienceActions.dispatchEvent(new CustomEvent('notice',{detail}));
export function makeConstruction(kind,id,x,z,elevation,rotation=0){
 const def=buildCatalog[kind];if(!Object.hasOwn(buildCatalog,kind)||!def||!Number.isSafeInteger(id)||id<1||![x,z,elevation,rotation].every(Number.isFinite))throw Error('Construction invalide.');
 const obj=prefab3d(def.asset,id,x,z);if(!obj)throw Error('Asset absent.');
 return Object.assign(obj,{name:def.label+' '+id,x,z:undefined,y:z,w:def.w,h:def.h,depth3d:def.d,elevation3d:elevation,rotation,collision3d:true,solid3d:true,experienceBuild:kind,...(def.color?{color:def.color,colorCustomized:true}:{})});
}
const near=(a,b)=>Math.hypot((a.x+a.w/2)-(b.x+b.w/2),(a.y+(a.depth3d??a.h)/2)-(b.y+(b.depth3d??b.h)/2))<640;
function requirePlayer(){const p=localPlayer();if(!state.playing||!p)throw Error('Lance la partie.');return p;}
export function placeConstruction(kind){
 const player=requirePlayer(),def=buildCatalog[kind];if(!Object.hasOwn(buildCatalog,kind))throw Error('Asset inconnu.');
 if(state.entities.filter(o=>o.experienceBuild).length>=256)throw Error('Limite de 256 constructions.');
 const yaw=(Number(player.rotation)||0)*Math.PI/180;
 const cx=player.x+player.w/2+Math.sin(yaw)*256,cz=player.y+(player.depth3d??player.h)/2+Math.cos(yaw)*256;
 const snap=n=>Math.round(n/32)*32;
 const x=snap(cx),z=snap(cz);
 const ground=raycastScene3d([x/64,(player.elevation3d||0)+12,z/64],[0,-1,0],state.entities,{exclude:player,maxDistance:25});
 if(!ground)throw Error('Aucun support sous la construction.');
 const id=Math.max(state.nextId||1,...state.entities.map(o=>o.id+1));
 const obj=makeConstruction(kind,id,x-def.w/2,z-def.d/2,ground.point.z/64+.025,0);
 if(state.entities.some(o=>o!==ground.entity&&solidBody3d(o)&&boxesOverlap3d(collisionBox3d(o),collisionBox3d(obj))))throw Error('Emplacement occupé.');
 replaceEntities([...state.entities,obj],'experience-build');state.nextId=id+1;notify();return obj;
}
export function removeLast(){const p=requirePlayer(),obj=state.entities.filter(o=>o.experienceBuild&&near(p,o)).at(-1);if(!obj)throw Error('Aucune construction proche.');replaceEntities(state.entities.filter(o=>o!==obj),'experience-remove');notify();}
export function rotateLast(){const p=requirePlayer(),obj=state.entities.filter(o=>o.experienceBuild&&near(p,o)).at(-1);if(!obj)throw Error('Aucune construction proche.');obj.rotation=((Number(obj.rotation)||0)+90)%360;notify();}
export function installConstruction(){
 const panel=document.createElement('section');panel.hidden=true;panel.setAttribute('aria-label','Inventaire de construction');panel.style.cssText='position:fixed;right:24px;top:24px;z-index:46;background:#111923ee;color:white;border:1px solid #ffffff44;border-radius:8px;padding:18px;display:grid;gap:8px;min-width:220px;font:14px system-ui';panel.style.setProperty('display','none');
 const title=document.createElement('strong');title.textContent='CONSTRUCTION';panel.append(title);
 const hide=()=>{panel.hidden=true;panel.style.display='none';};
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:10px;color:white;background:#2c3949;border:1px solid #566575;border-radius:5px';b.onclick=()=>{try{fn()}catch(e){inform(e.message)}};panel.append(b);};
 for(const [kind,def] of Object.entries(buildCatalog))button(def.label,()=>{placeConstruction(kind);inform(def.label+' placé.');hide();});
 button('Rotation 90°',()=>{rotateLast();inform('Rotation appliquée.');hide();});button('Retirer le dernier objet',()=>{removeLast();inform('Objet retiré.');hide();});button('Fermer',hide);
 document.body.append(panel);
 experienceActions.addEventListener('build',()=>{requirePlayer();document.exitPointerLock?.();state.keys.clear();panel.hidden=false;panel.style.display='grid';});
 experienceActions.dispatchEvent(new CustomEvent('available',{detail:'Construire'}));
 setInterval(()=>{if(!state.playing)hide()},250);
}
