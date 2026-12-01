import {state} from '../js/core/state.js';
import {localPlayer,toggleView} from './player.mjs';
export const experienceActions=new EventTarget();
export function installHud(){
 const css=document.createElement('style');css.textContent=`
 #experience-hud{position:fixed;inset:0;pointer-events:none;z-index:45;color:#f5f6f7;font:14px system-ui,sans-serif}
 #experience-hud button{pointer-events:auto;font:inherit;color:#fff;background:#141a22ed;border:1px solid #ffffff36;border-radius:6px;padding:10px 14px;cursor:pointer}
 #experience-hud button:hover,#experience-hud button:focus-visible{background:#374c61}
 #experience-hud [hidden]{display:none!important}
 .xp-brand{position:absolute;top:24px;left:24px;font-weight:800;letter-spacing:.18em;text-shadow:0 2px 6px #000}
 .xp-actions{position:absolute;right:24px;bottom:24px;display:flex;gap:8px;align-items:center}
 .xp-hints{position:absolute;left:24px;bottom:24px;text-shadow:0 2px 6px #000;line-height:1.6}
 .xp-health{width:128px;height:5px;margin-bottom:8px;accent-color:#e4e6ed}
 .xp-wheel{position:absolute;top:50%;left:50%;width:280px;height:280px;transform:translate(-50%,-50%);border-radius:50%;background:#101820e8;border:1px solid #ffffff38;pointer-events:auto;display:grid;place-items:center}
 .xp-wheel button{position:absolute;transform:translate(-50%,-50%);min-width:85px}
 .xp-wheel strong{font-size:12px;letter-spacing:.12em}
 .xp-feedback{position:absolute;top:72px;left:50%;transform:translateX(-50%);background:#101820e8;padding:9px 16px;border-radius:6px}
 `;document.head.append(css);
 const root=document.createElement('section');root.id='experience-hud';root.hidden=true;
 root.innerHTML='<div class="xp-brand">WARLIKE / EXPERIENCE</div><div class="xp-hints"><progress class="xp-health" max="100" value="100" aria-label="Santé"></progress><br>ZQSD · marcher &nbsp; Maj · courir &nbsp; Espace · sauter<br>V · vue &nbsp; B · menu</div><div class="xp-actions"></div><div class="xp-wheel" hidden role="dialog" aria-label="Menu rapide"><strong>EXPÉRIENCE</strong></div><output class="xp-feedback" hidden aria-live="polite"></output>';
 document.body.append(root);const wheel=root.querySelector('.xp-wheel'),feedback=root.querySelector('.xp-feedback');
 const actions=root.querySelector('.xp-actions');let timeout;
 const announce=message=>{feedback.textContent=String(message);feedback.hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>feedback.hidden=true,2600);};
 const setMenu=open=>{wheel.hidden=!open;if(open){document.exitPointerLock?.();state.keys.clear();state.keyPresses.clear();}};
 const button=(container,label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{e.stopPropagation();try{fn()}catch(err){announce(err.message)}};container.append(b);return b;};
 button(actions,'Menu · B',()=>setMenu(wheel.hidden));
 const choices=[['Vue',()=>{announce(toggleView()==='firstPerson'?'Vue subjective':'Vue externe')}],['Construire',()=>experienceActions.dispatchEvent(new Event('build'))],['Sauvegarder',()=>experienceActions.dispatchEvent(new Event('save'))],['Retour',()=>{}]];
 for(const [i,[label,fn]] of choices.entries()){const b=button(wheel,label,()=>{setMenu(false);fn();});const angle=i*Math.PI/2-Math.PI/2;b.style.left=(140+96*Math.cos(angle))+'px';b.style.top=(140+96*Math.sin(angle))+'px';if(['Construire','Sauvegarder'].includes(label))b.disabled=true;b.dataset.action=label;}
 experienceActions.addEventListener('available',event=>{const b=[...wheel.querySelectorAll('button')].find(o=>o.dataset.action===event.detail);if(b)b.disabled=false;});
 experienceActions.addEventListener('notice',event=>announce(event.detail));
 document.addEventListener('keydown',e=>{if(!state.playing||e.repeat||e.target?.closest?.('input,textarea,select,button,[contenteditable]'))return;if(e.key.toLowerCase()==='b'){e.preventDefault();setMenu(wheel.hidden)}});
 let last;setInterval(()=>{root.hidden=!state.playing;if(!state.playing){wheel.hidden=true;return;}const player=localPlayer();const hp=player?.stats?.health??player?.hp??100,max=player?.stats?.maxHealth??100;if(last!==hp+'/'+max){const bar=root.querySelector('progress');bar.max=Math.max(1,max);bar.value=Math.max(0,hp);last=hp+'/'+max;}},100);
 return {announce,setMenu};
}
