// Capture the working, offline exhibit at 1920 x 1080 using local Chrome.
const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
const folder='tmp/movie';
fs.mkdirSync(folder,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,reducedMotion:'reduce',offline:true});
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>console.error(e));
 await p.goto(pathToFileURL(path.resolve('demo/index.html')).href);
 await p.waitForSelector('#loading',{state:'hidden'});
 const click=sel=>p.click(sel);
 await p.screenshot({path:'submission/Riverside.png'});
 await p.addStyleTag({content:`
  *{transition:none!important}
  #pointer{pointer-events:none;position:fixed;width:24px;height:24px;border:3px solid white;outline:2px solid #b93c18;background:#fb602a6e;border-radius:50%;z-index:10000;transform:translate(-50%,-50%);box-shadow:0 2px 7px #29383860}
  #slate{position:fixed;z-index:5000;inset:0;display:flex;align-items:center;pointer-events:none;background:linear-gradient(90deg,#0e3837 0%,#0e3837f5 28%,#0e3837aa 45%,transparent 70%);color:white;padding:72px;letter-spacing:-.5px}
  #slate h2{font-size:63px;max-width:620px;font-weight:650;line-height:1.06;letter-spacing:-2.4px}
  #slate p{font-size:24px;line-height:1.35;margin-top:28px;max-width:500px}
  #slate b{font-size:15px;letter-spacing:3px;color:#ffab7b;display:block;margin-bottom:22px}
  body.card header,body.card aside,body.card .floating{visibility:hidden}
  body.card header{position:absolute}body.card main{height:100vh}
  dialog.lab{padding:14px 22px}dialog.lab #examples{margin:7px 0}
  #examples canvas{height:97px}
  #reference{display:block;padding:3px}#reference canvas{height:66px}#reference figcaption{font-size:11px}
  #challenge p{font-size:12px}
 `});
 await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<div id="pointer" hidden></div><div id="slate" hidden></div>'));
 let n=0,out=[],sec=0,srt=[],script=[];
 function code(t){
   let ms=Math.round(t*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0')
 }
 function cue(d,s){srt.push((srt.length+1)+'\n'+code(sec)+' --> '+code(sec+d-.04)+'\n'+s+'\n');script.push(code(sec).slice(0,8)+'   '+s.replaceAll('\n',' '))}
 async function snap(d,sel,ratio=.5){
   await p.evaluate(({sel,ratio})=>{
     const e=document.getElementById('pointer');
     e.hidden=!sel;
     (document.querySelector('dialog[open]')||document.body).append(e);
     if(sel){const b=document.querySelector(sel).getBoundingClientRect();e.style.left=b.left+b.width*ratio+'px';e.style.top=b.top+b.height*.5+'px'}
   },{sel,ratio});
   const k='shot'+String(n++).padStart(3,'0')+'.png';
   await p.screenshot({path:folder+'/'+k});
   out.push("file '"+k+"'\nduration "+d.toFixed(5));sec+=d;
 }
 async function title(label,head,text){
  await p.evaluate(([l,h,s])=>{
   document.body.classList.toggle('card',!!h);
   const el=document.getElementById('slate');el.hidden=!h;
   el.innerHTML='<div><b>'+l+'</b><h2>'+h+'</h2><p>'+s+'</p></div>';
   dispatchEvent(new Event('resize'))
  },[label,head,text])
 }
 async function slide(selector,val){
   await p.evaluate(([id,v])=>{
     const el=document.querySelector(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
   },[selector,val])
 }
 async function step(sel,d,caption){if(caption)cue(d,caption);await click(sel);await snap(d,sel)}
 cue(5,'[Silent walkthrough] Generative Towns\nCan different roofs earn the same score?');
 await title('GENERATIVE TOWNS  /  RIVERSIDE','Can different roofs<br>earn the same score?','A two-minute design challenge for one visitor.');await snap(5);
 await title('','','');
 await step('#district',4,'The visitor picks a building in a town\nwith six editable parcels.');
 await step('#focus',4,'Market Hall has a U-shaped footprint\nand three pitched roofs.');
 await click('#lab');await p.waitForFunction(()=>document.querySelector('figcaption span').textContent.includes('1.000'));
 cue(5,'Model lab replays seven recorded methods\non one 26-metre U-shaped input.');
 await snap(5);
 cue(5,'Scrubbing rotates the recorded views together.\nThe methods produce different rooflines.');
 for(let i=21;i<=40;i++){
  await slide('#scrub',i);
  await p.waitForFunction(v=>Array.from(document.images).every(i=>i.complete)&&document.querySelector('#scrub').value==v,i);
  await snap(.2,'#scrub',i/48)
 }
 await snap(1);
 cue(6,'The typed program scores 0.783 against\nthe input block. This is not accuracy.');
 await slide('#scrub',20);await snap(6,'#examples figure:nth-child(5) figcaption',.87);
 await step('#transfer',5,'The challenge starts with a simplified\nflat plan at the same height.');
 cue(5,'Only the west wing can change.\nThe visitor lowers it from 26 to 13 metres.');
 for(let h=25;h>=13;h--){await slide('#height',h);await snap(.2,'#height',(h-3)/27)}
 await p.dispatchEvent('#height','change');await snap(2.4,'#height',10/27);
 assert.equal(await p.textContent('#score'),'0.786');
 cue(5,'The flat wing scores 0.786. The target\nis 0.783, with a tolerance of 0.020.');await snap(5,'#score',.02);
 await step('#compare',3,'Before the edit, all three wings\nare 26 metres tall.');
 await step('#after',4,'Afterward, 27 cells have changed.\nZero changed outside the west wing.');
 await click('#closeDiff');await step('#roofs button:nth-child(2)',3,'Now the visitor adds a gabled roof.');
 cue(5,'A 12-metre wall and a 2-metre roof rise\ngive the same 0.786 overlap.');
 await slide('#height',12);await p.dispatchEvent('#height','change');await slide('#rise',2);await p.dispatchEvent('#rise','change');
 await snap(5,'#rise',2/6);assert.equal(await p.textContent('#score'),'0.786');
 await step('#late',4,'Golden hour changes the shadows.\nWhich roof would you keep?');
 await click('#quit');await click('#day');await step('#save',4,'Visitors can save the town, a building\nmesh, or an image of the scene.');
 await click('#close');await click('#reset');await step('#confirm',3,'Reset restores the town for the next visitor.');
 cue(5,'Two different designs matched the score.\nThe visitor decides what matters.');
 await title('GENERATIVE TOWNS  /  RIVERSIDE','One score.<br>Two different roofs.','What would you keep, and why?');await snap(5);
 out.push(out.at(-1).split('\n')[0]);
 fs.writeFileSync(folder+'/frames.txt',out.join('\n')+'\n');
 fs.writeFileSync('submission/Walkthrough.srt',srt.join('\n'));
 fs.writeFileSync('submission/Transcript.txt','Generative Towns — Riverside\nSilent walkthrough with visual descriptions.\n\n'+script.join('\n\n')+'\n');
 console.log('Captured frames',n,'seconds',sec)
 }finally{await browser.close()}
})();
