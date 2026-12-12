// Workspace format v1. No network, no persistent raw account credentials.
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', {fatal:true});
export const bytes = s => enc.encode(s);
export const utf8 = b => dec.decode(b);
export function b64(b) {
  let s=''; for (let i=0;i<b.length;i+=8192) s+=String.fromCharCode(...b.subarray(i,i+8192));
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function unb64(s,n) {
  if(typeof s!=='string'||!/^[A-Za-z0-9_-]+$/.test(s)) throw Error('Invalid encoding');
  const b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
  if(b64(b)!==s||(n!==undefined&&b.length!==n)) throw Error('Invalid encoding length');
  return b;
}
export const random = n => crypto.getRandomValues(new Uint8Array(n));
export const context = (...parts) => bytes(JSON.stringify(['gnosis.workspace.v1',...parts]));
export async function aes(raw) { return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']); }
export async function seal(key,plain,aad) {
  const iv=random(12);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},key,plain);
  return {iv:b64(iv),data:b64(new Uint8Array(data))};
}
export async function unseal(key,box,aad) {
  if(!box||typeof box!=='object') throw Error('Invalid ciphertext');
  return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv,12),additionalData:aad,tagLength:128},key,unb64(box.data)));
}
export function newDeviceKey(){return crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256',length:256},false,['sign']);}
export async function deviceWrap(device,secret,account,id,version){
  const raw=new Uint8Array(await crypto.subtle.sign('HMAC',device,context('device-wrap',account,id,version,b64(unb64(secret,32)))));
  try{return await aes(raw);}finally{raw.fill(0);}
}
// The existing credential is canonical Ed25519 PKCS#8, not a wallet seed.
export async function recoveryWrap(credential,account,id,salt){
  let p;
  if(typeof credential!=='string'||credential.length>4096) throw Error('Invalid account credential');
  if(credential.trim().startsWith('{')) {
    p=JSON.parse(credential);if(p.format!=='gnosis.account-key.v1'||p.algorithm!=='Ed25519') throw Error('Invalid account key format');
  } else {
    const a=credential.trim().split('.');if(a.length!==3||a[0]!=='gnosis1') throw Error('Invalid account key format');
    p={public_key:a[1],private_key:a[2]};
  }
  const pub=unb64(p.public_key,32), pk=unb64(p.private_key,48);
  const prefix='302e020100300506032b657004220420';
  const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
  try {
    if(hex(pk.subarray(0,16))!==prefix) throw Error('Unsupported account key encoding');
    if(hex(new Uint8Array(await crypto.subtle.digest('SHA-256',pub)))!==account) throw Error('Account key does not match workspace');
    const sk=await crypto.subtle.importKey('pkcs8',pk,'Ed25519',false,['sign']);
    const vk=await crypto.subtle.importKey('raw',pub,'Ed25519',false,['verify']);
    const challenge=random(32);
    if(!await crypto.subtle.verify('Ed25519',vk,await crypto.subtle.sign('Ed25519',sk,challenge),challenge)) throw Error('Account key pair does not match');
    const base=await crypto.subtle.importKey('raw',pk.subarray(16),'HKDF',false,['deriveKey']);
    return await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:unb64(salt,32),info:context('recovery-wrap',account,id)},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  } finally {pk.fill(0);}
}
export async function makeRecovery(raw,credential,account,id){
  const salt=b64(random(32));const key=await recoveryWrap(credential,account,id,salt);
  return {salt,...await seal(key,raw,context('recovery',account,id))};
}
export async function recoverMaster(envelope,credential,account,id){
  const key=await recoveryWrap(credential,account,id,envelope.salt);
  const raw=await unseal(key,envelope,context('recovery',account,id));
  if(raw.length!==32){raw.fill(0);throw Error('Invalid workspace key');}return raw;
}
