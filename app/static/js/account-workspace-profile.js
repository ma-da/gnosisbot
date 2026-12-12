import {attachBirthplacePicker} from './workspace/birthplace.js?v=3';
import {workspace} from './workspace/index.js?v=hd-v01';
import {normalizeProfile,chartSummary} from './workspace/profile.js?v=hd-v02';
import {createAIContext} from './workspace/ai-context.js?v=hd-v03';
import {recoveryWrap,random,b64} from './workspace/crypto.js';
import {parseBackup,MAX_BACKUP} from './workspace/format.js';
const $=id=>document.getElementById('gnosis-private-'+id);
const root=$('workspace'),dialog=$('dialog'),form=$('form'),panel=document.getElementById('gnosis-workspace-panel-soul');
if(root&&dialog&&form&&panel) init();
function init(){
 const ai=createAIContext(workspace),field=n=>form.elements.namedItem(n);
 const geoButton=document.createElement('button');geoButton.type='button';geoButton.className='account-secondary-button';geoButton.textContent='Find on map';field('place').after(geoButton);const picker=attachBirthplacePicker(form,geoButton,{parent:dialog});
 const signed=()=>document.body.dataset.gnosisSession==='authenticated';
 let mode='',busy=false,refreshing=null,opening=false,generation=0,editSnapshot=null;
 const status=(node,text,bad=false)=>{node.textContent=text;node.dataset.error=String(bad);};
 const show=(id,on)=>{const el=$(id);el.hidden=!on;for(const input of el.querySelectorAll('input,select,textarea,button')) input.disabled=!on;};
 const clearCredential=()=>{field('credential').value='';field('keyfile').value='';};
 function clearDialog(){form.reset();clearCredential();editSnapshot=null;mode='';status($('dialog-status'),'');}
 function close(){picker.close();if(dialog.open)dialog.close();clearDialog();}
 function clearSummary(){ $('profile-summary').textContent='Birth details, values and intentions';$('chart-summary').textContent='Calculate your chart';$('ai-summary').textContent='Context access off by default · model integration pending';$('export').disabled=true; }
 function controls(enabled){for(const n of ['edit','settings','import','chart'])$(n).disabled=!enabled;}
 function locked(){generation++;close();clearSummary();controls(signed());$('chart').disabled=!signed();status($('status'),signed()?'Workspace locked · open to access':'Sign in to access your Workspace');}
 workspace.on('workspace:locked',()=>{if(!opening)locked();});
 async function ensure(){if(!signed())throw Error('Sign in to access Workspace');if(!workspace.status().open){opening=true;try{await workspace.open();}finally{opening=false;}}if(!signed()||!workspace.status().open)throw Error('Workspace locked');return workspace.status();}
 async function refresh(){if(!signed()||panel.hidden)return;if(refreshing)return refreshing;
  const g=generation;refreshing=(async()=>{try{const s=await ensure();const p=await workspace.get('soul.profile');const c=await workspace.get('soul.human_design');const a=await ai.permissions();if(g!==generation||!signed())return;
   status($('status'),!s.initialized?'Not yet initialized · save a profile to begin':s.mode==='encrypted'?'Encrypted · stored on this device':'Standard · stored on this device (not encrypted)');
   $('profile-summary').textContent=p?normalizeProfile(p).name||'Personal profile saved':'Birth details, values and intentions';
   $('chart-summary').textContent=chartSummary(c,p)||'Calculate your chart';
   $('ai-summary').textContent=a.local?'Local context enabled · model integration pending':'Context access off · model integration pending';$('export').disabled=!s.initialized;controls(true);$('chart').disabled=!signed();
  }catch{if(g===generation){clearSummary();status($('status'),'Unable to open Workspace. Sign in again or restore from backup.',true);controls(signed());$('chart').disabled=!signed();}}})();
  try{await refreshing;}finally{refreshing=null;}
 }
 function updateCredential(){show('credential',mode==='import'||( !$('setup').hidden&&field('mode').value==='encrypted'));if($('credential').hidden)clearCredential();}
 function populate(p){for(const n of ['name','values','intentions','interests','about'])field(n).value=p[n];for(const n of ['date','time','certainty','place','latitude','longitude','timezone'])field(n).value=p.birth[n]??'';}
 function readProfile(){return normalizeProfile({name:field('name').value,values:field('values').value,intentions:field('intentions').value,interests:field('interests').value,about:field('about').value,birth:Object.fromEntries(['date','time','certainty','place','latitude','longitude','timezone'].map(n=>[n,field(n).value]))});}
 async function openDialog(next){if(busy||dialog.open)return;busy=true;try{if(refreshing)await refreshing;const s=await ensure(),g=generation;const raw=next==='profile'?await workspace.get('soul.profile'):null;const perms=next==='settings'?await ai.permissions():null;if(g!==generation||!signed())return;
   clearDialog();mode=next;show('profile-fields',next==='profile');show('settings-fields',next==='settings');show('import-fields',next==='import');show('setup',next!=='import'&&!s.initialized);field('mode').value='encrypted';updateCredential();
   if(next==='profile'){editSnapshot=JSON.stringify(raw);populate(normalizeProfile(raw??{}));}
   if(next==='settings'){field('allowAI').checked=perms.local;$('storage-note').textContent=s.initialized?(s.mode==='encrypted'?'Encrypted storage is active.':'Standard storage is active.'): 'Choose storage mode when saving your first settings.';}
   if(next==='import'){ $('replace-label').hidden=!s.initialized;field('replace').disabled=!s.initialized; }
   $('dialog-title').textContent={profile:'Personal profile',settings:'Workspace settings',import:'Import Workspace'}[next];$('save').textContent=next==='import'?'Restore Workspace':'Save';dialog.showModal();
  }catch{status($('status'),'Unable to access Workspace. Sign in again and retry.',true);}finally{busy=false;}}
 async function credential(){const f=field('keyfile').files?.[0];if(f&&f.size>4096)throw Error('Account keyfile exceeds 4 KB');return (f?await f.text():field('credential').value).trim();}
 async function validCredential(){const c=await credential(),s=workspace.status();if(!s.open||!c)throw Error('Enter your existing Gnosis account key');await recoveryWrap(c,s.account_id,s.workspace_id??'validation-only',b64(random(32)));return c;}
 function download(content,name,type='application/octet-stream'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function keyJSON(c){if(c.startsWith('{')){const p=JSON.parse(c);return {format:'gnosis.account-key.v1',algorithm:'Ed25519',public_key:p.public_key,private_key:p.private_key};}const [,public_key,private_key]=c.split('.');return {format:'gnosis.account-key.v1',algorithm:'Ed25519',public_key,private_key};}
 async function keyAction(copy){if(busy||!dialog.open)return;const g=generation;try{const c=await validCredential();if(g!==generation||!dialog.open||!signed())return;const p=keyJSON(c);if(copy)await navigator.clipboard.writeText(`gnosis1.${p.public_key}.${p.private_key}`);else download(JSON.stringify(p,null,2)+'\n',`gnosis-${p.public_key.slice(0,12)}.key`);status($('dialog-status'),copy?'Account key copied. Clear your clipboard when done.':'Account keyfile downloaded. Keep it secure.');}catch{status($('dialog-status'),'Unable to verify or copy this account key.',true);}}
 $('copy-key').addEventListener('click',()=>void keyAction(true));$('download-key').addEventListener('click',()=>void keyAction(false));
 $('chart').addEventListener('click',()=>{if(signed())location.assign('/assets/human-design.html');});
 $('edit').addEventListener('click',()=>void openDialog('profile'));$('settings').addEventListener('click',()=>void openDialog('settings'));$('import').addEventListener('click',()=>void openDialog('import'));
 $('close').addEventListener('click',()=>{if(!busy)close();});dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)close();});dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});dialog.addEventListener('close',()=>{if(!dialog.open)clearDialog();});
 $('setup').addEventListener('change',updateCredential);
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!mode||!dialog.open)return;busy=true;$('save').disabled=true;const g=generation;const next=mode;
  try{const s=workspace.status();if(!s.open||!signed())throw Error('Workspace locked');
   if(next==='import'){const f=field('backup').files?.[0];if(!f||f.size>MAX_BACKUP)throw Error('Select a Workspace backup within the size limit');const text=await f.text(),b=parseBackup(text,s.account_id);const replace=field('replace').checked;if(s.initialized&&!replace)throw Error('Confirm replacement first');const c=b.mode==='encrypted'?await validCredential():undefined;if(g!==generation||!dialog.open)throw Error('Workspace locked');await workspace.import(text,{credential:c,replace});}
   else {const profile=next==='profile'?readProfile():null,allowAI=field('allowAI').checked;if(next==='profile'&&JSON.stringify(await workspace.get('soul.profile'))!==editSnapshot)throw Error('Profile changed in another tab; reopen editor');
    if(!s.initialized){const encryption=field('mode').value,c=encryption==='encrypted'?await validCredential():undefined;if(g!==generation||!dialog.open)throw Error('Workspace locked');await workspace.create({mode:encryption,credential:c});show('setup',false);show('credential',false);clearCredential();}
    if(g!==generation||!dialog.open)throw Error('Workspace locked');if(next==='profile')await workspace.set('soul.profile',profile);else await ai.setLocal(allowAI);}
   if(g===generation){close();await refresh();}
  }catch(err){clearCredential();if(g===generation&&dialog.open)status($('dialog-status'),err instanceof Error?err.message:'Workspace operation failed',true);}
  finally{busy=false;$('save').disabled=false;}
 });
 $('export').addEventListener('click',async()=>{if(busy)return;busy=true;const g=generation;try{await ensure();const text=await workspace.export();if(g!==generation||!signed())return;download(text,'my-gnosis.gnosis');status($('status'),'Workspace exported locally. Keep your backup secure.');}catch{status($('status'),'Export failed. Reopen Workspace and retry.',true);}finally{busy=false;}});
 window.addEventListener('gnosis:account-session-changed',()=>{locked();});
 const obs=new MutationObserver(()=>{if(!signed()){workspace.lock(false);locked();}else if(!panel.hidden)void refresh();});obs.observe(panel,{attributes:true,attributeFilter:['hidden']});obs.observe(document.body,{attributes:true,attributeFilter:['data-gnosis-session']});
 window.addEventListener('pageshow',()=>{if(signed()&&!panel.hidden)void refresh();});
 workspace.on('record:changed',()=>{if(!busy&&!dialog.open)void refresh();});workspace.on('record:deleted',()=>{if(!busy&&!dialog.open)void refresh();});
 locked();if(signed()&&!panel.hidden)void refresh();
}
