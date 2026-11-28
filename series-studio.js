'use strict';
const $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg';
const layer=document.body.dataset.series==='arithmetic';
const labs={ar:[7,4,8],geo:[48,.75,4]};
const fmt=x=>Number(x.toPrecision(6)).toLocaleString('en-GB',{maximumSignificantDigits:6});
function setupLab(){
 const ar=layer,[a,p,n]=labs[ar?'ar':'geo'];

 $('lab-title').textContent=ar?'Build an arithmetic series':'Build a geometric series';
 $('param-name').textContent=ar?'Common difference, d':'Common ratio, r';
 $('lab-prompt').textContent=ar?'Start with eight rows of seats. Hold the first term fixed and make the difference negative. At which step does the total begin to fall?':'Start with four strokes of a pump. Try ratios of ½, −½ and 1. Compare the paths of the individual terms and the accumulated total.';
 Object.assign($('param'),{min:ar?-10:-2,max:ar?10:2,step:ar?.5:.05});
 $('first').value=a;$('param').value=p;$('count').value=n;
 drawLab();
}
function drawLab(){
 const a=+$('first').value,p=+$('param').value,n=+$('count').value;
 labs[layer?'ar':'geo']=[a,p,n];
 $('aval').value=fmt(a);$('pval').value=fmt(p);$('nval').value=n;
 let term=a,sum=0;const rows=[];
 for(let j=1;j<=n;j++){sum+=term;rows.push([j,term,sum]);term=layer?term+p:term*p}
 const last=rows[n-1][1];
 $('sigma-upper').textContent=n-1;$('sigma-sum').textContent=fmt(sum);
 $('readings').innerHTML='<span>u<sub>'+(n-1)+'</sub> = '+fmt(last)+'</span><span>S<sub>'+n+'</sub> = '+fmt(sum)+'</span>';
 $('lab-note').textContent=layer?'Each new term changes by '+fmt(p)+'. Adding it to the previous total gives the next partial sum.':
 a===0?'All terms and partial sums are zero.':p===1?'With r = 1, every term equals the first: the total is n × u₀.':
 Math.abs(p)<1?'As more terms are added, the partial sums approach '+fmt(a/(1-p))+' (the limiting sum).':
 p===-1?'The terms alternate in sign; the partial sums alternate between the first term and zero.':'The terms grow in magnitude. The partial sums do not approach a finite limit.';
 $('value-rows').innerHTML=rows.map(row=>'<tr>'+row.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('');
 const plot=$('plot');plot.replaceChildren();
 function mark(tag,attrs,txt){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(txt!==undefined)el.textContent=txt;plot.append(el)}
 const vals=rows.flatMap(row=>row.slice(1)),lo=Math.min(0,...vals),hi=Math.max(0,...vals);
 const bottom=lo===hi?-1:lo,top=lo===hi?1:hi;
 const X=i=>n===1?272:68+i*410/(n-1),Y=v=>162-138*(v-bottom)/(top-bottom);
 for(const v of new Set([bottom,0,top])){mark('line',{x1:58,x2:486,y1:Y(v),y2:Y(v),stroke:v===0?'#738981':'#d6dfd5'});mark('text',{x:53,y:Y(v)+4,'text-anchor':'end',fill:'#485e5a','font-size':12},fmt(v))}
 for(const [col,colour] of [[2,'#a25c13'],[1,'#176e69']]){
  mark('polyline',{points:rows.map((row,i)=>X(i)+','+Y(row[col])).join(' '),fill:'none',stroke:colour,'stroke-width':2,'stroke-dasharray':col===2?'6 3':'none'});
  rows.forEach((row,i)=>{const x=X(i),y=Y(row[col]);if(col===2)mark('polygon',{points:[[x,y-6],[x+6,y],[x,y+6],[x-6,y]].join(' '),fill:colour});else mark('circle',{cx:x,cy:y,r:3.5,fill:colour})});
 }
 rows.forEach((row,i)=>mark('text',{x:X(i),y:183,'text-anchor':'middle','font-size':13},row[0]));
 mark('text',{x:272,y:205,'text-anchor':'middle','font-size':14},'Number of terms included');
}
for(const id of ['first','param','count'])$(id).addEventListener('input',drawLab);
function svg(tag,attrs,content){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(content!==undefined)el.textContent=content;$('drawing').append(el);return el}
function values(n){return layer?[2*n-1,n*n]:[64/2**(n-1),128*(1-2**(-n))]}
function render(){
 const n=Number($('step').value),max=layer?10:8;
 $('less').disabled=n===1;$('more').disabled=n===max;$('step-label').textContent=(layer?'Layers: ':'Pours: ')+n;
 $('drawing').replaceChildren();svg('title',{id:'drawing-title'},layer?'Triangular tile stack':'Volumes delivered in successive pours');
 svg('desc',{id:'drawing-desc'},layer?'A stack of '+n+' layers. Each layer adds one upright tile and one inverted tile to the count in the previous layer. The newest layer has a bold outline.':n+' successive pours. The first is 64 mL; each following bar is half the preceding height.');
 if(layer){
 const s=Math.min(88,282/(n*Math.sqrt(3)/2)),h=s*Math.sqrt(3)/2,top=(325-n*h)/2;
 for(let r=1;r<=n;r++){const y=top+(r-1)*h,l=250-r*s/2;for(let c=0;c<r;c++){
 const x=l+c*s,attrs={stroke:r===n?'#173f3c':'#81958a','stroke-width':r===n?2.4:1};
 svg('polygon',{...attrs,points:[[x,y+h],[x+s/2,y],[x+s,y+h]].join(' '),fill:r===n?'#df9e55':'#95c1b4'});
 if(c<r-1)svg('polygon',{...attrs,points:[[x+s/2,y],[x+1.5*s,y],[x+s,y+h]].join(' '),fill:r===n?'#fae6ca':'#e5eee5'});
 }}}
 else{
 const y0=250,base=55,dx=48;
 svg('path',{d:'M45 44V250H455',fill:'none',stroke:'#6a817a'});
 for(const [amount,y] of [[0,250],[32,154],[64,58]]){svg('text',{x:38,y:y+4,'text-anchor':'end',fill:'#405852','font-size':15},amount);if(amount)svg('path',{d:'M45 '+y+'H454',stroke:'#a7bbb1','stroke-dasharray':'3 5'})}
 svg('text',{x:18,y:30,fill:'#405852'},'mL');
 for(let i=0;i<n;i++){const height=192/2**i;svg('rect',{x:base+i*dx,y:y0-height,width:32,height,fill:i===n-1?'#bb7025':'#318178',stroke:'#33564e','stroke-width':1});svg('text',{x:base+i*dx+16,y:275,'text-anchor':'middle',fill:'#264640'},i+1)}
 svg('text',{x:248,y:307,'text-anchor':'middle',fill:'#405852'},'Pour number');
 }
 $('feedback').textContent='';$('term').value='';$('total').value='';
}
function initialise(){
 $('step').max=layer?10:8;
 $('plate').textContent=layer?'Figure 01 / Triangular tiles':'Figure 02 / Delivered volume';
 $('heading').textContent=layer?'One layer or the stack?':'One pour or the total?';
 $('caption').textContent=layer?'The outlined bottom layer is the latest term. Both orientations count as tiles.':'The first pour is 64 mL. Each new pour delivers half as much. The last bar marks the latest pour.';
 $('term-label').textContent=layer?'Tiles in the bottom layer':'Volume in the latest pour (mL)';
 $('total-label').textContent=layer?'Tiles in the whole stack':'Total volume poured (mL)';
 $('method').textContent=layer?'Number the layers from 1 at the top. Layer n has n upright tiles and n − 1 inverted tiles, so it adds 2n − 1 tiles. The sum of the first n odd numbers is n²: there are n terms and their mean is (1 + (2n − 1))/2 = n.':'At pour n there have been n − 1 halvings, so the term is 64 × (½)ⁿ⁻¹. The sum of the first n pours is 64(1 − (½)ⁿ)/(1 − ½) = 128(1 − (½)ⁿ) mL. The individual pours shrink, while their total approaches 128 mL.';
 $('notes').open=false;setupLab();render();
}
document.querySelector('.layout').id='experiment';
for(const link of document.querySelectorAll('.jump'))link.onclick=e=>{e.preventDefault();const lab=link.hash==='#lab';$(lab?'first':'step').focus({preventScroll:true});$(lab?'lab':'experiment').scrollIntoView({block:'start'})};

$('more').onclick=()=>{$('step').stepUp();render()};$('less').onclick=()=>{$('step').stepDown();render()};$('step').oninput=render;
function number(raw){const parts=raw.trim().split('/');if(parts.length>2||parts.some(s=>!/^\d+(?:\.\d+)?$/.test(s.trim())))return NaN;return Number(parts[0])/(parts.length===2?Number(parts[1]):1)}
$('form').onsubmit=e=>{e.preventDefault();const got=[$('term').value,$('total').value].map(number);
 if(!got.every(Number.isFinite)){$('feedback').textContent='Enter both quantities as numbers or fractions, for example 3/2.';return}
 const expected=values(+$('step').value),ok=got.map((x,i)=>Math.abs(x-expected[i])<1e-8);
 $('feedback').textContent=ok.every(Boolean)?'Both correct. Try the next step.':(ok[0]?'The term is correct. ':ok[1]?'The total is correct. ':'')+(ok[0]?'For the total, add every term up to this step.':layer?'For the term, count both tile orientations in the bottom layer.':'For the term, halve once between successive pours.');
};
$('reveal').onclick=()=>{const [a,b]=values(+$('step').value),unit=layer?' tiles':' mL';$('feedback').textContent='Latest term: '+a+unit+'. Total so far: '+b+unit+'.'};
initialise();
