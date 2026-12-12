import {bytes,utf8,context,seal,unseal,unb64} from './crypto.js';
export const MAX_BYTES=4*1024*1024, MAX_RECORDS=1000, MAX_BACKUP=8*1024*1024;
export const FORMAT='gnosis.workspace.v1';
export function recordName(s){if(typeof s!=='string'||!/^([a-z][a-z0-9_]{0,47}\.){1,5}[a-z][a-z0-9_]{0,47}$/.test(s)||s.split('.').some(p=>['constructor','prototype','__proto__'].includes(p)))throw Error('Invalid record name');return s;}
export function jsonValue(value){
  // JSON data only; reject dangerous keys, non-JSON values, excessive depth.
  function visit(v,d){
    if(d>32)throw Error('Record nesting limit');
    if(v===null||typeof v==='string'||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v)))return;
    if(typeof v!=='object'||(!Array.isArray(v)&&![Object.prototype,null].includes(Object.getPrototypeOf(v))))throw Error('Expected JSON data');
    for(const [k,x] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsafe JSON key');visit(x,d+1);}
  }
  visit(value,0);const text=JSON.stringify(value);if(bytes(text).length>MAX_BYTES)throw Error('Record too large');return JSON.parse(text);
}
export function checkSize(records){if(Object.keys(records).length>MAX_RECORDS||bytes(JSON.stringify(records)).length>MAX_BACKUP-8192)throw Error('Workspace size limit exceeded');}
export function recordAAD(meta,name){return context('record',meta.account,meta.id,name);}
export async function encodeRecord(meta,key,name,value){
  const record={value:jsonValue(value),updated_at:new Date().toISOString()};
  return meta.mode==='encrypted'?seal(key,bytes(JSON.stringify(record)),recordAAD(meta,name)):record;
}
export async function decodeRecord(meta,key,name,record){
  const r=meta.mode==='encrypted'?JSON.parse(utf8(await unseal(key,record,recordAAD(meta,name)))):record;
  if(!r||typeof r.updated_at!=='string'||!Object.hasOwn(r,'value'))throw Error('Invalid record');
  return {value:jsonValue(r.value),updated_at:r.updated_at};
}
export function backupOf(s){return {format:FORMAT,account:s.account,id:s.id,mode:s.mode,recovery:s.recovery??null,records:s.records};}
export function parseBackup(text,account){
  if(typeof text!=='string'||bytes(text).length>MAX_BACKUP)throw Error('Invalid backup size');
  const b=JSON.parse(text);
  if(!b||b.format!==FORMAT||b.account!==account||!/^[a-f0-9]{64}$/.test(b.account)||!/^[a-f0-9-]{36}$/.test(b.id)||!['standard','encrypted'].includes(b.mode)||!b.records||Array.isArray(b.records)||typeof b.records!=='object')throw Error('Invalid backup or account mismatch');
  if(b.mode==='encrypted'){unb64(b.recovery?.salt,32);unb64(b.recovery?.iv,12);unb64(b.recovery?.data,48);}
  else if(b.recovery!==null)throw Error('Invalid standard backup');
  checkSize(b.records);for(const k of Object.keys(b.records))recordName(k);
  return b;
}
