import {IndexedStore} from './storage.js';
import {aes,random,seal,unseal,context,bytes,b64,deviceWrap,newDeviceKey,makeRecovery,recoverMaster} from './crypto.js';
import {backupOf,parseBackup,recordName,encodeRecord,decodeRecord,checkSize,MAX_BACKUP} from './format.js';
const ROOT='/api/v1/accounts';
async function request(path,method='GET'){
  const r=await fetch(ROOT+path,{method,credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});
  if(!r.ok){const e=Error(`Workspace request failed (${r.status})`);e.status=r.status;throw e;}return r.json();
}
const http={account:()=>request('/me'),initialize:()=>request('/workspace/initialize','POST'),unlock:()=>request('/workspace/unlock','POST')};
const validAccount=a=>typeof a==='string'&&/^[a-f0-9]{64}$/.test(a);
function validateFactor(f,account){if(f?.account_id!==account||f.key_version!==1)throw Error('Workspace unlock identity or version mismatch');return f;}
const rev=()=>crypto.randomUUID();
async function manifest(meta,key){
  const sorted=Object.keys(meta.records).sort().map(k=>[k,meta.records[k]]);
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(JSON.stringify(sorted))));
  return seal(key,hash,context('backup-manifest',meta.account,meta.id));
}
async function checkManifest(b,key){
  const sorted=Object.keys(b.records).sort().map(k=>[k,b.records[k]]);
  const expected=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(JSON.stringify(sorted)))));
  if(b64(await unseal(key,b.manifest,context('backup-manifest',b.account,b.id)))!==expected)throw Error('Backup integrity check failed');
}
export async function recoverBackup(text,credential,account){
  const b=parseBackup(text,account);let key=null;
  if(b.mode==='encrypted'){
    const raw=await recoverMaster(b.recovery,credential,account,b.id);
    try{key=await aes(raw);await checkManifest(b,key);}finally{raw.fill(0);}
  }
  const records=Object.create(null);
  for(const [name,record] of Object.entries(b.records))records[name]=await decodeRecord(b,key,name,record);
  return {account:b.account,id:b.id,mode:b.mode,records};
}
export class Workspace extends EventTarget {
  #store;#api;#state=null;#key=null;#epoch=0;#channel=null;#sessionListener=null;#pageListener=null;#queue=Promise.resolve();
  constructor({store=new IndexedStore(),api=http,events=true}={}){
    super();this.#store=store;this.#api=api;
    if(events&&typeof window!=='undefined'){
      if(typeof BroadcastChannel!=='undefined'){
        this.#channel=new BroadcastChannel('gnosis.workspace.lifecycle.v1');
        this.#channel.onmessage=e=>{if(e.data?.type==='lock')this.lock(false);else if(e.data?.type==='change')this.#emit('record:changed',{external:true});};
      }
      this.#sessionListener=()=>this.lock();window.addEventListener('gnosis:account-session-changed',this.#sessionListener);
      this.#pageListener=()=>this.lock(false);window.addEventListener('pagehide',this.#pageListener);
    }
  }
  #emit(type,detail={}){this.dispatchEvent(new CustomEvent(type,{detail}));}
  on(type,handler){this.addEventListener(type,handler);return()=>this.removeEventListener(type,handler);}
  lock(broadcast=true){this.#epoch++;this.#state=null;this.#key=null;if(broadcast)this.#channel?.postMessage({type:'lock'});this.#emit('workspace:locked');}
  #guard(epoch){if(epoch!==this.#epoch)throw Error('Workspace locked; reopen');}
  async #account(epoch){
    let a;try{a=await this.#api.account();}catch(e){this.lock();throw e;}
    this.#guard(epoch);if(!validAccount(a?.account_id)){this.lock();throw Error('Sign in to access Workspace');}
    return a.account_id;
  }
  async open(){
    // Open explicitly; invalidate outstanding operations before changing identity.
    this.lock(false);const epoch=this.#epoch,account=await this.#account(epoch);
    const s=await this.#store.get(account);this.#guard(epoch);let key=null;
    if(s?.mode==='encrypted'){
      const f=validateFactor(await this.#api.unlock(),account);this.#guard(epoch);
      if(f.key_version!==s.keyVersion)throw Error('Workspace key version mismatch; restore from backup');
      const wrap=await deviceWrap(s.device,f.unlock_secret,account,s.id,f.key_version);
      const raw=await unseal(wrap,s.wrapped,context('device-envelope',account,s.id,f.key_version));
      try{if(raw.length!==32)throw Error('Invalid workspace key');key=await aes(raw);}finally{raw.fill(0);}
    }
    if(await this.#account(epoch)!==account){this.lock();throw Error('Account changed');}
    this.#guard(epoch);this.#state={account,id:s?.id??null,mode:s?.mode??null};this.#key=key;
    this.#emit('workspace:opened',this.status());return this.status();
  }
  status(){return this.#state?{open:true,account_id:this.#state.account,workspace_id:this.#state.id,mode:this.#state.mode,initialized:!!this.#state.id}:{open:false,initialized:false};}
  async #current(epoch){
    this.#guard(epoch);const state=this.#state;if(!state)throw Error('Open Workspace first');
    if(await this.#account(epoch)!==state.account){this.lock();throw Error('Account changed');}
    const s=await this.#store.get(state.account);this.#guard(epoch);
    if((s?.id??null)!==state.id||(s?.mode??null)!==state.mode){this.lock();throw Error('Workspace changed; reopen');}
    return {state,s,key:this.#key};
  }
  #serialize(fn){const epoch=this.#epoch;const next=this.#queue.then(()=>{this.#guard(epoch);return fn(epoch);});this.#queue=next.catch(()=>{});return next;}
  async #commit(epoch,state,old,next){
    if(await this.#account(epoch)!==state.account){this.lock();throw Error('Account changed');}
    await this.#store.replace(state.account,old?.revision??null,next,()=>this.#guard(epoch));this.#guard(epoch);
  }
  async #deviceEnvelope(account,id,raw){
    const f=validateFactor(await this.#api.initialize(),account),device=await newDeviceKey();
    const wrap=await deviceWrap(device,f.unlock_secret,account,id,f.key_version);
    return {device,keyVersion:f.key_version,wrapped:await seal(wrap,raw,context('device-envelope',account,id,f.key_version))};
  }
  create({mode='encrypted',credential}={}){return this.#serialize(async epoch=>{
    const {state,s}=await this.#current(epoch);if(s)throw Error('Workspace already exists');
    if(!['standard','encrypted'].includes(mode))throw Error('Invalid encryption mode');
    const next={account:state.account,id:rev(),revision:rev(),mode,records:{},recovery:null};let key=null;
    if(mode==='encrypted'){
      const raw=random(32);try{
        next.recovery=await makeRecovery(raw,credential,state.account,next.id);
        Object.assign(next,await this.#deviceEnvelope(state.account,next.id,raw));key=await aes(raw);
      }finally{raw.fill(0);}
    }
    await this.#commit(epoch,state,s,next);this.#state={account:state.account,id:next.id,mode};this.#key=key;this.#emit('workspace:opened',this.status());return this.status();
  });}
  async get(name){recordName(name);const epoch=this.#epoch,{s,key}=await this.#current(epoch);if(!s||!Object.hasOwn(s.records,name))return null;
    const r=await decodeRecord(s,key,name,s.records[name]);this.#guard(epoch);return r.value;}
  async list(){const epoch=this.#epoch,{s}=await this.#current(epoch);this.#guard(epoch);return Object.keys(s?.records??{}).sort();}
  set(name,value){recordName(name);return this.#serialize(async epoch=>{
    const {state,s,key}=await this.#current(epoch);if(!s)throw Error('Choose Workspace storage mode first');
    const next={...s,revision:rev(),records:{...s.records,[name]:await encodeRecord(s,key,name,value)}};checkSize(next.records);
    await this.#commit(epoch,state,s,next);this.#emit('record:changed',{name});this.#channel?.postMessage({type:'change'});
  });}
  // Atomic related-record writes; expected values prevent stale profile overwrite.
  setMany(values,{expected={}}={}){return this.#serialize(async epoch=>{
    if(!values||typeof values!=='object'||Array.isArray(values)||!Object.keys(values).length)throw Error('Expected named records');
    const {state,s,key}=await this.#current(epoch);if(!s)throw Error('Choose Workspace storage mode first');
    for(const [name,want] of Object.entries(expected)){recordName(name);const actual=Object.hasOwn(s.records,name)?(await decodeRecord(s,key,name,s.records[name])).value:null;if(JSON.stringify(actual)!==JSON.stringify(want))throw Error('Workspace record changed; reload before saving');}
    const records={...s.records};for(const [name,value] of Object.entries(values)){recordName(name);records[name]=await encodeRecord(s,key,name,value);}
    checkSize(records);await this.#commit(epoch,state,s,{...s,revision:rev(),records});
    for(const name of Object.keys(values))this.#emit('record:changed',{name});this.#channel?.postMessage({type:'change'});
  });}
  delete(name){recordName(name);return this.#serialize(async epoch=>{
    const {state,s}=await this.#current(epoch);if(!s||!Object.hasOwn(s.records,name))return false;
    const next={...s,revision:rev(),records:{...s.records}};delete next.records[name];await this.#commit(epoch,state,s,next);
    this.#emit('record:deleted',{name});this.#channel?.postMessage({type:'change'});return true;
  });}
  async export(){const epoch=this.#epoch,{s,key}=await this.#current(epoch);if(!s)throw Error('No Workspace to export');const b=backupOf(s);
    if(s.mode==='encrypted')b.manifest=await manifest(s,key);const text=JSON.stringify(b);if(bytes(text).length>MAX_BACKUP)throw Error('Backup size limit');this.#guard(epoch);return text;}
  import(text,{credential,replace=false}={}){return this.#serialize(async epoch=>{
    const {state,s}=await this.#current(epoch);if(s&&!replace)throw Error('Workspace exists; explicit replacement required');
    const b=parseBackup(text,state.account);let key=null,deviceFields={};
    if(b.mode==='encrypted'){
      const raw=await recoverMaster(b.recovery,credential,state.account,b.id);try{
        key=await aes(raw);await checkManifest(b,key);
        for(const [name,record] of Object.entries(b.records))await decodeRecord(b,key,name,record);
        deviceFields=await this.#deviceEnvelope(state.account,b.id,raw);
      }finally{raw.fill(0);}
    }else for(const [name,record] of Object.entries(b.records))await decodeRecord(b,null,name,record);
    const next={account:state.account,id:b.id,mode:b.mode,revision:rev(),records:b.records,recovery:b.recovery,...deviceFields};
    await this.#commit(epoch,state,s,next);this.#state={account:state.account,id:b.id,mode:b.mode};this.#key=key;this.#emit('workspace:opened',this.status());this.#channel?.postMessage({type:'lock'});return this.status();
  });}
  close(){this.lock(false);this.#channel?.close();if(this.#sessionListener){window.removeEventListener('gnosis:account-session-changed',this.#sessionListener);window.removeEventListener('pagehide',this.#pageListener);}}
}
export const workspace=new Workspace();
