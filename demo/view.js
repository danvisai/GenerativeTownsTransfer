function createView(host,select){
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 const canvas=renderer.domElement;
 host.appendChild(canvas);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const world=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,480);
 const sun=new THREE.DirectionalLight(0xfff1d5,2.15);
 const sky=new THREE.HemisphereLight(0xfffeee,0xeadcc9,1.72);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{near:1,far:180,left:-51,right:51,top:51,bottom:-51});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;
 world.add(sky,sun,sun.target,District.landscape());
 const plots=Town.positions.map(([x,z],i)=>{let p=new THREE.Group();p.position.set(x,0,z);p.userData.id=i;world.add(p);return p});
 let model=[],active=0,late=false,view='focus',prev=[],anim=null;
 function dispose(o){o.geometry.dispose();o.material.dispose()}
 const corner=new District.Batch();
 for(let x of [-1,1])for(let z of [-1,1]){
   corner.box(9.49*x,.02,8.53*z,.18,.06,2.1,0xf2692e);
   corner.box(8.53*x,.02,9.49*z,2.1,.06,.18,0xf2692e)
 }
 const marker=corner.mesh(false);world.add(marker);
 function build(data,id,scope){
   model=data;active=id;
   plots.forEach((group,i)=>{
     const key=JSON.stringify([data[i],i===id,i===id?scope:-1]);
     if(prev[i]===key)return;
     prev[i]=key;
     group.children.forEach(dispose);group.clear();
     const {solid,facade}=District.building(data[i],i===id,scope);
     const m=solid.mesh();m.userData.id=i;
     group.add(m,facade.mesh())
   });
   marker.position.copy(plots[id].position);render()
 }
 const state={x:0,y:5,z:0,az:.57,el:.69,size:54};
 let W,H,offset;
 function render(){
   const {x,y,z,az,el,size}=state;
   const factor=Math.max(1,(H/(W-offset))*.98),h=size*factor,w=h*W/H;
   cam.left=-w*(1+offset/W)/2;cam.right=cam.left+w;cam.top=h/2;cam.bottom=-h/2;
   cam.position.set(x+135*Math.cos(el)*Math.sin(az),y+135*Math.sin(el),z+135*Math.cos(el)*Math.cos(az));
   cam.lookAt(x,y,z);cam.updateProjectionMatrix();
   sun.target.position.set(x,0,z);sun.position.set(x-39,late?20:56,z+24);
   renderer.render(world,cam);
 }
 function light(dusk){
   late=dusk;
   sky.color.setHex(late?0xffe8d4:0xfffeee);sky.groundColor.setHex(late?0xad9ea5:0xe0d9cb);sky.intensity=late?1.42:1.7;
   sun.color.setHex(late?0xffb266:0xfff2df);sun.intensity=late?2.85:2.04;
   const fog=late?0xffd2ad:0xdfe9e6;
   world.background=new THREE.Color(fog);world.fog=new THREE.Fog(fog,145,214);render()
 }
 function resize(){
   W=host.clientWidth;H=host.clientHeight;
   offset=innerWidth>760?document.querySelector('aside').getBoundingClientRect().right:0;
   renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(W,H,false);render()
 }
 function frame(mode,immediate=false){
   view=mode;
   const [x,z]=Town.positions[active],height=Math.max(...model[active].parts.map(p=>p.h+(p.roof===0?0:p.rise)));
   const to=mode==='district'?{x:0,y:5,z:13,az:.43,el:.84,size:99}:
     mode==='plan'?{x,y:0,z,az:0,el:Math.PI/2-.0001,size:35}:
       {x,y:height*.36,z,az:.57,el:.69,size:Math.max(46,28+height*1.4)};
   const from={...state};cancelAnimationFrame(anim);
   if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){Object.assign(state,to);render();return}
   const start=performance.now();
   to.az=state.az+Math.atan2(Math.sin(to.az-state.az),Math.cos(to.az-state.az));
   function tick(now){
     const t=Math.max(0,Math.min(1,(now-start)/540)),e=t*t*(3-2*t);
     for(const key in to)state[key]=from[key]+(to[key]-from[key])*e;
     render();if(t<1)anim=requestAnimationFrame(tick)
   }
   anim=requestAnimationFrame(tick)
 }
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function zoom(delta){cancelAnimationFrame(anim);state.size=clamp(state.size*delta,18,126);render()}
 function turn(dx,dy){cancelAnimationFrame(anim);state.az-=dx;state.el=clamp(state.el+dy,.18,1.57);render()}
 const ray=new THREE.Raycaster();
 function hit(e){
   const b=canvas.getBoundingClientRect();
   ray.setFromCamera(new THREE.Vector2(2*(e.clientX-b.left)/W-1,1-2*(e.clientY-b.top)/H),cam);
   return ray.intersectObjects(plots.map(p=>p.children[0]),false)[0]?.object.userData.id
 }
 let drag=null;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:0}};
 canvas.onpointermove=e=>{
   if(!drag)return;
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.hypot(dx,dy);
   drag.x=e.clientX;drag.y=e.clientY;
   if(drag.moved>3)turn(dx*.008,dy*.006)
 };
 canvas.onpointerup=e=>{if(drag&&drag.moved<5){let id=hit(e);if(id!==undefined)select(id)}drag=null};
 canvas.onpointercancel=()=>drag=null;
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0012,-.4,.4)))},{passive:false});
 host.onkeydown=e=>{
   const actions={ArrowLeft:()=>turn(.14,0),ArrowRight:()=>turn(-.14,0),ArrowUp:()=>turn(0,.1),ArrowDown:()=>turn(0,-.1),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.17)};
   if(actions[e.key]){e.preventDefault();actions[e.key]()}
 };
 addEventListener('resize',resize);
 resize();light(false);
 return {build,frame,light,zoom,render,canvas}
}

