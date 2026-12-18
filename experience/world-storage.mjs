const PREFIX='warlike.experience.world.v1.';
export const validWorldId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,47}$/.test(id);
const kinds=new Set(['block','wall','floor','tent','tree']);
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function validateWorld(data,id){
 if(!validWorldId(id)||!data||data.version!==1||data.id!==id||typeof data.name!=='string'||!data.name.trim()||data.name.length>80||!Array.isArray(data.objects)||data.objects.length>256)throw Error('Sauvegarde Experience invalide.');
 for(const o of data.objects)if(!o||!kinds.has(o.kind)||!number(o.x,-1e6,1e6)||!number(o.z,-1e6,1e6)||!number(o.elevation,-1000,1000)||!number(o.rotation,0,360))throw Error('Construction sauvegardée invalide.');
 if(data.player!==null&&(!data.player||!number(data.player.x,-1e6,1e6)||!number(data.player.z,-1e6,1e6)||!number(data.player.elevation,-1000,1000)||!number(data.player.rotation,-3600,3600)))throw Error('Position joueur invalide.');
 return {version:1,id,name:data.name.trim(),objects:data.objects.map(o=>({kind:o.kind,x:o.x,z:o.z,elevation:o.elevation,rotation:o.rotation})),player:data.player===null?null:{x:data.player.x,z:data.player.z,elevation:data.player.elevation,rotation:data.player.rotation}};
}
export function readWorld(storage,id){if(!validWorldId(id))throw Error('Identifiant monde invalide.');const text=storage.getItem(PREFIX+id);return text===null?null:validateWorld(JSON.parse(text),id);}
export function saveWorld(storage,data){const valid=validateWorld(data,data.id);storage.setItem(PREFIX+valid.id,JSON.stringify(valid));return valid;}
export function listWorlds(storage){const out=[];for(let i=0;i<storage.length;i++){const key=storage.key(i);if(!key?.startsWith(PREFIX))continue;try{const world=readWorld(storage,key.slice(PREFIX.length));if(world)out.push({id:world.id,name:world.name});}catch{}}return out.sort((a,b)=>a.name.localeCompare(b.name));}
