const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require('playwright');
const out='submission',paper='submission/ACM-source';
fs.mkdirSync(paper,{recursive:true});fs.mkdirSync('output/pdf',{recursive:true});
const title='Generative Towns: Can Two Different Roofs Earn the Same Score?';
const authors=['Danvi Simhadri','Jeffery Kesselman','Nandhini Giri'];
const abstract='How much control does a designer have when a generator has already proposed a building? Generative Towns invites visitors to compare seven recorded approaches to building massing, then match one prediction’s volume overlap by changing only one wing of a simplified building. A live editor shows the effect of each change on the roofline, the overlap score, and the cells outside the chosen region. A flat wing and a pitched wing can reach the same score while producing different silhouettes and shadows. Visitors decide which to keep and explain what the number leaves out. The two-minute experience brings a question about human control in generative design to a public, shared screen. Recorded predictions and live geometric edits run offline.';
const keys='interactive 3D modeling, generative design, human–AI interaction, edit locality';
const content=[
[
 ['h','A designer’s decision'],
 ['p','A designer sees an attractive proposal for a market hall but wants a lower roof next to its courtyard. A single overlap score cannot specify where to remove volume. If a tool regenerates the building, the designer must inspect the other wings again. Our exhibit asks visitors to make this decision themselves. Which parts would they protect, and what evidence would persuade them that those parts stayed put?'],
 ['p','The interaction draws on two ideas. Interfaces for AI-assisted work should let people correct outcomes efficiently [1]. Shape programs can expose individual decisions for later editing [2]. We combine a deliberately restricted edit with an explicit check of its spatial extent. A second visitor watching the screen can challenge the first visitor’s choice without having to learn a modeling package.'],
 ['fig','Riverside.png','The Riverside editor. A visitor chooses a building, isolates one region, and adjusts wall height, roof form, and roof rise.','An orange U-shaped Market Hall faces a street near a river and yellow bridge. A control panel shows a 9 metre wall, gabled roof and 3 metre rise. Neighbors appear in neutral colors.'],
],
[
 ['h','From model comparison to a design challenge'],
 ['p','The facilitator opens Model lab and asks which roof the visitor would keep. Dragging one control moves seven recorded views together. The same input appears as a straight extrusion, two decodes of a height predictor, a slope-trained prediction, a typed program, a retrieved example and a latent-set prediction. An L-shaped plan and a U-shaped plan offer different starting points. These are recorded project outputs [3, 4]. The two input plans have no reference building.'],
 ['p','The visitor takes the U-shaped challenge. The model’s typed program has a recorded three-dimensional intersection over union (IoU) of 0.783 with the initial extruded block. The editor starts a simplified U-shaped block at the same 26 m height. Only the west wing is unlocked. The visitor can lower a wall, change the roof, and adjust the rise. A meter reports overlap against this new block. Coming within 0.020 of the recorded score meets the challenge. The tolerance is a design choice for whole-metre controls.'],
 ['fig','Two-roofs.png','Two solutions to the same challenge. Both have input IoU 0.786 to three decimal places. The visitor can compare each with the starting block.','Two views of the same courtyard building. Its west wing has a flat roof on a 13 metre wall at left and a gable with 2 metre rise on a 12 metre wall at right. Other wings remain at 26 metres.'],
 ['h','Why both answers work'],
 ['p','The U has 63 occupied cells, of which 27 form the west wing. Lowering that wing from 26 m to 13 m removes half the volume of 27 cells. The fraction remaining is 1 minus (27 divided by 126), or approximately 0.786. A symmetric gable rising 2 m above a 12 m wall has the same average height of 13 m. Both designs lie inside the initial envelope, so both have the same IoU. Their skylines differ. The facilitator changes the lighting and asks which roof the visitor prefers and why.'],
 ['p','The reference matters. Overlap with the input measures how much the proposal departs from a block. It cannot establish resemblance to an unknown real building. The paired designs make that limitation visible even to someone encountering IoU for the first time.']
],
[
 ['h','What runs live'],
 ['p','The editor represents each of six parcels by a 9 by 9 occupancy grid with 2 m cells. Three vertical strips of the plan store independent wall heights, roof forms and rises. The renderer tessellates each occupied cell into eight roof triangles. To compute IoU, the editor integrates each triangle’s height below the original height cap and divides the total common volume by the union volume. Facades, trees, roads and lighting supply visual context and do not enter this calculation.'],
 ['p','The comparison control recalls the state at region selection. For each cell it compares nine roof elevations, including the corners and center. The counter reports changes inside and outside the selected strip. For the example in Figure 2, 27 cells change and zero outside cells change. This is a check of the editor’s sampled heights. It does not verify arbitrary mesh topology, structural safety or the locality of a learned generator. Outside the challenge, visitors can draw footprints and export an editable town or a single massing mesh.'],
 ['h','Relationship to earlier work'],
 ['p','The MIG 2026 poster program lists the earlier Generative Towns work on editable building massing from footprints [3]. The project compares several representations and generation methods [4]. This demonstration adds a constrained design task, synchronized inspection of recorded results, an outside-region check and the equal-score example. It transfers the recorded scalar target and a simplified footprint. It does not transfer a predicted operation sequence or run new neural inference. The contribution is an interaction for interrogating a model comparison. We make no claim of measured learning or usability gains.'],
 ['h','Exhibition and access'],
 ['p','One visitor operates a laptop while the presenter and a waiting visitor follow the mirrored display. We budget 30 seconds for comparison, 60 seconds for editing and 30 seconds for discussion and reset. We cap each turn at five minutes. The presenter can drive the controls at a visitor’s direction. Keyboard controls, numeric feedback and before-and-after states supplement color. The exhibit needs no network or sound. No participant responses are recorded.'],
 ['h','Implementation and AI assistance'],
 ['p','OpenAI Codex assisted in designing and implementing the Riverside interface, generating automated checks, and drafting this text, diagrams and walkthrough from project materials. The model comparisons are from the earlier project. The numerical example follows directly from the geometry above.']
]];
const refs=[
 ['Saleema Amershi, Dan Weld, Mihaela Vorvoreanu, Adam Fourney, Besmira Nushi, Penny Collisson, Jina Suh, Shamsi Iqbal, Paul N. Bennett, Kori Inkpen, Jaime Teevan, Ruth Kikin-Gil, and Eric Horvitz. 2019. Guidelines for Human-AI Interaction. In Proceedings of CHI 2019, 1–13.','https://doi.org/10.1145/3290605.3300233'],
 ['R. Kenny Jones, Theresa Barton, Xianghao Xu, Kai Wang, Ellen Jiang, Paul Guerrero, Niloy J. Mitra, and Daniel Ritchie. 2020. ShapeAssembly: Learning to Generate Programs for 3D Shape Structure Synthesis. ACM Transactions on Graphics 39, 6.','https://doi.org/10.1145/3414685.3417812'],
 ['Danvi Simhadri, Jeffery Kesselman, and Nandhini Giri. 2026. Generative Towns: Editable 3D Building Massing from Footprints via Typed Carving Programs. MIG 2026 poster session. Conference program, poster 2.','https://mail.sgmig.hosting.acm.org/2026/program.htm'],
 ['Danvi Simhadri. Generative Towns. SDFusion project repository. Accessed December 28, 2026.','https://github.com/danvisai/SDFusion']
];
const tex=t=>t.replaceAll('’',"'").replaceAll('–','--').replace(/\[(\d)\]/g,'\\cite{ref$1}');
const bs=String.fromCharCode(92);
let source=String.raw`% REVIEW DRAFT. Confirm the author list, contacts, affiliations, prior publications,
% contributor approval and AI disclosure. Compile twice with acmart and check PDF accessibility.
\documentclass[manuscript,review]{acmart}
\setcopyright{none}
\settopmatter{printacmref=false}
\renewcommand\footnotetextcopyrightpermission[1]{}
\begin{document}
\title{${title}}
`;
authors.forEach((a,i)=>{
 source+=String.raw`\author{${a}}
\affiliation{\institution{Purdue University}\department{Department of Computer Graphics Technology}\city{West Lafayette}\state{Indiana}\country{USA}}
`+(i===0?'\\email{dsimhadr@purdue.edu}\n':'% TODO confirm contact email for '+a+'\n')
});
source+=String.raw`\begin{abstract}
${tex(abstract)}
\end{abstract}
\keywords{${tex(keys)}}
\maketitle
`;
for(let row of content.flat()){
 let [type,text,caption,alt]=row;
 if(type==='p')source+=tex(text)+'\n\n';
 if(type==='h')source+=bs+'section{'+tex(text)+'}\n';
 if(type==='fig')source+=String.raw`
\begin{figure}[htbp]
\centering
\includegraphics[width=0.94\linewidth]{${text}}
\caption{${tex(caption)}}
\Description{${tex(alt)}}
\end{figure}
`;
}
source+=bs+'begin{thebibliography}{4}\n'+refs.map(([ref,url],i)=>bs+'bibitem{ref'+(i+1)+'} '+tex(ref)+' '+bs+'url{'+url+'}').join('\n')+'\n'+bs+'end{thebibliography}\n'+bs+'end{document}\n';
fs.writeFileSync(paper+'/main.tex',source);
fs.writeFileSync(out+'/Abstract.txt',abstract+'\n');
console.log('abstract words',abstract.split(/\s+/).length);
const url=f=>pathToFileURL(path.resolve(f)).href;
const header=i=>'<header><span>GENERATIVE TOWNS</span><span>CHI 2027 &nbsp; / &nbsp; INTERACTIVE DEMOS &nbsp; / &nbsp; DRAFT '+i+'</span></header>';
let num=0;
let preview=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Generative Towns | Proposal preview</title>
<style>@page{size:letter;margin:0}*{box-sizing:border-box}body{margin:0;font:15px/1.365 Georgia,serif;color:#182d2b}article{width:816px;padding:46px 62px 29px;break-after:page}article:last-child{break-after:auto}header{border-bottom:1px solid #b4c4bf;padding-bottom:11px;display:flex;justify-content:space-between;font:bold 11px 'Segoe UI',sans-serif;letter-spacing:1.5px;color:#4b665d;margin-bottom:20px}
p{margin:8px 0}article:first-child img{max-height:234px}h1,h2,figcaption,small,.credit,.warn{font-family:'Segoe UI',sans-serif}h1{font-size:32px;line-height:1.09;letter-spacing:-1.1px;color:#123f39;margin:0 0 12px}h2{font-size:20px;margin:14px 0 3px;color:#13483f;letter-spacing:-.45px}figure{margin:16px 0 10px;text-align:center}img{width:100%;max-height:273px;object-fit:contain}figcaption{font-size:13px;text-align:left;color:#344b45}small,.credit{font-size:14px}.warn{background:#f8f1df;font-size:13px;padding:10px;color:#654916}a{color:#125849;overflow-wrap:break-word}li{padding:0 0 14px 8px}</style></head><body>`;
content.forEach((rows,i)=>{
 preview+='<article>'+header(i+1);
 if(!i)preview+='<h1>'+title+'</h1><div class="credit">'+authors.join(' &nbsp; · &nbsp; ')+' &nbsp; / &nbsp; Purdue University</div><p class="warn">Provisional byline and contacts. Reading copy only. Compile the ACM source for review.</p><h2>Abstract</h2><p>'+abstract+'</p><small>Keywords &nbsp; '+keys+'</small>';
 for(const [t,s,c,a] of rows){
   if(t==='h')preview+='<h2>'+s+'</h2>';
   else if(t==='p')preview+='<p>'+s+'</p>';
   else preview+='<figure><img src="'+url(paper+'/'+s)+'" alt="'+a+'"><figcaption><b>Figure '+(++num)+'.</b> '+c+'</figcaption></figure>';
 }
 preview+='</article>';
});
preview+='<article>'+header(4)+'<h2>References</h2><ol>'+refs.map(([ref,link])=>'<li>'+ref+' <a href="'+link+'">'+link+'</a></li>').join('')+'</ol></article></body></html>';
fs.writeFileSync('tmp/proposal.html',preview);
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1600,height:814},deviceScaleFactor:1});
 fs.copyFileSync(out+'/Riverside.png',paper+'/Riverside.png');
 await p.setContent(`<style>body{margin:0;background:white;font-family:Segoe UI,Arial;display:flex;gap:16px}section{width:792px;overflow:hidden}img{position:relative;left:-720px;top:-220px}div{height:708px;overflow:hidden}h1{font-size:30px;margin:0;background:#164e46;color:white;padding:25px 22px;height:106px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between}span{font-size:24px;font-weight:400}</style>`+
 [[41,'Flat · 13 m'],[45,'Gable · 12 m + 2 m']].map(([n,s])=>'<section><div><img src="data:image/png;base64,'+fs.readFileSync('tmp/movie/shot0'+n+'.png').toString('base64')+'"></div><h1>'+s+' <span>Input IoU 0.786</span></h1></section>').join(''));
 await p.screenshot({path:paper+'/Two-roofs.png'});
 await p.setViewportSize({width:816,height:1056});
 for(const [input,name] of [['tools/floor.html','Floor-plan'],['tmp/proposal.html','Proposal-preview']]){
  await p.goto(url(input));
  await p.emulateMedia({media:'print'});
  console.log(name,await p.evaluate(()=>[document.body.offsetHeight,...Array.from(document.querySelectorAll('article')).map(e=>e.offsetHeight)]));
  await p.pdf({path:'output/pdf/'+name+'.pdf',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true});
 }
 }finally{await browser.close()}
})();

