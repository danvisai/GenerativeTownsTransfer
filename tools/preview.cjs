const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url');
require('fs').mkdirSync('tmp',{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>console.log('error',e));page.on('console',m=>console.log(m.text().slice(0,140)));
 await page.goto(pathToFileURL(path.resolve('demo/index.html')).href);
 await page.screenshot({path:'tmp/first.png'});
 await page.click('#district');await page.screenshot({path:'tmp/town.png'});
 await page.setViewportSize({width:390,height:844});
 await page.click('#focus');await page.screenshot({path:'tmp/mobile.png'});
 }finally{await b.close()}
})()
