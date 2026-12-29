const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
const T=require('../demo/engine.js');
let count=0;
for(const b of T.start())for(const r of [0,1,2])for(let roof=0;roof<4;roof++)for(let h=3;h<=30;h++){
 let test=structuredClone(b);test.parts[r]={h,roof,rise:5};
 assert.equal(T.compare(test,b,r).outside,0);
 const ov=T.overlap(test,18);assert(ov>0&&ov<=1);count++;
}
console.log(count,'locality cases passed.');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 page.setDefaultTimeout(7000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const click=s=>page.click(s),shot=name=>page.screenshot({path:'tmp/'+name+'.png'});
 fs.mkdirSync('tmp',{recursive:true});
 await page.goto(pathToFileURL(path.resolve(process.argv[2]||'demo/index.html')).href);
 await page.waitForSelector('#loading',{state:'hidden'});
 await click('#lab');await page.waitForFunction(()=>document.querySelector('#frameNo').textContent.includes('21')&&document.querySelector('figcaption span').textContent.includes('1.000'));
 await shot('lab');
 await click('#evidence');await click('#returnLab');await click('#lRun');await click('#transfer');
 await page.focus('#height');await page.keyboard.press('Home');
 for(let i=3;i<9;i++)await page.keyboard.press('ArrowRight');
 assert.equal(await page.locator('#challenge').getAttribute('class'),'won');
 await click('#quit');await click('#lab');await click('#uRun');await click('#transfer');
 await page.focus('#height');await page.keyboard.press('End');
 for(let i=30;i>13;i--)await page.keyboard.press('ArrowLeft');
 assert.equal(await page.textContent('#score'),'0.786');await shot('won');
 await click('#compare');assert.equal(await page.textContent('#score'),'1.000');
 await click('#after');assert.equal(await page.textContent('#score'),'0.786');
 await shot('after');await click('#closeDiff');await click('#undo');assert.equal(await page.inputValue('#height'),'14');
 await click('#redo');assert.equal(await page.inputValue('#height'),'13');
 await click('#quit');await click('#next');await click('#prev');
 await click('#shapes button:nth-child(4)');await click('#grid button:nth-child(42)');await click('#done');
 await click('#roofs button:nth-child(3)');await click('#regions button:nth-child(4)');await click('#late');
 await click('#save');
 for(const id of ['json','obj','png']){
  const [d]=await Promise.all([page.waitForEvent('download'),click('#'+id)]);
  const file='tmp/test.'+id;await d.saveAs(file);assert(fs.statSync(file).size>300);
  if(id==='json')T.validate(JSON.parse(fs.readFileSync(file)).town)
 }
 await page.setInputFiles('#file','tmp/test.json');await page.waitForSelector('#dialog',{state:'hidden'});
 await click('#reset');await click('#confirm');assert.equal(await page.inputValue('#height'),'9');
 await click('#lab');await click('#evidence');await click('#fresh');
 await page.fill('#goal','0.1');await page.press('#goal','Enter');assert((await page.textContent('#limit')).includes('minimum'));
 await page.fill('#goal','0.795');await page.press('#goal','Enter');
 assert((await page.textContent('#aim')).includes('manually entered'));
 assert(await page.locator('#reference').isHidden());
 await click('#reset');await click('#confirm');
 await page.setViewportSize({width:1366,height:768});await shot('laptop');
 await click('#lab');await shot('lab-laptop');await page.keyboard.press('Escape');
 await page.setViewportSize({width:390,height:844});await click('#lab');await click('#transfer');await shot('mobilechallenge');
 await click('#quit');await click('#district');await click('#plan');await click('#focus');
 assert.deepEqual(errors,[]);console.log('Offline browser checks passed');
 }finally{await browser.close()}
})()
