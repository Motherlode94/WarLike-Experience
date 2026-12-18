import '../js/core/safe-storage.js';
import {showcaseValley3d} from '../js/core/showcase-kits.js';
import {freshGameProject} from '../js/core/game-project.js';
import {prepareGameDefinition} from '../js/core/game-build.js';
import {startPlayer} from '../js/runtime/bootstrap.js';
import {setupPlayer,bindPlayerView} from './player.mjs';
import {installHud} from './hud.mjs';
import {installConstruction} from './construction.mjs';
import {restoreWorld,installWorlds} from './worlds.mjs';
const notice=document.getElementById('playerNotice');
try{
 const world=showcaseValley3d(1,{x:0,y:0});
 const player=setupPlayer(world);
 restoreWorld(world,player);
 const project={...freshGameProject(),id:'experience-valley',title:'WarLike Experience',genre:'sandbox'};
 const data=prepareGameDefinition({mode:'3d',entities:world.entities,camera:{x:0,y:0,zoom:1},project});
 startPlayer(data);
 bindPlayerView();
 installHud();
 installConstruction();
 installWorlds();
 notice.hidden=true;
}catch(error){notice.hidden=false;notice.textContent='Experience : '+error.message;console.error(error);}
