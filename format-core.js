/* Clarity 2.23: one number format and one axis scale for every view, report and chart. */
(function(root){'use strict';
const F=Number.isFinite;
// Significant digits for displayed values. Integers at or above 10^sig are rounded to units, never to tens.
function num(v,opts={}){const missing=opts.missing??'Non disponibile';if(!F(v))return missing;const sig=opts.sig??3;if(v===0)return '0';const a=Math.abs(v);
 if(a<1e-3||a>=1e6)return v.toExponential(Math.max(0,sig-1)).replace('.',',');
 const r=a>=10**sig?Math.round(v):Number(v.toPrecision(sig));return r.toLocaleString('it-IT',{maximumFractionDigits:20});}
function niceStep(range,n){const raw=range/Math.max(1,n),e=10**Math.floor(Math.log10(raw)),f=raw/e;return (f<1.5?1:f<2.25?2:f<3.5?2.5:f<7?5:10)*e;}
// Extends [lo, hi] to round bounds and returns about n intervals with steps of 1, 2, 2.5 or 5 × 10^k.
function scale(lo,hi,n=5){if(!F(lo)||!F(hi)){lo=0;hi=1;}if(hi<lo)[lo,hi]=[hi,lo];if(hi===lo){const d=Math.abs(lo)||1;lo-=d/2;hi+=d/2;}
 const step=niceStep(hi-lo,n),a=Math.floor(lo/step+1e-9),b=Math.ceil(hi/step-1e-9),ticks=[];for(let k=a;k<=b;k++)ticks.push(Number((k*step).toPrecision(12)));
 return {lo:ticks[0],hi:ticks.at(-1),step,ticks};}
const tick=v=>num(Number(v.toPrecision(12)),{sig:6});
// R² is truncated, not rounded, so 0,9996 never reads as a perfect 1,000.
const r2=(v,missing='—')=>F(v)?(Math.floor(v*1000)/1000).toFixed(3).replace('.',','):missing;
root.LCFormat={num,scale,tick,r2};
})(typeof window!=='undefined'?window:globalThis);
