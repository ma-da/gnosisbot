import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {activation,WHEEL,CHANNELS,CENTERS} from '../app/static/js/human-design/calculator.js';
import {subdivisions,variables,crossName,giftGates} from '../app/static/js/human-design/variables.js';
import {GATES,activationMeaning,gateMeaning,centerMeaning,channelMeaning,valueMeaning} from '../app/static/js/human-design/meanings.js';
import {searchCities,nearestCity} from '../app/static/js/workspace/birthplace.js';
import {jpegPDF} from '../app/static/js/human-design/pdf.js';
import {createAIContext} from '../app/static/js/workspace/ai-context.js';
import {normalizeProfile,birthSignature} from '../app/static/js/workspace/profile.js';
import {Workspace} from '../app/static/js/workspace/index.js';
import {fixture,MemoryStore} from './workspace_sdk_cases.mjs';
// Exhaust every subdivision's interior, including wrap-around.
for(let i=0;i<64;i++)for(let l=0;l<6;l++)for(let c=0;c<6;c++)for(let t=0;t<6;t++)for(let b=0;b<5;b++){
 const x=302+(i+(l+(c+(t+(b+.5)/5)/6)/6)/6)*5.625;
 const a=activation(x,'Sun');assert.deepEqual([a.gate,a.line,a.color,a.tone,a.base],[WHEEL[i],l+1,c+1,t+1,b+1]);
}
// Synthetic subdivisions, not real account birth details.
const a=(g,l,c,t,b)=>activation(302+(WHEEL.indexOf(g)+(l-1+(c-1+(t-1+(b-.5)/5)/6)/6)/6)*5.625,'Sun');
const d=[a(45,3,2,6,2),a(26,3,2,6,2),a(31,1,5,3,2)],p=[a(47,1,2,2,2),a(22,1,2,2,2),a(56,5,5,4,2)];
const v=variables(d,p);assert.equal(v.determination.value,'Closed Taste');assert.equal(v.environment.value,'Narrow Valleys');assert.equal(v.perspective.value,'Probability');assert.equal(v.motivation.value,'Hope');assert.equal(v.sense,'Uncertainty');assert.equal(v.design_sense,'Touch');assert.equal(v.motivation.transference,'Guilt');
assert.equal(crossName(47,'Right Angle',WHEEL),'Right Angle Cross of Rulership 3');for(const g of WHEEL)for(const angle of ['Right Angle','Left Angle','Juxtaposition'])assert.ok(!crossName(g,angle,WHEEL).includes('undefined'));
assert.deepEqual(giftGates(d,p).others,[22,26,31,45,56]);assert.equal(giftGates(d,p).primary,47);assert.equal(Object.keys(GATES).length,64);
const chart={defined_centers:['Ajna','Throat'],channels:[[11,56]],design:[],personality:[],profile:[1,3],cross_gates:[47,22,45,26]};for(let g=1;g<=64;g++)assert.ok(gateMeaning(g,chart).body.length>40);for(const c of Object.keys(CENTERS))assert.ok(centerMeaning(c,chart).body);for(const [x,y] of CHANNELS)assert.ok(channelMeaning(x,y,chart).body);assert.ok(activationMeaning('design',d[0]).body.includes('Color 2'));assert.ok(valueMeaning('Digestion','Closed Taste',chart).body.includes('not dietary'));
const geo=JSON.parse(readFileSync(new URL('../app/static/data/birthplace-map-v1.json',import.meta.url)));assert.ok(geo.cities.length>=400);assert.ok(geo.outline.length>100);assert.equal(searchCities(geo.cities,'St Croix Falls')[0][4],'America/Chicago');assert.equal(searchCities(geo.cities,'no such place abc').length,0);assert.equal(nearestCity(geo.cities,geo.cities[0][2],geo.cities[0][3])[4],geo.cities[0][4]);for(const c of geo.cities){assert.ok(Math.abs(c[2])<=90&&Math.abs(c[3])<=180);new Intl.DateTimeFormat('en',{timeZone:c[4]});}
const jpeg=new Uint8Array([255,216,255,217]);const pdf=new TextDecoder().decode(jpegPDF(jpeg,1,1,[{jpeg,width:1,height:1}]));assert.ok(pdf.includes('/Count 2'));assert.ok(pdf.includes('/Size 9'));
const f=await fixture(),w=new Workspace({store:new MemoryStore(),api:{account:async()=>({account_id:f.account})},events:false});await w.open();await w.create({mode:'standard'});const prof=normalizeProfile({birth:{date:'2000-01-01',time:'12:00',timezone:'UTC',certainty:'exact'}});await w.set('soul.profile',prof);await w.set('soul.human_design',{...chart,type:'Projector',authority:'Mental / Environmental',birth_signature:birthSignature(prof),birth_utc:'private example',variables:v,gifts:giftGates(d,p)});const ai=createAIContext(w);await assert.rejects(ai.getContext({include:['human_design_details']}));await ai.setLocal(true);const details=(await ai.getContext({include:['human_design_details']})).data.human_design_details;assert.equal(details.variables.determination.value,'Closed Taste');assert.equal(details.gifts.primary,47);assert.ok(!JSON.stringify(details).includes('birth_utc'));await assert.rejects(ai.prepareContribution({include:['human_design_details']}));w.close();
console.log('Advanced variables: 69,120 subdivision interiors, cross lookup, 64 gate meanings, 36 channel meanings, local geography, 2-page PDF and local-only AI context PASS');
