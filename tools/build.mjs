import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,cpSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {headersFile} from './policy.mjs';
const pin='334990388e363a6cb607592758634149d8cf2e0f';
const temp=mkdtempSync(join(tmpdir(),'warlike-engine-')),out=resolve('dist');
try{
 execFileSync('git',['init','-q',temp],{stdio:'inherit'});
 execFileSync('git',['-C',temp,'fetch','--depth=1','https://github.com/Motherlode94/WarLike-Engine.git',pin],{stdio:'inherit'});
 execFileSync('git',['-C',temp,'checkout','--detach','FETCH_HEAD'],{stdio:'inherit'});
 const files=JSON.parse(readFileSync(join(temp,'runtime-files.json'),'utf8')).files;
 if(!Array.isArray(files)||files.some(p=>typeof p!=='string'||p.startsWith('/')||p.split('/').includes('..')))throw Error('Invalid Engine manifest');
 rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
 for(const p of files){if(!/^(assets|css|js|vendor|native|script-editor|src|design-system)\//.test(p))continue;const dest=join(out,p);mkdirSync(dirname(dest),{recursive:true});cpSync(join(temp,p),dest);}
 const page=readFileSync(join(temp,'play.html'),'utf8').replace('<title>WarLike Engine · Lecteur</title>','<title>WarLike Experience</title>').replace('./js/play-scene.js','./experience/main.mjs');
 if(!page.includes('./experience/main.mjs'))throw Error('Engine player template changed');
 writeFileSync(join(out,'index.html'),page);
 writeFileSync(join(out,'_headers'),headersFile(page));
 cpSync('experience',join(out,'experience'),{recursive:true});
 writeFileSync(join(out,'engine-version.json'),JSON.stringify({commit:pin}));
}finally{rmSync(temp,{recursive:true,force:true});}
