'use strict';
(() => {
  const list=document.getElementById('article-list');
  const node=(tag,cls='',copy='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=copy;return el};
  const percentage=v=>Number((100*v).toFixed(1))+'%';
  function explainer(item,i){
    const card=node('article','story-card'),copy=node('div'),heading=node('h3','',item.title);
    heading.id='article-heading-'+i;card.setAttribute('aria-labelledby',heading.id);
    const notes=node('details');
    notes.append(node('summary','','How the calculation works'),node('p','','The simple average gives each batch equal weight. Add its two percentages and divide by two. For the combined share, add all folded shapes, then divide by the total number of shapes. Each individual shape has equal weight.'));
    copy.append(node('p','kicker','Illustrative explainer · Fictional scenario and data'),heading,node('p','',item.intro),notes);
    const fig=node('figure'),status=node('p'),controls=node('div','story-controls'),label=node('label'),input=node('input'),reset=node('button','','Reset');
    status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
    input.type='range';input.min=100;input.max=900;input.step=100;input.value=item.initial;
    label.append(node('span','',item.names[0]+' in batch'),input);
    const simple=(item.rates[0]+item.rates[1])/200;
    function bar(name,colour){
      const row=node('div','article-row'),cap=node('div'),value=node('b'),track=node('div','article-track'),fill=node('i');
      track.setAttribute('aria-hidden','true');fill.style.background=colour;
      cap.append(node('span','',name),value);track.append(fill);row.append(cap,track);fig.append(row);
      return v=>{value.textContent=percentage(v);fill.style.width=(v*100)+'%'};
    }
    fig.append(node('figcaption','','Share of folded shapes · 0–100%'));
    const showMean=bar('Equal weight per batch','#655595'),showCombined=bar('Equal weight per shape','#0d3967');
    controls.append(label,reset);fig.append(status,controls);
    const example=node('p');copy.insertBefore(example,notes);
    function update(){
      const a=Number(input.value),b=item.fixed;
      const folded=a*item.rates[0]/100+b*item.rates[1]/100;
      const share=folded/(a+b);
      showMean(simple);showCombined(share);
      example.textContent='Of the '+a+' '+item.names[0].toLowerCase()+', '+item.rates[0]+'% are folded. Of the '+b+' '+item.names[1].toLowerCase()+', '+item.rates[1]+'% are folded.';
      const delta=Number((100*(share-simple)).toFixed(1));
      status.textContent=folded+' of '+(a+b)+' shapes are folded ('+percentage(share)+'). '+(delta===0?'The batches are the same size, so the two answers agree.':'The combined share is '+Math.abs(delta)+' percentage points '+(delta>0?'higher':'lower')+' because the larger batch carries more weight.');
      input.setAttribute('aria-valuetext',a+' '+item.names[0].toLowerCase()+', combined share '+percentage(share));
    }
    input.oninput=update;reset.onclick=()=>{input.value=item.initial;update()};update();card.append(copy,fig);list.append(card);
  }
  visualArticles.forEach((item,i)=>{
    if(item.kind==='weighted')explainer(item,i);
    if(item.kind==='link'){
      const article=node('article','story-card'),copy=node('div'),a=node('a','textlink',item.linkText||'Read article');
      a.href=item.href;copy.append(node('p','kicker',item.label),node('h3','',item.title),node('p','',item.intro));article.append(copy,a);list.append(article);
    }
  });
})();

(() => {
  // NYC Open Data borough outline with invented zone positions and counts. No map tiles or real observations.
  const el=key=>document.getElementById('hex-'+key);
  const canvas=el('map'),g=canvas.getContext('2d'),pin=el('pin');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,exp,sqrt,round}=Math;
  const {land,anchors,points}=window.portfolioCity,deg=PI/180;
  const cells=anchors.map(([x,y],i)=>({x,y,value:points[i].value,index:i}));
  const maxValue=Math.max(...cells.map(c=>c.value));
  const peak=cells.reduce((p,c)=>p.value>=c.value?p:c).index;
  const slider=el('index'),turn=el('angle'),rotate=el('run'),top=el('top');
  let selected=peak,angle=25,overhead=false,spin=false,raf=0,last=null,drag=null,faces=[];
  const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
  function shade(value,k=1){
    const v=value/maxValue;
    const rgb=v<.42?mix([205,222,240],[68,126,190],v/.42):mix([68,126,190],[20,55,99],(v-.42)/.58);
    return 'rgb('+rgb.map(n=>round(n*k)).join(',')+')';
  }
  function polygon(pts,fill,stroke,width){
    g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=fill;g.fill();
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  function render(){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(!w||!h)return;
    const d=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==round(w*d)||canvas.height!==round(h*d)){canvas.width=round(w*d);canvas.height=round(h*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';
    const a=angle*deg,tilt=overhead?1:.59,scale=Math.min(w/42,(h-28)/(overhead?42:31));
    const midX=w*.5,midY=overhead?h*.5:h*.57;
    const grid=cells.map(c=>({...c,u:c.x*cos(a)-c.y*sin(a),v:c.x*sin(a)+c.y*cos(a)})).sort((one,two)=>one.v-two.v);
    const offsets=Array.from({length:6},(_,i)=>[1.0*cos(a+(30+60*i)*deg),1.0*sin(a+(30+60*i)*deg)]);
    const project=(u,v,z)=>[midX+scale*u,midY+scale*(tilt*v-z)];
    const mapPoint=(x,y,z=0)=>project(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z);
    const base=[[-14,-14],[14,-14],[14,14],[-14,14]];
    if(!overhead)polygon(base.map(([x,y])=>mapPoint(x,y,-.65)),'#66798d','#586c80',1);
    polygon(base.map(([x,y])=>mapPoint(x,y)),'#b3c6da','#8fa0b2',.65);
    // Simplified real NYC borough land outlines; no invented roads or bridges.
    for(const shape of land)polygon(shape.map(([x,y])=>mapPoint(x,y,.05)),'#e3e7ed','#879db0',.9);
    faces=[];let anchor;
    for(const cell of grid){
      const z=overhead?0:.15+cell.value/maxValue*4.3;
      const foot=offsets.map(([x,y])=>project(cell.u+x,cell.v+y,0));
      const cap=offsets.map(([x,y])=>project(cell.u+x,cell.v+y,z));
      const chosen=cell.index===selected;
      if(!overhead)for(let i=0;i<6;i++){
        const j=(i+1)%6;
        if(offsets[i][0]<=offsets[j][0])continue;
        const wall=[foot[i],foot[j],cap[j],cap[i]];
        const shine=.76-.16*(offsets[i][0]+offsets[j][0])/1.65;
        polygon(wall,chosen?(shine>.76?'#e99d36':'#ae6220'):shade(cell.value,shine),'rgba(20,55,99,.17)',.5);
        faces.push({index:cell.index,pts:wall});
      }
      polygon(cap,chosen?'#ffd67a':shade(cell.value),chosen?'#52331a':'rgba(254,255,255,.7)',chosen?1.6:.7);
      faces.push({index:cell.index,pts:cap});
      if(chosen)anchor=project(cell.u,cell.v,z);
    }
    const [px,py]=anchor,half=pin.offsetWidth/2+3;
    const tx=clamp(px,half,w-half),ty=Math.max(pin.offsetHeight+3,py-Math.min(42,h*.11));
    pin.style.left=tx+'px';pin.style.top=ty+'px';
    g.beginPath();g.moveTo(tx,ty);g.lineTo(px,py);g.strokeStyle='#17232f';g.lineWidth=1.4;g.stroke();
    g.beginPath();g.arc(px,py,4.2,0,PI*2);g.fillStyle='#ffdb83';g.fill();g.strokeStyle='#17232f';g.lineWidth=2;g.stroke();
  }
  function stop(){
    spin=false;last=null;cancelAnimationFrame(raf);rotate.dataset.active='false';rotate.textContent=motion.matches?'Rotate 30°':'Rotate';rotate.setAttribute('aria-label',motion.matches?'Rotate city view 30 degrees':'Start rotating city view');
  }
  function setAngle(v){
    angle=(v%360+360)%360;turn.value=round(angle)%360;turn.setAttribute('aria-valuetext',turn.value+' degrees');render();
  }
  function tick(t){
    if(!spin)return;
    if(last===null)last=t;
    if(t-last>=30){setAngle(angle+Math.min(t-last,90)*.009);last=t}
    raf=requestAnimationFrame(tick);
  }
  const dataButtons=[];
  function select(i){
    selected=clamp(i,0,cells.length-1);
    const c=cells[selected];
    pin.innerHTML='Zone '+(selected+1)+' · <b>'+c.value+' requests</b>';
    el('output').textContent='Zone '+(selected+1)+' · '+c.value+' fictional requests';
    slider.max=cells.length;slider.value=selected+1;
    slider.setAttribute('aria-valuetext','Zone '+(selected+1)+' of '+cells.length+', '+c.value+' fictional requests');
    dataButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    render();
  }
  function setTop(v){
    overhead=v;top.dataset.active=String(v);top.textContent=v?'3D view':'Top view';
    el('help').textContent=v?'New York City, top view. Darker markers show more fictional requests. Select a zone or use the slider.':'New York City borough outlines, fictional request counts across all four cycles. Drag or use controls; taller, darker columns indicate more requests.';
    canvas.setAttribute('aria-label',v?'Top view of New York City with invented request counts. Exact data follows.':'3D map of New York City with six fictional sample zones; heights represent total invented requests. Exact data follows.');
    setAngle(v?0:25);
  }
  function inside(pts,x,y){
    let hit=false;
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [ax,ay]=pts[i],[bx,by]=pts[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)hit=!hit;
    }
    return hit;
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    stop();drag={start:e.clientX,y:e.clientY,angle,moved:false};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.start;
    if(Math.abs(dx)>4||Math.abs(e.clientY-drag.y)>5)drag.moved=true;
    if(drag.moved)setAngle(drag.angle+dx*.55);
  };
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    if(!drag.moved){
      const rect=canvas.getBoundingClientRect();
      for(let i=faces.length-1;i>=0;i--){
        if(inside(faces[i].pts,e.clientX-rect.left,e.clientY-rect.top)){select(faces[i].index);break}
      }
    }
    drag=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
  rotate.onclick=()=>{
    if(spin)return stop();
    if(motion.matches){setAngle(angle+30);return}
    spin=true;rotate.dataset.active='true';rotate.textContent='Pause';rotate.setAttribute('aria-label','Pause city rotation');raf=requestAnimationFrame(tick);
  };
  top.onclick=()=>{stop();setTop(!overhead)};
  el('reset').onclick=()=>{stop();setTop(false);select(peak)};
  el('peak').onclick=()=>{stop();select(peak)};
  turn.oninput=()=>{stop();setAngle(+turn.value)};
  slider.oninput=()=>{stop();select(+slider.value-1)};
  function table(){
    const make=(tag,copy='')=>{const n=document.createElement(tag);n.textContent=copy;return n};
    const t=make('table');t.append(make('caption','All four fictional cycles · invented requests by zone'));
    const body=make('tbody');let tr;
    for(const c of cells){
      tr=make('tr');const label=make('th','Zone '+(c.index+1));label.scope='row';tr.append(label);body.append(tr);
      const td=make('td'),b=make('button',String(c.value));b.type='button';
      b.setAttribute('aria-label','Zone '+(c.index+1)+', '+c.value+' fictional requests');
      b.onclick=()=>{stop();select(c.index)};
      b.tabIndex=c.index===peak?0:-1;
      b.onkeydown=e=>{
        const next={ArrowLeft:c.index-1,ArrowRight:c.index+1,Home:0,End:cells.length-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();const destination=dataButtons[clamp(next,0,cells.length-1)];destination.focus();
      };
      b.onfocus=()=>dataButtons.forEach(btn=>btn.tabIndex=btn===b?0:-1);
      dataButtons.push(b);td.append(b);tr.append(td);
    }
    t.append(body);el('data').append(t);
  }
  table();select(peak);setTop(false);stop();
  // Default rotation only for users who have not requested reduced motion.
  if(!motion.matches&&!document.hidden)rotate.click();
  el('details').ontoggle=()=>{if(el('details').open)stop()};
  new ResizeObserver(render).observe(canvas);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  motion.addEventListener('change',()=>stop());
  let homeVisited=false;
  document.addEventListener('portfolio-view-change',e=>{
    if(e.detail.view!=='main'){stop();return}
    if(!homeVisited&&!spin&&!motion.matches&&!document.hidden)rotate.click();
    homeVisited=true;render();
  });
})();
