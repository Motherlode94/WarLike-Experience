// Experience configures the Engine actor, not a second movement simulation.
import {defaultController} from '../js/core/gameplay-components.js';
import {defaultCameraRig} from '../js/core/play-camera.js';
import {defaultSceneCamera} from '../js/core/scene-camera-3d.js';
import {defaultInputActions,gameInputProfiles} from '../js/core/input-actions.js';
import {state} from '../js/core/state.js';

export function setupPlayer(world){
 const player=world.entities.find(o=>o.id===world.playerId);
 if(!player)throw Error('Personnage Experience absent.');
 player.name='Voyageur';player.controller3d={...defaultController(),...player.controller3d};
 player.inputActions={...defaultInputActions(),...gameInputProfiles.azerty,enabled:true,replaceDefaults:false};
 player.cameraRig={...defaultCameraRig(),...player.cameraRig,mode:'thirdPerson'};
 player.experiencePlayer=true;
 const id=Math.max(...world.entities.map(o=>o.id))+1;
 const camera={id,name:'Experience Camera',type:'object',x:player.x,y:player.y,w:16,h:16,depth3d:16,elevation3d:1.6,visible:false,collision3d:false,solid3d:false,color:'#ffffff',experienceCamera:true,sceneCamera3d:{...defaultSceneCamera(),targetId:player.id,mode:'thirdPerson',priority:20}};
 world.entities.push(camera);world.nextId=id+1;return player;
}
export function localPlayer(){return state.entities.find(o=>o.experiencePlayer===true)||null;}
export function setView(mode){
 if(!['firstPerson','thirdPerson'].includes(mode))throw Error('Vue inconnue.');
 const player=localPlayer();if(!player)throw Error('Personnage indisponible.');
 const camera=state.entities.find(o=>o.experienceCamera===true);
 player.cameraRig.mode=mode;if(camera)camera.sceneCamera3d.mode=mode;return mode;
}
export function toggleView(){const player=localPlayer();return setView(player?.cameraRig?.mode==='firstPerson'?'thirdPerson':'firstPerson');}
export function bindPlayerView(){
 document.addEventListener('keydown',event=>{if(!state.playing||event.repeat||event.key.toLowerCase()!=='v'||event.target?.closest?.('input,textarea,select,button,[contenteditable]'))return;event.preventDefault();toggleView();});
}
