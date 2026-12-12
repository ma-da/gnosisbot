const assert={equal(a,b){if(a!==b)throw Error(`expected ${b}, got ${a}`);},deepEqual(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error('deepEqual mismatch');},async rejects(p){try{await p;}catch{return;}throw Error('expected rejection');}};
import {Workspace,recoverBackup} from '../app/static/js/workspace/index.js';
import {b64,random} from '../app/static/js/workspace/crypto.js';
export async function fixture(){
 const pair=await crypto.subtle.generateKey('Ed25519',true,['sign','verify']);
 const pub=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
 const pk=new Uint8Array(await crypto.subtle.exportKey('pkcs8',pair.privateKey));
 const account=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pub)),b=>b.toString(16).padStart(2,'0')).join('');
 return {account,credential:`gnosis1.${b64(pub)}.${b64(pk)}`};
}
export class MemoryStore{m=new Map();async get(a){return structuredClone(this.m.get(a)??null);}async replace(a,e,n,g){g();if((this.m.get(a)?.revision??null)!==e)throw Error('conflict');this.m.set(a,structuredClone(n));}}
export async function exercise(store,second){
 const a=await fixture(),b=await fixture();let current=a.account,online=true;
 const secrets=new Map([[a.account,b64(random(32))],[b.account,b64(random(32))]]);
 const factor=async()=>({account_id:current,key_version:1,unlock_secret:secrets.get(current)});
 const api={account:async()=>{if(!online)throw Error('signed out');return {account_id:current};},initialize:factor,unlock:factor};
 const w=new Workspace({store,api,events:false});
 await w.open();assert.equal(w.status().initialized,false);
 await assert.rejects(w.create({credential:b.credential}));
 await w.create({credential:a.credential});
 const profile={name:'PRIVATE TEST',birth:{date:'2000-01-01'}};
 await w.set('soul.profile',profile);await w.set('soul.human_design',{type:'example'});
 assert.deepEqual(await w.get('soul.profile'),profile);
 assert.equal(JSON.stringify(await store.get(a.account)).includes('PRIVATE TEST'),false);
 assert.equal((await store.get(a.account)).device.extractable,false);
 const backup=await w.export();assert.equal(backup.includes('PRIVATE TEST'),false);
 assert.deepEqual((await recoverBackup(backup,a.credential,a.account)).records['soul.profile'].value,profile);
 await assert.rejects(recoverBackup(backup,b.credential,a.account));
 const bad=JSON.parse(backup);delete bad.records['soul.profile'];await assert.rejects(recoverBackup(JSON.stringify(bad),a.credential,a.account));
 const bad2=JSON.parse(backup);bad2.records['soul.profile']=bad2.records['soul.human_design'];await assert.rejects(recoverBackup(JSON.stringify(bad2),a.credential,a.account));
 w.lock();await assert.rejects(w.get('soul.profile'));await w.open();assert.deepEqual(await w.get('soul.profile'),profile);
 const reload=new Workspace({store,api,events:false});await reload.open();assert.deepEqual(await reload.get('soul.profile'),profile);
 const other=new Workspace({store:second,api,events:false});await other.open();await other.import(backup,{credential:a.credential});assert.deepEqual(await other.get('soul.profile'),profile);
 await assert.rejects(other.import(backup,{credential:a.credential}));await assert.rejects(other.import(JSON.stringify(bad),{credential:a.credential,replace:true}));assert.deepEqual(await other.get('soul.profile'),profile);
 online=false;await assert.rejects(w.get('soul.profile'));assert.equal(w.status().open,false);online=true;
 current=b.account;await reload.open();assert.equal(await reload.get('soul.profile'),null);await reload.create({mode:'standard'});await reload.set('soul.profile',{name:'SECOND'});assert.equal((await reload.get('soul.profile')).name,'SECOND');
 current=a.account;await assert.rejects(reload.get('soul.profile'));await reload.open();assert.deepEqual(await reload.get('soul.profile'),profile);
 await reload.delete('soul.human_design');assert.equal(await reload.get('soul.human_design'),null);
 await assert.rejects(reload.set('soul.profile',{bad:undefined}));await assert.rejects(reload.set('soul.profile',{constructor:'bad'}));
 w.close();reload.close();other.close();
}
