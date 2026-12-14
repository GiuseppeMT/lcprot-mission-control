const assert=require('node:assert/strict');
require('./research-core.js');
const C=globalThis.LCResearchCore;
// Deterministic small noise, so the test does not depend on a random seed.
const noise=i=>0.05*Math.sin(i*12.9898);
const Q=[0,25,50,100,150,250,500,750,1000,1500,2000];
const light=(alpha,P,Rd,theta)=>Q.flatMap((q,j)=>[0,1,2].map(r=>({x:q,a:C.lightEquation('nonrect-theta',q,[alpha,P,Rd,theta])+noise(j*3+r)})));
const near=(v,t,rel,msg)=>assert.ok(Math.abs(v-t)<=Math.abs(t)*rel,`${msg}: ${v} contro ${t}`);
let t0=Date.now();
// 1. Default model estimates θ and recovers the generating parameters.
let f=C.fitLight(light(.05,25,1.5,.7));
assert.equal(f.model,'nonrect-theta');near(f.params.alpha,.05,.05,'α, θ=0,7');near(f.params.theta,.7,.08,'θ');near(f.params.Asat,23.5,.03,'Asat');near(f.params.Rd,1.5,.1,'Rd');
assert.ok(Number.isFinite(f.params.A1500));assert.ok(f.bootstrapN>=150,'bootstrap '+f.bootstrapN);
f=C.fitLight(light(.05,25,1.5,.9),{bootstrap:false});near(f.params.theta,.9,.05,'θ=0,9');near(f.params.alpha,.05,.06,'α, θ=0,9');
// 2. The rectangular hyperbola is still available and now warns about its known bias.
f=C.fitLight(light(.05,25,1.5,.7),{model:'rect',bootstrap:false});assert.equal(f.model,'rect');assert.ok(f.params.alpha>.06);assert.ok(f.issues.some(s=>/Lobo/.test(s)));assert.ok(f.issues.some(s=>/Asat supera/.test(s)));
// 3. A/Ci at 20 and 32 °C: Γ* and K follow Tleaf, Vcmax is recovered and standardised to 25 °C.
const CI=[50,80,100,150,200,300,400,600,800,1000,1200,1500];
for(const T of [20,32]){const k=C.ciConstants(T,101.3),pts=CI.map((ci,i)=>({x:ci,a:C.ciEquation(ci,[60,110,1],{gamma:k.gamma,k:k.k})+noise(i)}));
 const g=C.fitCi(pts,{temperature:{tleaf:T,pressure:101.3},bootstrap:false});assert.equal(g.model,'FvCB-T');near(g.params.Vcmax,60,.05,'Vcmax a '+T+' °C');near(g.params.Joper,110,.05,'J a '+T+' °C');near(g.params.Vcmax25,C.vcmax25(60,T),.05,'Vcmax25');
 const old=C.fitCi(pts,{bootstrap:false});assert.equal(old.model,'FvCB-min');assert.ok(Math.abs(old.params.Vcmax-60)>Math.abs(g.params.Vcmax-60),'le costanti a 25 °C devono sbagliare di più');}
// 4. Constants and units.
const k25=C.ciConstants(25,101.325);near(k25.gamma,42.75,.01,'Γ* 25 °C');near(k25.k,710,.01,'K 25 °C');assert.equal(C.pressureKPa(1013),101.3);assert.ok(Number.isNaN(C.pressureKPa(5)));
// 5. Below Γ* the model keeps falling instead of stopping at −Rd.
assert.ok(C.ciEquation(10,[60,110,1],{gamma:42.75,k:710})<-1);
// 6. Qleaf is preferred over PAR when both columns exist.
const csv='Record,PAR,Qleaf,A,Ci\n1,900,1500,10,250\n2,900,1000,9,260\n3,900,500,7,270\n4,900,250,5,280\n5,900,100,2,300\n6,900,50,1,320\n7,900,0,-1,350\n8,900,25,0,340';
assert.equal(C.readCSV(csv).rows[0].q,1500);
console.log('research-fit: OK ('+(Date.now()-t0)+' ms)');
// 7. Levels: 1498 and 1502 are one level; A/Ci follows Cref.
require('./experiments-core.js');const E=globalThis.LCExperimentsCore;
const reading=(id,bio,rows)=>({id,name:id,bio,exclusions:[],rawCsv:'Record,Qleaf,A,Ci,Cref\n'+rows.map((r,i)=>[i+1,...r].join(',')).join('\n')});
let p={kind:'aq',conditions:[{id:'a',name:'A',readings:[reading('r1','P1',[[0,-1,400,400],[1498,20,250,400]]),reading('r2','P2',[[0,-1,400,400],[1502,22,260,400]])]}]};
let pts=E.biologicalPoints(E.metricSeries(E.metricDataset(p,C),'an'));assert.deepEqual([...new Set(pts.map(v=>v.x))],[0,1500]);
assert.equal(E.summarize(E.metricSeries(E.metricDataset(p,C),'an')).find(v=>v.x===1500).n,2);
p={kind:'aci',conditions:[{id:'a',name:'A',readings:[reading('c1','P1',[[1500,10,180,400],[1500,4,70,100]]),reading('c2','P2',[[1500,12,230,401],[1500,5,82,99]])]}]};
pts=E.biologicalPoints(E.metricSeries(E.metricDataset(p,C),'an'));assert.deepEqual([...new Set(pts.map(v=>v.x))].sort((a,b)=>a-b),[76,205]);
console.log('levels: OK');
// 8. A scoped copy keeps the full-experiment levels when it carries xLevels.
p={kind:'aq',conditions:[{id:'a',name:'A',readings:[reading('r1','P1',[[0,-1,400,400],[1498,20,250,400]])]},{id:'b',name:'B',readings:[reading('r2','P2',[[0,-1,400,400],[1504,22,260,400]])]}]};
const scoped={...p,conditions:[p.conditions[0]],xLevels:E.levels(p,C)};
assert.deepEqual(E.metricDataset(scoped,C)[0].rows.map(r=>r.x),[0,1501]);
// 9. Bootstrap refits converge: (almost) every resample is kept.
const fl=C.fitLight([0,25,50,100,200,400,700,1000,1500,2000].flatMap((q,i)=>[0,1].map(k=>{const z=.06*q,P=22,t=.8;return {x:q,a:(z+P-Math.sqrt((z+P)**2-4*t*z*P))/(2*t)-1.5+((i*7+k*3)%5-2)*.15};})));
assert.ok(fl.bootstrapN>=180,'bootstrapN '+fl.bootstrapN);
console.log('scoped levels + bootstrap: OK');
