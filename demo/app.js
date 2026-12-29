'use strict';
const $=id=>document.getElementById(id);
const recordedFrame=key=>typeof archiveFrames==='undefined'?'records/'+key+'.webp':archiveFrames[key];
const paths={
 lab:'M4 4h7v7H4z M14 4h6v7h-6z M4 14h7v6H4z M14 14h6v6h-6z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.4 2.6Q12 12 12 14 M12 17h.01',
 undo:'M4 11h10a6 6 0 0 1 0 12 M4 11l6-6 M4 11l6 6',
 redo:'M20 11H10a6 6 0 0 0 0 12 M20 11l-6-6 M20 11l-6 6',
 save:'M12 2v13m-5-5 5 5 5-5 M4 15v5h16v-5',
 reset:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',
 forward:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',close:'M6 6l12 12 M18 6 6 18',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4',
 sunset:'M2 17h20M5 20h14 M6 15a6 6 0 1 1 12 0 M12 2v3M3 6l2 2 M21 6l-2 2 M1 13h2m18 0h2',
 full:'M9 4H4v5 M15 4h5v5 M9 20H4v-5 M15 20h5v-5',plus:'M12 4v16 M4 12h16',minus:'M4 12h16',
 home:'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6',
 compare:'M12 2v20 M9 5H3v14h6 M15 5h6v14h-6',
 district:'M2 21V9h6v12 M8 21V3h8v18M16 11h6v10H2 M11 6h2m-2 4h2m-2 4h2',
 focus:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
 plan:'M3 4h18v16H3z M10 4v5m0 5v6 M10 11h11',draw:'M4 16 16 4l4 4L8 20l-5 1z M14 6l4 4'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const svg=(d,solid=false)=>'<svg aria-hidden="true" viewBox="0 0 32 26" stroke="currentColor" fill="'+(solid?'currentColor':'none')+'" stroke-width="1.7" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const shapes=['I','L','U','O','custom'];
const silhouettes=['M5 5h22v16H5z','M5 3h22v7H13v13H5z','M5 3h22v20h-7V10h-8v13H5z'];
const roofIcons=['M3 21V9h26v12M2 21h28','M3 21V12L16 4l13 8v9M2 21h28M3 12h26','M3 21V12l7-7h12l7 7v9M2 21h28M3 12h26','M3 21V13l26-9v17M2 21h28M3 13h26'];
function choices(id,titles,icons,onClick){
  titles.forEach((name,i)=>{
    const b=document.createElement('button');
    b.innerHTML=(icons[i]||'')+name;b.onclick=()=>onClick(i);$(id).append(b)
  })
}
const mark=(btn,v)=>{btn.classList.toggle('active',v);btn.setAttribute('aria-pressed',String(v))};
const choose=(id,index)=>Array.from($(id).children).forEach((btn,i)=>mark(btn,i===index));
let town=Town.start(),current=0,scope=-1,mode='focus',historyBack=[],historyNext=[],comparison=false,base=structuredClone(town[0]),scopeBase=structuredClone(base);
let pending=null,paint=null,toastTimer,challenge=null;
const building=()=>town[current];
const snapshot=()=>structuredClone({town,current,scope,challenge,base,scopeBase});
function begin(){if(!pending)pending=snapshot()}
function end(){
  if(pending&&JSON.stringify(pending.town)!==JSON.stringify(town)){
    historyBack.push(pending);if(historyBack.length>80)historyBack.shift();historyNext=[];
  }
  pending=null;buttons()
}
function edit(fn){begin();fn();end();refresh()}
function buttons(){$('undo').disabled=!historyBack.length;$('redo').disabled=!historyNext.length}
function travel(stack,other){
  end();if(!stack.length)return;
  other.push(snapshot());
  const prevIndex=current,was=challenge,item=stack.pop();
  ({town,current,scope,challenge,base,scopeBase}=item);
  $('drawing').hidden=true;refresh();if(current!==prevIndex||was?.key!==challenge?.key)frame('focus')
}
function frame(v,instant=false){
  mode=v;for(const id of ['district','focus','plan'])mark($(id),v===id);
  viewport.frame(v,instant)
}
function move(id){
  end();current=id;scope=-1;challenge=null;
  base=structuredClone(building());scopeBase=structuredClone(base);
  $('drawing').hidden=true;refresh();frame('focus')
}
function notice(message){
  $('toast').textContent=message;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000)
}
function applyPart(key,value){
  building().parts.forEach((p,i)=>{if(scope<0||scope===i)p[key]=value});
}
function value(key){
  const p=building().parts;
  if(scope>=0)return p[scope][key];
  return p.every(item=>item[key]===p[0][key])?p[0][key]:null
}
function compare(show,original=false){
  comparison=show;$('diff').hidden=!show;
  const diff=Town.compare(building(),scopeBase,scope);
  $('diffText').textContent=diff.changed+' cells changed'+(scope>=0?' · '+diff.outside+' outside':'');
  mark($('before'),original);mark($('after'),!original);
  const data=town.slice();if(original)data[current]=scopeBase;
  showChallenge(data[current]);
  viewport.build(data,current,scope);
  $('compare').innerHTML=icon('compare')+(show?'End comparison':'Compare changes');
}
function refresh(){
  const b=building();
  $('parcel').textContent='Parcel 0'+(current+1)+' / 06';$('name').textContent=Town.names[current];
  const diff=Town.compare(b,scopeBase,scope);
  $('area').textContent=diff.area+' m²';
  $('regionStatus').textContent=scope<0?'':diff.outside+' changed elsewhere';
  $('note').textContent=diff.changed?diff.changed+' cells changed'+(scope<0?' since selection.':' · '+diff.outside+' outside this wing.'):(scope<0?'Choose a wing to edit it independently.':'Adjust the height or roof of this wing.');
  choose('shapes',b.type==='custom'?3:shapes.indexOf(b.type));choose('roofs',value('roof'));choose('regions',scope+1);
  for(const btn of $('shapes').children)btn.disabled=!!challenge;
  $('regions').children[0].disabled=!!challenge;
  for(let i=0;i<3;i++)$('regions').children[i+1].disabled=!!challenge||!b.mask.some((m,k)=>m&&Town.region(k%9)===i);
  for(const key of ['height','rise']){
    let v=value(key==='height'?'h':'rise'),input=$(key);
    input.value=v??b.parts[0][key==='height'?'h':'rise'];
    $(key+'Out').textContent=v===null?'Mixed':v+' m';
    input.style.setProperty('--progress',100*(input.value-input.min)/(input.max-input.min)+'%');
    input.disabled=key==='rise'&&value('roof')===0;
    if(input.disabled)$('riseOut').textContent='—'
  }
  Array.from($('grid').children).forEach((btn,i)=>mark(btn,!!b.mask[i]));
  buttons();compare(false)
}
function showChallenge(b){
  $('challenge').hidden=!challenge;
  if(!challenge)return;
  const {goal,height}=challenge,score=Town.overlap(b,height);
  const ref=$('reference').firstElementChild;
  $('reference').hidden=!!challenge.manual;
  if(!challenge.manual&&ref.dataset.key!==challenge.key){
    const key=ref.dataset.key=challenge.key,img=new Image();
    img.onload=()=>{if(ref.dataset.key===key)ref.getContext('2d').drawImage(img,262,280,256,143,0,0,256,143)};
    img.src=recordedFrame(key+(key==='U'?20:0))
  }
  const win=Math.abs(score-goal)<=.02;
  $('aim').textContent='Change only the west wing. Aim for '+goal.toFixed(3)+' ± 0.020'+(challenge.manual?' (manually entered target).':', the typed program’s score.');
  $('fill').style.width=100*score+'%';
  $('meter').lastElementChild.style.left=100*goal+'%';
  $('score').textContent=score.toFixed(3);
  $('feedback').textContent=win?'Matched! Compare the two shapes.':score>goal?'Try lowering the wall.':b.parts[0].h>height?'Bring the wall closer to the original height.':'Try raising the wall.';
  $('challenge').classList.toggle('won',win)
}
$('quit').onclick=()=>{challenge=null;scope=-1;scopeBase=structuredClone(base);refresh()};
function focusRegion(i){
  scope=i;scopeBase=structuredClone(building());
  if(scope===-1)scopeBase=structuredClone(base);
  refresh()
}
choices('regions',['All','West','Core','East'],[],i=>focusRegion(i-1));
choices('roofs',Town.profiles,roofIcons.map(d=>svg(d)),i=>edit(()=>{applyPart('roof',i);if(i&&value('rise')===0)applyPart('rise',3)}));
choices('shapes',['Block','L-shape','U-shape','Draw'],[...silhouettes.map(d=>svg(d,true)),icon('draw')],i=>{
  scope=-1;scopeBase=structuredClone(base);
  $('drawing').hidden=i!==3;
  if(i===3){frame('plan');refresh();choose('shapes',3);return}
  edit(()=>{building().type=shapes[i];building().mask=Town.mask(shapes[i])});
  if(mode==='plan')frame('focus')
});
function draw(n,v){
  if(!Number.isInteger(n)||n<0||n>=81||building().mask[n]===v)return;
  if(!v&&building().mask.reduce((a,b)=>a+b)===1){notice('Keep at least one cell.');return}
  scope=-1;building().type='custom';building().mask[n]=v;refresh();
}
for(let i=0;i<81;i++){
  let btn=document.createElement('button');btn.dataset.index=i;
  btn.ariaLabel='Column '+(i%9+1)+', row '+(Math.floor(i/9)+1);
  btn.onclick=e=>{if(!e.detail)edit(()=>draw(i,1-building().mask[i]))};
  btn.onpointerdown=e=>{begin();paint=1-building().mask[i];draw(i,paint);e.preventDefault()};
  $('grid').append(btn)
}
$('grid').onpointermove=e=>{if(paint!==null)draw(Number(document.elementFromPoint(e.clientX,e.clientY)?.dataset.index),paint)};
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{if(paint!==null){paint=null;end()}});
$('done').onclick=()=>{$('drawing').hidden=true;refresh();frame('focus')};
for(const key of ['height','rise']){
  const el=$(key);
  el.oninput=()=>{begin();applyPart(key==='height'?'h':'rise',+el.value);refresh()};
  el.onchange=end;
}
$('prev').onclick=()=>move((current+5)%6);$('next').onclick=()=>move((current+1)%6);
$('compare').onclick=()=>compare(!comparison,!comparison);$('before').onclick=()=>compare(true,true);
$('after').onclick=()=>compare(true);$('closeDiff').onclick=()=>compare(false);
$('undo').onclick=()=>travel(historyBack,historyNext);$('redo').onclick=()=>travel(historyNext,historyBack);
$('plus').onclick=()=>viewport.zoom(.82);$('minus').onclick=()=>viewport.zoom(1.22);
$('home').onclick=()=>frame('focus');
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Use the browser’s full-screen command.')}};
function lighting(dusk){mark($('day'),!dusk);mark($('late'),dusk);viewport.light(dusk)}
$('day').onclick=()=>lighting(false);$('late').onclick=()=>lighting(true);
for(let id of ['district','focus','plan'])$(id).onclick=()=>frame(id);
document.addEventListener('keydown',e=>{
  if($('dialog').open)return;
  if(e.key==='Escape'){if(comparison)compare(false);else if(!$('drawing').hidden)$('done').click()}
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();$(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo').click()
  }
});
function modal(title,body,kind=''){
  $('dialog').className=kind;
  $('body').innerHTML='<div class="eyebrow">Generative Towns</div><h1>'+title+'</h1>'+body;
  $('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog')&&(e.clientX<$('dialog').getBoundingClientRect().left||e.clientX>$('dialog').getBoundingClientRect().right))$('dialog').close()};
$('help').onclick=()=>modal('Make room for light',`
  <p>Try lowering the west wing of Market Hall to 5 m while keeping the rest of the skyline intact.</p>
  <h2>1. Choose a building</h2><p>Select a parcel with the arrows, or switch to Town and click a building. Drag the scene to orbit. Use the wheel to zoom.</p>
  <h2>2. Shape one wing</h2><p>Select West, Core or East. Each covers a third of the plan from left to right. Set wall height and roof form, then switch to golden hour to see how the shadows change.</p>
  <h2>3. Compare the result</h2><p>Compare changes switches between the start of this selection and your edit. The counter checks the 3D surface at nine samples per cell. Footprint changes affect the full plan.</p>
  <p>The live editor uses geometric rules. Model lab contains recorded predictions from the project. Trees, windows and streets are illustrative.</p>
  <p>Use Tab and Enter for controls. Focus the scene and use the arrow keys and + / − to move. Ctrl+Z undoes an edit.</p>`);
$('reset').onclick=()=>{
  modal('Reset the town?',`<p>This restores all six parcels and clears the edit history. Export your design first if you want to keep it.</p><div class="actions"><button class="tint" id="cancel">Keep editing</button><button class="primary" id="confirm">Reset town</button></div>`);
  $('cancel').onclick=()=>$('dialog').close();
  $('confirm').onclick=()=>{town=Town.start();historyBack=[];historyNext=[];pending=null;move(0);lighting(false);$('dialog').close()}
};
function download(name,content,type){
  const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
  let a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function exportOBJ(){
  const p=District.building(building(),false,-1,false).solid.p;
  let vertices=new Map(),faces=[];
  for(let i=0;i<p.length;i+=9){
    let f=[];
    for(let j=0;j<9;j+=3){
      const k=p.slice(i+j,i+j+3).map(n=>Math.round(n*1e5)/1e5).join(' ');
      if(!vertices.has(k))vertices.set(k,vertices.size+1);f.push(vertices.get(k))
    }
    if(new Set(f).size===3)faces.push('f '+f.join(' '))
  }
  download('parcel-0'+(current+1)+'.obj',['# Generative Towns, metres, Y up',...Array.from(vertices.keys(),v=>'v '+v),...faces].join('\n'),'text/plain')
}
$('save').onclick=()=>{
  if(comparison)compare(false);
  modal('Take your design',`<p>Save all six editable parcels, a massing mesh of ${Town.names[current]}, or a clean view of the district.</p>
  <div class="actions"><button class="primary" id="json">Town JSON</button><button class="tint" id="obj">Parcel OBJ</button><button class="tint" id="png">Scene PNG</button></div>
  <h2>Resume a design</h2><p>Open a town JSON from this editor. This replaces the current layout and can be undone.</p><input type="file" aria-label="Import a town" id="file" accept=".json,application/json"><p role="alert" id="fileErr"></p>`);
  $('json').onclick=()=>download('riverside.json',JSON.stringify({schema:'riverside-1',town},null,2),'application/json');
  $('obj').onclick=exportOBJ;
  $('png').onclick=()=>{viewport.render();viewport.canvas.toBlob(b=>download('riverside.png',b))};
  $('file').onchange=async e=>{
    try{
      const file=e.target.files[0];if(!file)return;
      if(file.size>100000)throw Error();
      let data=JSON.parse(await file.text());if(data.schema!=='riverside-1')throw Error();
      Town.validate(data.town);
      edit(()=>town=data.town);move(0);$('dialog').close();notice('Town loaded')
    }catch{$('fileErr').textContent='Choose a valid Riverside JSON under 100 KB.'}
  }
};
let viewport;
try{
  viewport=createView($('scene'),move);refresh();frame('focus',true);lighting(false);$('loading').hidden=true
}catch(error){$('loading').textContent='3D unavailable. Open in Chrome or Edge with graphics acceleration enabled.';console.error(error)}
