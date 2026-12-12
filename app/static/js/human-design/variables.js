// Symbolic Human Design substructure. The geometry is a convention, not a scientific assessment.
const norm=x=>(x%360+360)%360;
export function subdivisions(lon){
 if(!Number.isFinite(lon))throw Error('Invalid longitude');
 const within=(norm(lon-302)/5.625)%1;
 const n=within*6*6*6*5; const i=Math.min(1079,Math.floor(n));
 // The distance to each nearest subdivision boundary is independently measured in degrees.
 const boundary=k=>{const x=within*k;return Math.min(x%1,1-x%1)*5.625/k;};
 return {color:Math.floor(i/30)%6+1,tone:Math.floor(i/5)%6+1,base:i%5+1,
  color_boundary_deg:boundary(36),tone_boundary_deg:boundary(216),base_boundary_deg:boundary(1080)};
}
export const DIGESTION=[['Consecutive Appetite','Alternating Appetite'],['Open Taste','Closed Taste'],['Hot Thirst','Cold Thirst'],['Calm Touch','Nervous Touch'],['High Sound','Low Sound'],['Direct Light','Indirect Light']];
export const ENVIRONMENT=[['Selective Caves','Blending Caves'],['Internal Markets','External Markets'],['Wet Kitchens','Dry Kitchens'],['Active Mountains','Passive Mountains'],['Narrow Valleys','Wide Valleys'],['Natural Shores','Artificial Shores']];
export const PERSPECTIVE=['Survival','Possibility','Power','Wanting','Probability','Personal'];
export const MOTIVATION=['Fear','Hope','Desire','Need','Guilt','Innocence'];
export const COGNITION=['Smell','Taste','Outer Vision','Inner Vision','Feeling','Touch'];
export const SENSE=['Security','Uncertainty','Action','Meditation','Judgment','Acceptance'];
export const TRANSFERENCE=['Need','Guilt','Innocence','Fear','Hope','Desire'];
export function variables(d,p){
 const a=d[0], b=d[2], c=p[0], e=p[2];
 const arrow=(x,source)=>({source,color:x.color,tone:x.tone,base:x.base,direction:x.tone<=3?'Left':'Right',color_boundary_deg:x.color_boundary_deg,tone_boundary_deg:x.tone_boundary_deg,base_boundary_deg:x.base_boundary_deg});
 const determination=arrow(a,'Design Sun'),environment=arrow(b,'Design North Node'),motivation=arrow(c,'Personality Sun'),perspective=arrow(e,'Personality North Node');
 const side=x=>x.direction==='Left'?0:1;
 return {determination:{...determination,value:DIGESTION[a.color-1][side(determination)]},environment:{...environment,value:ENVIRONMENT[b.color-1][side(environment)],family:ENVIRONMENT[b.color-1][0].split(' ').slice(1).join(' ')},motivation:{...motivation,value:MOTIVATION[c.color-1],transference:TRANSFERENCE[c.color-1]},perspective:{...perspective,value:PERSPECTIVE[e.color-1]},design_sense:COGNITION[a.tone-1],sense:SENSE[c.tone-1]};
}
// Standard cross labels, not prose. Numbered right-angle variants follow the four quarters.
const RIGHT=[['Sphinx',[13,2,7,1]],['Laws',[3,56,50,60]],['Explanation',[49,23,4,43]],['Consciousness',[63,35,64,5]],['Contagion',[30,8,29,14]],['Eden',[36,12,6,11]],['Four Ways',[19,24,33,44]],['Maya',[42,62,32,61]],['Penetration',[51,53,57,54]],['Planning',[37,16,40,9]],['Rulership',[22,45,47,26]],['Service',[17,52,18,58]],['Sleeping Phoenix',[55,20,59,34]],['Tension',[21,39,48,38]],['Unexpected',[41,27,31,28]],['Vessel of Love',[25,15,46,10]]];
// Right-angle variant ordering: each group uses the first encounter in the wheel from gate 13.
const RIGHT_LOOKUP=Object.fromEntries(RIGHT.flatMap(([name,gates])=>gates.map(g=>[g,name])));
const JUX='Self-Expression|The Driver|Mutation|Formulization|Habits|Conflict|Interaction|Contribution|Focus|Behavior|Ideas|Articulation|Listening|Empowering|Extremes|Experimentation|Opinions|Correction|Need|The Now|Control|Grace|Assimilation|Rationalization|Innocence|The Trickster|Caring|Risks|Commitment|Fates|Influence|Conservation|Retreat|Power|Experience|Crisis|Bargains|Opposition|Provocation|Denial|Fantasy|Completion|Insight|Alertness|Possession|Serendipity|Oppression|Depth|Principles|Values|Shock|Stillness|Beginnings|Ambition|Moods|Stimulation|Intuition|Vitality|Strategy|Limitation|Thinking|Detail|Doubts|Confusion'.split('|');
const LEFT='Defiance|Defiance|Wishes|Revolution|Separation|The Plane|Masks|Uncertainty|Identification|Prevention|Education|Education|Masks|Uncertainty|Prevention|Identification|Upheaval|Upheaval|Refinement|Duality|Endeavor|Informing|Dedication|Incarnation|Healing|Confrontation|Alignment|Alignment|Industry|Industry|The Alpha|Limitation|Refinement|Duality|Separation|The Plane|Migration|Individualism|Individualism|Migration|The Alpha|Limitation|Dedication|Incarnation|Confrontation|Healing|Informing|Endeavor|Revolution|Wishes|The Clarion|Demands|Cycles|Cycles|Spirit|Distraction|The Clarion|Demands|Spirit|Distraction|Obscuration|Obscuration|Dominion|Dominion'.split('|');
// Rotation starts with gate 13 (first quarter), not gate 41 (end of fourth).
export function crossName(g,angle,wheel){
 const pos=(wheel.indexOf(g)-wheel.indexOf(13)+64)%64;
 if(angle==='Right Angle')return `${angle} Cross of ${RIGHT_LOOKUP[g]}${Math.floor(pos/16)?' '+(Math.floor(pos/16)+1):''}`;
 if(angle==='Juxtaposition')return `Juxtaposition Cross of ${JUX[g-1]}`;
 // Number the second, opposite solar placement. Catalog conventions vary.
 return `Left Angle Cross of ${LEFT[g-1]}${pos>=32?' 2':''}`;
}
export function giftGates(d,p){const all=[...new Set([...d,...p].map(x=>x.gate))].sort((a,b)=>a-b);return {primary:p[0].gate,others:all.filter(g=>g!==p[0].gate),all};}
