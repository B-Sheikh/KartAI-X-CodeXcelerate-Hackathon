import {spawn,spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';

async function responds(url,marker) {
  try {
    const response=await fetch(url,{signal:AbortSignal.timeout(1800)});
    return response.ok&&(await response.text()).includes(marker);
  } catch { return false; }
}
async function ensure(url,marker,command,args,env,label) {
  if(await responds(url,marker)) return;
  const process=spawn(command,args,{env,detached:true,windowsHide:true,stdio:'ignore'});
  let error;
  process.once('error',cause=>{error=cause;});
  process.unref();
  for(let attempt=0;attempt<28;attempt++) {
    if(error) throw error;
    await sleep(450);
    if(await responds(url,marker)) return;
    if(process.exitCode!==null) break;
  }
  throw Error(label+' could not start. Check whether its port is already in use.');
}

async function main() {
  const ollamaUrl='http://127.0.0.1:11434';
  const installedPath=join(process.env.LOCALAPPDATA||'.','Programs','Ollama','ollama.exe');
  const ollama=existsSync(installedPath)?installedPath:'ollama.exe';
  const local={...process.env,OLLAMA_HOST:'127.0.0.1:11434',OLLAMA_NO_CLOUD:'1'};
  await ensure(ollamaUrl+'/api/version','version',ollama,['serve'],local,'Ollama');
  const model='qwen3-vl:2b';
  const response=await fetch(ollamaUrl+'/api/tags',{signal:AbortSignal.timeout(5000)});
  if(!response.ok) throw Error('Ollama did not return its installed models.');
  if(!(await response.json()).models.some(item=>item.name===model)) {
    console.log('Downloading '+model+' for local photo analysis.');
    const pull=spawnSync(ollama,['pull',model],{env:local,stdio:'inherit'});
    if(pull.status!==0) throw Error('Ollama could not download '+model+'.');
  }
  const app={...local,HOST:'127.0.0.1',NODE_ENV:'development',DATABASE_URL:'',
    OLLAMA_PART_VISION_URL:ollamaUrl,OLLAMA_PART_VISION_MODEL:model,
    GEMINI_API_KEY:'',OPENROUTER_API_KEY:'',HF_TOKEN:''};
  const merchant='http://localhost:4176/merchant-workspace.html';
  const shop='http://localhost:4180/grain-gauge.html';
  await ensure(merchant,'Download Grain',process.execPath,['server/main.mjs'],
    {...app,PORT:'4176',PUBLIC_URL:'http://localhost:4176'},'Merchant Workspace');
  await ensure(shop,'Workshop Supply',process.execPath,['server/main.mjs'],
    {...app,PORT:'4180',PUBLIC_URL:'http://localhost:4180',DATABASE_PATH:':memory:'},'Grain & Gauge');
  for(const url of [merchant,shop]) {
    console.log(url);
    if(!process.argv.includes('--no-browser')) {
      const tab=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'});
      tab.on('error',()=>console.log('Open the URL above in your browser.'));
    }
  }
  console.log('Store website origin: http://localhost:4180');
}

main().catch(error=>{console.error(error.message);process.exitCode=1;});
