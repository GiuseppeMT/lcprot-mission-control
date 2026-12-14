/* Clarity 2.26: compact app bar, step bar with status, menu for tools and preferences. Presentation only. */
(function(){'use strict';
const $=id=>document.getElementById(id);
let fit=null;
function el(tag,attrs={},html=''){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(html)e.innerHTML=html;return e;}
function buildBar(){
 const wrap=document.querySelector('.wrap'),hero=document.querySelector('.hero'),nav=document.querySelector('.ux-primary-nav'),themebar=document.querySelector('.themebar'),tools=document.querySelector('[data-ux-tools]');
 if(!wrap||!hero||!nav||document.querySelector('.cx-bar'))return;
 const bar=el('header',{class:'cx-bar'}),brand=el('div',{class:'cx-brand'}),logo=hero.querySelector('.interface-mark'),version=hero.querySelector('.interface-version');
 if(logo)brand.append(logo);brand.append(el('strong',{},'Mission Control'));if(version)brand.append(version);
 const menu=el('details',{class:'cx-menu'}),summary=el('summary',{'aria-label':'Altre opzioni',title:'Strumenti e preferenze'},'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle></svg>'),panel=el('div',{class:'cx-menu-panel'});
 menu.append(summary,panel);
 if(tools){panel.append(tools);tools.addEventListener('click',()=>menu.open=false);}
 const backup=el('button',{type:'button',class:'cx-backup'},'Backup completo');backup.onclick=()=>{menu.open=false;window.LCRecovery?.backup?.();};panel.append(backup);
 if(themebar)panel.append(themebar);
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus();}});
 bar.append(brand,nav,el('span',{class:'cx-spacer'}),menu);wrap.prepend(bar);hero.classList.add('cx-hidden');
}
function counts(){const p=window.LCExperiments?.current?.();if(!p)return null;const readings=p.conditions.flatMap(c=>c.readings);return {conditions:p.conditions.length,readings:readings.length};}
function status(){
 const c=counts(),texts={setup:c?c.conditions+(c.conditions===1?' condizione':' condizioni'):'',readings:c?c.readings+' CSV':'',compare:fit&&fit.total?'fit '+fit.done+'/'+fit.total:''},done={setup:!!c&&c.conditions>0,readings:!!c&&c.readings>0,compare:!!fit&&fit.total>0&&fit.done===fit.total};
 document.querySelectorAll('#workspaceFrame nav [data-workspace-step]').forEach(b=>{const k=b.dataset.workspaceStep;let s=b.querySelector('.cx-step-status');if(!s){s=el('small',{class:'cx-step-status'});b.append(s);}if(s.textContent!==(texts[k]||''))s.textContent=texts[k]||'';b.classList.toggle('cx-done',!!done[k]);});
}
window.addEventListener('lc:fit-count',e=>{fit=e.detail;status();});
window.addEventListener('DOMContentLoaded',()=>{
 document.body.classList.add('clarity-ui');buildBar();status();
 const counter=$('workspaceCounts');if(counter)new MutationObserver(status).observe(counter,{childList:true,characterData:true,subtree:true});
 const frameNav=document.querySelector('#workspaceFrame nav');if(frameNav)new MutationObserver(()=>{if([...frameNav.querySelectorAll('[data-workspace-step]')].some(b=>!b.querySelector('.cx-step-status')))status();}).observe(frameNav,{childList:true,subtree:true});
});
})();
