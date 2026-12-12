// Intentional narrow application-level API. No network I/O, no model invocation.
import {normalizeProfile,chartSummary} from './profile.js';
const FIELDS=['name','values','intentions','interests','about','human_design','human_design_details'];
// An explicit local-only field; never include raw birth details, longitudes or timestamps.
function chartDetails(c,p){if(!chartSummary(c,p))return null;const out={};const str=(k,v)=>{if(typeof v==='string'&&v.length<=160)out[k]=v;};for(const k of ['type','authority','strategy','signature','not_self','definition','cross_name'])str(k,c[k]);if(Array.isArray(c.profile)&&c.profile.length===2&&c.profile.every(n=>Number.isInteger(n)&&n>=1&&n<=6))out.profile=c.profile.slice();
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=64;
 if(Array.isArray(c.cross_gates)&&c.cross_gates.length===4&&c.cross_gates.every(valid))out.cross_gates=c.cross_gates.slice();
 if(Array.isArray(c.channels)&&c.channels.length<=36)out.channels=c.channels.filter(x=>Array.isArray(x)&&x.length===2&&x.every(valid));
 if(Array.isArray(c.defined_centers))out.defined_centers=c.defined_centers.filter(x=>['Head','Ajna','Throat','G','Heart','Spleen','Sacral','Solar','Root'].includes(x));
 const v=c.variables;if(v&&typeof v==='object'){const variables={};for(const k of ['determination','environment','perspective','motivation']){const a=v[k];if(a&&typeof a.value==='string'&&a.value.length<=80)variables[k]={value:a.value,direction:['Left','Right'].includes(a.direction)?a.direction:null,color:Number.isInteger(a.color)&&a.color>=1&&a.color<=6?a.color:null,tone:Number.isInteger(a.tone)&&a.tone>=1&&a.tone<=6?a.tone:null,base:Number.isInteger(a.base)&&a.base>=1&&a.base<=5?a.base:null};}for(const k of ['sense','design_sense'])if(typeof v[k]==='string'&&v[k].length<=80)variables[k]=v[k];out.variables=variables;out.precision='provisional';}
 if(c.gifts&&valid(c.gifts.primary)&&Array.isArray(c.gifts.others))out.gifts={primary:c.gifts.primary,others:[...new Set(c.gifts.others.filter(valid))]};return out;}
const PERM='ai.permissions';
export function createAIContext(workspace){
 async function permissions(){const p=await workspace.get(PERM);return {schema:'gnosis.ai.permissions.v1',local:p?.local===true};}
 async function setLocal(enabled){await workspace.set(PERM,{schema:'gnosis.ai.permissions.v1',local:enabled===true});}
 async function selected(include){
  if(!Array.isArray(include)||include.some(x=>!FIELDS.includes(x)))throw Error('Unsupported AI context field');
  const start=workspace.status();if(!start.open)throw Error('Workspace locked');
  const p=normalizeProfile(await workspace.get('soul.profile')??{});const out={};
  for(const field of new Set(include)){if(field==='human_design'){const chart=chartSummary(await workspace.get('soul.human_design'),p);if(chart)out.human_design=chart;}else if(field==='human_design_details'){const details=chartDetails(await workspace.get('soul.human_design'),p);if(details)out[field]=details;}else if(p[field])out[field]=p[field];}
  const end=workspace.status();if(!end.open||end.account_id!==start.account_id||end.workspace_id!==start.workspace_id)throw Error('Workspace changed');
  return out;
 }
 return Object.freeze({permissions,setLocal,
  async getContext({include=[]}={}){if(!(await permissions()).local)throw Error('Private AI context not enabled');const result=await selected(include);if(!(await permissions()).local)throw Error('Private AI context not enabled');return {schema:'gnosis.ai.context.v1',scope:'local',data:result};},
  async prepareContribution({include=[]}={}){if(!Array.isArray(include)||include.some(x=>!['interests','values','human_design'].includes(x)))throw Error('Field not permitted in contribution preview');return {schema:'gnosis.ai.contribution-preview.v1',requires_confirmation:true,data:await selected(include)};}
 });
}
