import assert from 'node:assert/strict';
import {GRAPH_WIDTH,GRAPH_HEIGHT,gatePositions as P,graphSVG} from '../app/static/js/human-design/bodygraph.js';
import {CENTERS} from '../app/static/js/human-design/calculator.js';
import {containRect} from '../app/static/js/human-design/pdf.js';
assert.equal(GRAPH_WIDTH,500);assert.equal(GRAPH_HEIGHT,675);
assert.equal(P[36][0]-P[48][0],422); // 342 previously; +80 units
const svg=graphSVG({design:Object.values(CENTERS).flat().map(gate=>({gate})),personality:[],defined_centers:[]});
assert.ok(svg.includes('width="500" height="675" viewBox="0 0 500 675"'));
assert.ok(svg.includes('preserveAspectRatio="xMidYMid meet"'));
for(const [c,gs] of Object.entries(CENTERS)){assert.ok(svg.includes(`data-hd-center="${c}"`));for(const g of gs){assert.ok(P[g][0]>=8&&P[g][0]<=GRAPH_WIDTH-8&&P[g][1]>=8&&P[g][1]<=GRAPH_HEIGHT-8);}}
const points=Object.values(P);for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)assert.ok(Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])>=14.8);
assert.equal((svg.match(/data-hd-channel=/g)||[]).length,36);
for(const [w,h] of [[337,438],[150,500],[500,150]]){const r=containRect(GRAPH_WIDTH,GRAPH_HEIGHT,134,115,w,h);assert.ok(Math.abs(r.width/r.height-GRAPH_WIDTH/GRAPH_HEIGHT)<1e-12);assert.ok(r.width<=w&&r.height<=h);assert.ok(r.x>=134&&r.y>=115);}
assert.throws(()=>containRect(0,675,0,0,337,438));
console.log('Widened centers, intrinsic SVG dimensions, 64 nonoverlapping gates, 36 channels and proportional PDF placement PASS');
