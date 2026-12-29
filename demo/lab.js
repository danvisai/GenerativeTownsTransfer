// A synchronized scrubber over the author's actual seven-arm experiment.
const runs={
  L:{height:18,values:[1,.866,.751,.755,.750,1,.989]},
  U:{height:26,values:[1,.839,.736,.807,.783,.819,.956]}
};
const methods=['Extrusion','Height · mode','Height · median','Slope trained','Typed program','Nearest neighbor','A2 · latent set'];
const crops=[[2,23,256,226],[262,25,256,225],[522,25,256,225],[2,280,256,144],[262,280,256,144],[522,280,256,144],[2,445,256,91]];
let run='U',frameNumber=20;
$('lab').onclick=()=>{
  modal('One footprint, seven methods',`
  <p>Scrub the original experiment to compare rooflines. The values show 3D overlap with the input extrusion. A score of 1 means the volume stayed the same. These examples have no ground truth.</p>
  <div class="row"><div id="run" class="seg"><button id="uRun">U · 26 m</button><button id="lRun">L · 18 m</button></div><span id="labMeta">Recorded outputs</span></div>
  <div id="examples"></div>
  <div class="row"><label for="scrub">Camera position</label><output id="frameNo" for="scrub"></output></div>
  <input id="scrub" type="range" min="0" max="48" step="1">
  <div class="actions"><button class="primary" id="transfer">Try the one-wing challenge</button><button class="tint" id="evidence">Research results</button></div>
  <p>Replace the selected parcel with a simplified version of this plan. Use local geometry controls to match the typed program’s recorded overlap by editing only the west wing. Can two different roofs earn the same score?</p>`,'lab');
  const examples=$('examples');
  methods.forEach((title,i)=>{
    const fig=document.createElement('figure');
    fig.innerHTML='<figcaption>'+title+'<span></span></figcaption><canvas role="img" aria-label="'+title+' recorded 3D view" width="256" height="188"></canvas>';
    examples.append(fig)
  });
  const eighth=document.createElement('div');
  eighth.className='ask';eighth.innerHTML='<strong>Look closely</strong><p>Which roof would you keep? Which would you change?</p>';examples.append(eighth);
  let last;
  function show(){
    choose('run',run==='U'?0:1);
    $('frameNo').textContent=(frameNumber+1)+' / 49';
    $('scrub').value=frameNumber;$('scrub').style.setProperty('--progress',frameNumber/48*100+'%');
    const img=last=new Image();
    img.onload=()=>{
      if(last!==img)return;
      examples.querySelectorAll('canvas').forEach((c,i)=>{
        const ctx=c.getContext('2d'),[x,y,w,h]=crops[i];
        ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
        let k=Math.min(1,188/h);
        ctx.drawImage(img,x,y,w,h,(256-w*k)/2,(188-h*k)/2,w*k,h*k);
        c.parentNode.querySelector('span').textContent='Input IoU  '+runs[run].values[i].toFixed(3);
      })
    };
    img.onerror=()=>{$('labMeta').textContent='Missing archive frame'};
    img.src=recordedFrame(run+frameNumber)
  }
  $('scrub').oninput=e=>{frameNumber=+e.target.value;show()};
  let drag;
  examples.onpointerdown=e=>{drag={x:e.clientX,start:frameNumber};examples.setPointerCapture(e.pointerId)};
  examples.onpointermove=e=>{if(!drag)return;frameNumber=Math.min(48,Math.max(0,drag.start+Math.round((e.clientX-drag.x)*48/examples.offsetWidth)));show()};
  examples.onpointerup=examples.onpointercancel=()=>drag=null;
  $('uRun').onclick=()=>{run='U';frameNumber=20;show()};
  $('lRun').onclick=()=>{run='L';frameNumber=0;show()};
  function transfer(goal=runs[run].values[4],manual=false){
    $('dialog').close();
    $('drawing').hidden=true;
    edit(()=>{
      let b=building();b.type=run;b.mask=Town.mask(run);
      b.parts=b.parts.map(()=>({h:runs[run].height,roof:0,rise:3}));
      scope=0;challenge={key:run,goal,manual,height:runs[run].height};
      base=structuredClone(b);scopeBase=structuredClone(b);
    });
    frame('focus')
  }
  $('transfer').onclick=()=>transfer();
  $('evidence').onclick=()=>{
    $('dialog').close();
    modal('What was measured?',`
      <p>The project poster reports these results on 411 held-out buildings that need carving, excluding 303 already-flat cases. Here the reference is the real building.</p>
      <table><thead><tr><th>Method</th><th>3D IoU</th><th>Missing ≥ 15%</th></tr></thead><tbody><tr><td>Extrusion</td><td>0.8125</td><td>0%</td></tr><tr><td>Retrieval</td><td>0.8355</td><td>15.82%</td></tr><tr><td>Height field</td><td>0.8948</td><td>2.68%</td></tr></tbody></table>
      <p>Fitting four operations to the known target yielded 0.9826 IoU. That is a recovery result. Generating from just the footprint and height is a different task.</p>
      <p>The research scores do not evaluate visitor edits or the simplified editor. Model lab replays synchronized views captured in the project’s arm comparison.</p>
      <div class="actions"><button id="returnLab" class="primary">Back to lab</button><button id="fresh" class="tint">Use a new run</button><a href="https://danvisai.github.io/SDFusion/" target="_blank" rel="noopener">Project page ↗</a></div>`);
    $('returnLab').onclick=()=>{$('dialog').close();$('lab').click()}
    $('fresh').onclick=()=>{
      $('dialog').close();
      modal('Use a new model score',`
        <p>This optional route requires the original SDFusion town service running separately. It uses a score you enter from that service.</p>
        <p>In <a href="http://127.0.0.1:8767/arms" target="_blank" rel="noopener">the local comparison tool ↗</a> or <a href="https://huggingface.co/spaces/danvisimhadri/GenerativeTowns" target="_blank" rel="noopener">your private Space ↗</a>, choose the ${run} footprint at ${runs[run].height} m. Generate the arms, then copy the typed program’s “vs input” value.</p>
        <p>This replaces the current parcel with the simplified ${run} block. Only the score transfers. No model weights or private data are requested.</p>
        <form id="handoff"><label for="goal">Measured input IoU</label>
        <input id="goal" required type="number" step="any" min="0" max="1" placeholder="0 to 1">
        <p role="alert" id="limit"></p><div class="actions"><button class="primary">Start challenge</button><button id="goBack" type="button">Use recordings</button></div></form>`);
      $('goBack').onclick=()=>{$('dialog').close();$('lab').click()};
      $('handoff').onsubmit=e=>{
        e.preventDefault();
        const goal=$('goal').valueAsNumber;
        const candidate={mask:Town.mask(run),parts:[3,runs[run].height,runs[run].height].map(h=>({h,roof:0,rise:0}))};
        const floor=Town.overlap(candidate,runs[run].height);
        if(!Number.isFinite(goal)||goal<floor-.02||goal>1){
          $('limit').textContent='One west-wing edit cannot reach this target. The minimum overlap is '+floor.toFixed(3)+'. Try the recorded challenge instead.';return;
        }
        transfer(goal,true)
      };
    };
  };
  show()
};
