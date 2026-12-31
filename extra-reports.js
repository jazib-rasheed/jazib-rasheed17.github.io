/* Independent fictional datasets; no actual transactions, service observations or identities; NYC outline is a geographic reference. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id),fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:1}),sum=(r,c)=>r.reduce((a,b)=>a+b[c],0);
 const groups=(rows,c,metric)=>[...new Set(rows.map(r=>r[c]))].map(label=>({label,value:metric(rows.filter(r=>r[c]===label))}));
 const stores=[],districts=window.portfolioCity.rows;
 for(let c=1;c<=4;c++)for(let s=0;s<3;s++)for(let g=0;g<4;g++){
  const units=(g===0?41:g===1?29:g===2?19:11)+c*4+s*7+((c+g+s)%3)*3;
  const gross=units*(4+g*3),refund=(1+(c+2*s+g)%5)*(4+g*3);
  stores.push(['Cycle '+c,'Store '+'ABC'[s],['Paper','Tools','Lighting','Textiles'][g],units,gross,refund,gross-refund]);
 }
 function selection(id,filter,kind,invented,filterName){
  const sel=by(filter).value,cycle=by(id+'-cycle').value;
  return {rows:invented.filter(r=>(cycle==='all'||r[0]==='Cycle '+cycle)&&(sel==='all'||r[1]===kind+' '+sel)),label:(sel==='all'?'All fictional '+filterName:kind+' '+sel)+' · '+(cycle==='all'?'All four ordinal cycles':'Cycle '+cycle)};
 }
 function overview(id,metrics,charts){
  const root=by(id+'-overview');root.replaceChildren();
  const cards=document.createElement('div');cards.className='shuttle-overview-kpis';
  metrics.forEach(([label,,value])=>{const card=document.createElement('div'),l=document.createElement('span'),b=document.createElement('strong');l.textContent=label;b.textContent=value;card.append(l,b);cards.append(card)});
  root.append(cards);
  if(id==='district'){
const gaugeCard=cards.children[2],gaugeValue=Math.max(0,Math.min(100,parseFloat(metrics[2][2])||0));
gaugeCard.style.cssText='background:#edf6ff;border:1px solid #b7d7f4;border-radius:12px;';cards.children[0].style.alignSelf='start';cards.children[1].style.alignSelf='start';
const number=gaugeCard.querySelector('strong');number.style.cssText='display:block;color:#145eb8;font-size:clamp(2.4rem,4vw,3.7rem);line-height:1.05;';
const dial=document.createElement('div');dial.style.cssText='max-width:240px;margin:8px auto 0;';
dial.innerHTML='<svg viewBox="0 0 200 125" width="100%" aria-hidden="true"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#d0d9e2" stroke-width="12" stroke-linecap="round"/><path class="gauge-blue" d="M20 100 A80 80 0 0 1 180 100" pathLength="100" fill="none" stroke="#1b70cf" stroke-width="12" stroke-linecap="round" stroke-dasharray="0 100"/><line class="gauge-needle" x1="100" y1="100" x2="35" y2="100" stroke="#164b7d" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#164b7d"/><text x="13" y="120" fill="#425467" font-size="12">0</text><text x="170" y="120" fill="#425467" font-size="12">100</text></svg>';
gaugeCard.append(dial);const arc=dial.querySelector('.gauge-blue'),needle=dial.querySelector('.gauge-needle');needle.style.transformOrigin='100px 100px';needle.style.transformBox='view-box';
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){arc.style.transition='stroke-dasharray 1.4s ease-out';needle.style.transition='transform 1.4s ease-out';}
const setGauge=()=>{arc.style.strokeDasharray=gaugeValue+' 100';needle.style.transform='rotate('+(1.8*gaugeValue)+'deg)';};if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setGauge();}else if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();requestAnimationFrame(()=>requestAnimationFrame(setGauge));}},{threshold:0.1});observer.observe(dial);}else{requestAnimationFrame(()=>requestAnimationFrame(setGauge));}
}

  if(id==='store'){
   const hero=cards.children[0].querySelector('strong');
   hero.textContent=metrics[0][2].replace(/ credits$/,'');
   hero.style.cssText='display:block;color:#145eb0;font-size:clamp(2.4rem,4vw,3.7rem);line-height:1.05;letter-spacing:-.04em';
   const heroNote=document.createElement('small');heroNote.textContent='Gross credits minus refunds';heroNote.style.cssText='display:block;margin-top:8px;color:#526779';cards.children[0].append(heroNote);
   const share=Math.max(0,Math.min(100,parseFloat(metrics[2][2])||0)),grid=document.createElement('div');
   grid.setAttribute('aria-hidden','true');grid.style.cssText='display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;max-width:180px;margin:12px 0 8px;transform:perspective(450px) rotateX(8deg)';
   for(let k=0;k<100;k++){
    const tile=document.createElement('i'),fill=Math.max(0,Math.min(1,share-k))*100;
    tile.style.cssText='display:block;aspect-ratio:1;border-radius:3px;box-shadow:0 2px 0 #b9c9d8;background:linear-gradient(90deg,#e7783b '+fill+'%,#dce8f2 '+fill+'%)';
    grid.append(tile);
    if(fill && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)tile.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(0)'}],{duration:2400,delay:k*45,iterations:Infinity,easing:'ease-in-out'});
   }
   const key=document.createElement('small');key.textContent='100 tiles = gross credits; orange = refunded credits';key.style.cssText='display:block;color:#526779;line-height:1.35';
   cards.children[2].append(grid,key);
  }
  for(const [label,scene] of charts){const h=document.createElement('h4'),plot=document.createElement('div');h.textContent=label;plot.className='study-overview';root.append(h,plot);if(id==='store'&&label==='Net sales concentration'){
   const total=scene.points.reduce((sum,entry)=>sum+Math.max(0,entry.value),0);
   plot.style.cssText='background:#f5f9fc;border:1px solid #d6e5ef;border-radius:12px;padding:20px;';
   const caption=document.createElement('p');caption.textContent=total?'Share of selected net sales · circle area represents share':'No net sales in this selection';caption.style.cssText='margin:0;color:#455d72;font-size:0.85rem;';
   const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;justify-content:space-around;align-items:flex-end;gap:18px;padding:24px 0 8px;';
   const hues={Textiles:'#204f78',Lighting:'#306a94',Tools:'#467fad',Paper:'#5c91bb'};
   scene.points.forEach(entry=>{
    const share=total?Math.max(0,entry.value)/total:0,size=170*Math.sqrt(share);
    const item=document.createElement('div');item.style.cssText='min-width:108px;display:flex;flex-direction:column;align-items:center;gap:6px;';
    const bubble=document.createElement('div');bubble.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:50%;background:'+(hues[entry.label]||'#386e9b')+';box-shadow:0 0 0 6px #deebf5,0 8px 16px #1d4e7926;margin:6px;';
    const value=document.createElement('strong');value.textContent=(share*100).toFixed(1)+'%';value.style.cssText='color:#163c60;font-size:1.1rem;font-variant-numeric:tabular-nums;';
    const name=document.createElement('span');name.textContent=entry.label;name.style.cssText='color:#344e65;font-size:0.85rem;';
    item.append(bubble,value,name);row.append(item);
   });
   plot.append(caption,row);
  }else window.renderPortfolioChart(plot,scene,false)
  }
 }
 function store(){
  const {rows,label}=selection('store','store-filter','Store',stores,'stores'),gross=sum(rows,4),refunds=sum(rows,5),net=sum(rows,6),units=sum(rows,3),byGroup=groups(rows,2,r=>sum(r,6)).sort((a,b)=>b.value-a.value),byCycle=groups(rows,0,r=>sum(r,6)),byStore=groups(rows,1,r=>sum(r,6));
  const metrics=[['Net sales credits','Σ gross − Σ refunds',fmt(net)+' credits'],['Units sold','Σ units',fmt(units)],['Refund share','Σ refunds ÷ Σ gross × 100',fmt(100*refunds/gross)+'%']];
  window.reportFacts.store={selection:label,source:rows.length+' invented aggregate rows',columns:['Ordinal cycle','Fictional store','Generic product group','Units','Gross credits','Refund credits','Net credits'],rows,summary:{gross,refunds,net,units,byGroup,byCycle,byStore},metrics,steps:[['Generate fictional aggregates',stores.length+' rows'],['Apply store and cycle filters',rows.length+' rows'],['Sum components',fmt(gross)+' gross − '+fmt(refunds)+' refunded credits'],['Compare net',fmt(net)+' net credits']]};
  overview('store',metrics,[['Net sales by cycle',{chart:'blocks',points:byCycle,unit:'credits'}],['Net sales concentration',{chart:'pareto',points:byGroup,unit:'credits'}]]);
  document.dispatchEvent(new Event('reportfacts'));
 }
 function district(){
  const {rows,label}=selection('district','district-zone','Zone',districts,'zones'),requests=sum(rows,2),fulfilled=sum(rows,3),unmet=sum(rows,4),rate=100*fulfilled/requests,byZone=groups(rows,1,r=>sum(r,2)),byUnmet=groups(rows,1,r=>sum(r,4));
  const metrics=[['Requests','Σ requests',fmt(requests)],['Fulfilled','Σ fulfilled',fmt(fulfilled)],['Fulfillment rate','Σ fulfilled ÷ Σ requests × 100',fmt(rate)+'%']];
  window.reportFacts.district={selection:label,source:rows.length+' invented aggregate rows',columns:['Ordinal cycle','Fictional zone','Requests','Fulfilled','Unfulfilled'],rows,summary:{requests,fulfilled,unmet,rate,byZone,byUnmet},metrics,steps:[['Generate fictional aggregates',districts.length+' rows'],['Apply zone and cycle filters',rows.length+' rows'],['Count outcomes',fmt(fulfilled)+' fulfilled + '+fmt(unmet)+' unfulfilled'],['Weighted fulfillment',fmt(rate)+'%']]};
      overview('district',metrics,[['Requests by fictional district zone',{chart:'map',points:byZone,unit:'requests'}]]);
  document.dispatchEvent(new Event('reportfacts'));
 }
 for(const [id,filter,fn] of [['store','store-filter',store],['district','district-zone',district]]){
  by(filter).onchange=by(id+'-cycle').onchange=fn;by(id+'-reset').onclick=()=>{by(filter).value=by(id+'-cycle').value='all';fn()};fn();
 }
})();
