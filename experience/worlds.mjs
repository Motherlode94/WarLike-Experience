import {state} from '../js/core/state.js';
import {localPlayer} from './player.mjs';
import {makeConstruction} from './construction.mjs';
import {experienceActions} from './hud.mjs';
import {validWorldId,readWorld,saveWorld,listWorlds} from './world-storage.mjs';
const worldId=new URLSearchParams(location.search).get('world')||'vallee';
export function restoreWorld(world,player){
 if(!validWorldId(worldId))throw Error('Identifiant monde inconnu.');
 const saved=readWorld(localStorage,worldId);if(!saved)return;
 for(const o of saved.objects){const id=world.nextId++;world.entities.push(makeConstruction(o.kind,id,o.x,o.z,o.elevation,o.rotation));}
 if(saved.player)Object.assign(player,{x:saved.player.x,y:saved.player.z,elevation3d:saved.player.elevation,rotation:saved.player.rotation});
}
const message=detail=>experienceActions.dispatchEvent(new CustomEvent('notice',{detail}));
export function installWorlds(){
 const panel=document.createElement('section');panel.hidden=true;panel.setAttribute('aria-label','Gestion des mondes');panel.style.cssText='position:fixed;right:24px;top:24px;z-index:47;background:#111923ee;color:white;border:1px solid #ffffff44;border-radius:8px;padding:18px;gap:8px;min-width:250px;font:14px system-ui;display:none';
 const title=document.createElement('strong');title.textContent='MES MONDES';panel.append(title);
 const hide=()=>{panel.hidden=true;panel.style.display='none';};
 const name=document.createElement('input');name.maxLength=80;name.placeholder='Nom du monde';name.setAttribute('aria-label','Nom du monde');panel.append(name);
 const select=document.createElement('select');select.setAttribute('aria-label','Monde à charger');panel.append(select);
 const go=id=>{const url=new URL(location.href);url.searchParams.set('world',id);location.assign(url);};
 const refresh=()=>{select.replaceChildren();for(const w of listWorlds(localStorage)){const opt=document.createElement('option');opt.value=w.id;opt.textContent=w.name;select.append(opt);}if([...select.options].some(o=>o.value===worldId))select.value=worldId;};
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{try{fn()}catch(e){message(e.message)}};panel.append(b);};
 button('Sauvegarder ce monde',()=>{const p=localPlayer();if(!state.playing||!p)throw Error('Lance la partie.');const objects=state.entities.filter(o=>o.experienceBuild).map(o=>({kind:o.experienceBuild,x:o.x,z:o.y,elevation:o.elevation3d||0,rotation:((o.rotation||0)%360+360)%360}));const saved=saveWorld(localStorage,{version:1,id:worldId,name:name.value.trim()||worldId,objects,player:{x:p.x,z:p.y,elevation:p.elevation3d||0,rotation:((p.rotation||0)%360+360)%360}});message('Monde sauvegardé : '+saved.name);refresh();hide();});
 button('Charger le monde sélectionné',()=>{if(!select.value)throw Error('Aucun monde enregistré.');if(!confirm('Recharger le monde ? Les modifications non sauvegardées seront perdues.'))return;go(select.value);});
 button('Nouveau monde',()=>{const label=name.value.trim();if(!label)throw Error('Choisis un nom.');const id='monde-'+crypto.randomUUID().slice(0,12);saveWorld(localStorage,{version:1,id,name:label,objects:[],player:null});if(confirm('Ouvrir ce nouveau monde ? Les modifications non sauvegardées seront perdues.'))go(id);else refresh();});
 button('Fermer',hide);document.body.append(panel);
 experienceActions.addEventListener('save',()=>{try{if(!state.playing)throw Error('Lance la partie.');document.exitPointerLock?.();state.keys.clear();name.value=readWorld(localStorage,worldId)?.name||'Vallée';refresh();panel.hidden=false;panel.style.display='grid';}catch(e){message(e.message);}});
 experienceActions.dispatchEvent(new CustomEvent('available',{detail:'Sauvegarder'}));
 setInterval(()=>{if(!state.playing)hide()},250);
}
