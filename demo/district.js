/* Generative Towns • an original, metre-scale riverside district. */
const District=(()=>{
 const {positions,at,elevation,region}=Town;
 let seed=73;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const palette=new Map();
 function rgb(hex){
   if(!palette.has(hex))palette.set(hex,new THREE.Color(hex).toArray());
   return palette.get(hex)
 }
 const facets=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
 class Batch {
   constructor(){this.p=[];this.c=[]}
   tri(a,b,c,hex){
     this.p.push(...a,...b,...c);const col=rgb(hex);this.c.push(...col,...col,...col)
   }
   quad(a,b,c,d,hex){this.tri(a,b,c,hex);this.tri(a,c,d,hex)}
   box(x,y,z,w,h,d,col){
     let l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2,t=y+h;
     const v=[[l,y,k],[r,y,k],[r,t,k],[l,t,k],[l,y,f],[r,y,f],[r,t,f],[l,t,f]];
     for(const [a,b,c,e] of facets)this.quad(v[a],v[b],v[c],v[e],col)
   }
   rod(a,b,r,col){
     const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),dir=w.clone().sub(v).normalize();
     const n=dir.clone().cross(Math.abs(dir.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).normalize().multiplyScalar(r);
     const t=n.clone().cross(dir).normalize().multiplyScalar(r);
     const pt=(o,i,j)=>o.clone().addScaledVector(n,i).addScaledVector(t,j).toArray();
     const p=[];
     for(const o of [v,w])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(pt(o,i,j));
     for(const [i,j,k,l] of facets)this.quad(p[i],p[j],p[k],p[l],col)
   }
   mesh(shadow=true){
     const g=new THREE.BufferGeometry();
     g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
     g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeVertexNormals();
     const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,side:THREE.DoubleSide}));
     m.castShadow=shadow;m.receiveShadow=true;return m;
   }
 }
 const white=0xfff4db,glass=0x507076,stone=0xe6d8bb;
 function building(b,selected,focus,detail=true){
   const g=new Batch(),t=new Batch();
   const trim=selected?0xffdfac:0xfff8e6;
   for(let z=0;z<9;z++)for(let x=0;x<9;x++){
     if(!at(b,x,z))continue;
     let r=region(x),p=b.parts[r],hi=selected&&(focus<0||focus===r),h=p.h;
     const wall=hi?0xff9655:selected?0xf5c49a:0xf7edda;
     const roof=hi?0xdf5127:selected?0xc88466:0x809499;
     const P=(u,v)=>[2*(x+u)-9,elevation(b,x,z,u,v),2*(z+v)-9];
     for(let u=0;u<1;u+=.5)for(let v=0;v<1;v+=.5){
       let a=P(u,v),c=P(u+.5,v+.5),d=P(u+.5,v),e=P(u,v+.5);
       if(a[1]+c[1]>=d[1]+e[1])g.quad(a,e,c,d,roof);
       else g.quad(e,c,d,a,roof);
     }
     g.quad([x*2-9,0,z*2-9],[x*2-7,0,z*2-9],[x*2-7,0,z*2-7],[x*2-9,0,z*2-7],wall);
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
       let nx=x+dx,nz=z+dz,neighbor=at(b,nx,nz);
       if(neighbor&&region(nx)===r)continue;
       let cx=x*2-8+dx,cz=z*2-8+dz;
       for(let j=0;j<2;j++){
         const edge=k=>[(1+dx+dz*(k-1))/2,(1+dz-dx*(k-1))/2];
         const top=k=>P(...edge(k));
         const low=k=>{let [u,v]=edge(k);return [top(k)[0],elevation(b,nx,nz,u-dx,v-dz),top(k)[2]]};
         let a=top(j),c=top(j+1),d=low(j),e=low(j+1);
         if(a[1]>d[1]+1e-6||c[1]>e[1]+1e-6){
           const da=a[1]-d[1],dc=c[1]-e[1];
           if(da*dc<0){
             const f=da/(da-dc),cut=a.map((n,i)=>n+f*(c[i]-n));
             if(da>0)g.tri(d,cut,a,wall);else g.tri(c,cut,e,wall)
           } else g.quad(d,e,c,a,wall);
         }
         if(detail&&!neighbor)t.rod(a,c,.078,trim);
       }
       if(!detail||neighbor)continue;
       const band=(y,w,ht,d,col,offset=0)=>t.box(cx+dx*d*.38+dz*offset,y,cz+dz*d*.38-dx*offset,dx?d:w,ht,dx?w:d,col);
       band(0,2,.32,.13,hi?0xb14c2b:0xbdb3a1);
       band(h-.32,2,.16,.22,trim);
       const levels=Math.max(1,Math.round(h/3.2)),unit=h/levels;
       for(let k=0;k<levels;k++){
         let base=unit*k+(k===0?.23:.64);
         let len=unit-(k===0?.9:1.34);
         band(base,1.29,len,.09,k===0?0x34535a:0x4b6b73);
         band(base,0.073,len,.12,trim);
         band(base+len*.73,1.3,.072,.13,trim);
         band(base-.08,1.46,.115,.25,trim);
         if(!k)band(base+len+.04,1.95,.15,.68,hi?0xffe3aa:0x497c7a);
       }
     }
   }
   return {solid:g,facade:t};
 }
 const leafGeo=new THREE.DodecahedronGeometry(1,0).attributes.position;
 function landscape(){
   seed=73;
   const g=new Batch(),s=new Batch(),d=new Batch();
   const box=(...args)=>g.box(...args);
   function tree(x,z,r=1){
     const h=(2.5+rand()*.95)*r;
     box(x,0,z,.22,h,.22,0x80684a);
     const col=pick([0x56865b,0x719b66,0x598b70,0x91ac5c,0x9aa950,0x49795d,0xc79642]);
     const p=(i,offset,w)=>[x+leafGeo.getX(i)*w,h+offset+leafGeo.getY(i)*1.23*w,z+leafGeo.getZ(i)*w];
     const w=r*(1.03+rand()*.62);
     for(let i=0;i<leafGeo.count;i+=3)g.tri(p(i,0,w),p(i+1,0,w),p(i+2,0,w),col);
     s.box(x,-.01,z,1.3,.035,1.3,0x9ca280);
   }
   function person(x,z){
     box(x,.01,z,.31,.69,.25,0x405060);box(x,.68,z,.43,.59,.32,pick([0xa34824,0xffb633,0x21595a,white]));
     box(x,1.28,z,.29,.31,.29,0x976348);
   }
   // Quays, river and reflected highlights
   s.box(0,-2,60,480,1.68,160,0xb6b5a9);
   s.box(0,-2,-122,480,1.68,146,0xb6b5a9);
   s.box(0,-1.96,-34.5,480,.48,29,0x56b1b7);
   for(let n=0;n<920;n++)s.box(rand()*200-100,-1.47,-20.1-rand()*28.8,rand()*2+.25,.01,rand()*.115+.03,pick([0x80c7c4,0xa0dbd3,0x4ba6ad,0x66bbbc]));
   for(let side of [-1,1]){
     let bank=-34.5+side*14.5;
     s.box(0,-1.65,bank,300,1.65,.68,0x9a9285);
     box(0,-.03,bank,300,.22,.84,stone);
     for(let x=-90;x<96;x+=3){
       box(x,-1.62,bank-.34*side,.35,1.6,.18,0x867c68);
       if(Math.abs(x+15)>4&&rand()>.26)tree(x,bank+1.75*side,.82);
     }
   }
   for(let X of [-15,45,-75]){
     const gold=0xffb813;
     box(X,-.63,-34.5,6.9,.38,33,0x757d7d);
     for(let j=-1;j<=1;j+=2){
       const x=X+3.19*j;
       box(x,-.4,-34.5,.6,.53,33,gold);
       for(let k=0;k<=16;k++){
         const pos=i=>[x,.28+6.5*Math.sin(i*Math.PI/16),-49.5+i*30/16];
         let v=pos(k);
         g.rod([x,0,v[2]],v,.069,gold);
         if(k<16)g.rod(v,pos(k+1),.23,gold);
         if(k%4===0)g.rod(v,[x-j*6.38,v[1],v[2]],.125,gold)
       }
       for(let z of [-49,-20])box(x,-1.62,z,1.32,2.2,1.51,0xe2d0a5)
     }
     for(let z=-50;z<-18;z+=3)s.box(X,-.24,z,.11,.02,1.35,white)
   }
   for(let [x,z] of [[2,-29],[29,-41],[-35,-36]]){
     box(x,-1.48,z,6.5,.82,2,white);box(x-.3,-.66,z,3,.84,1.6,glass);box(x-.3,.18,z,3.3,.2,1.8,0xf48243);
     for(let j of [-1,1])g.rod([x-3,-1.45,z+j],[x-8,-1.45,z+2*j],.052,white)
   }
   function home(x,z,w,depth,h){
     const wall=pick([0xede0ca,0xf0eadb,0xfff4df,0xeacfb0,0xf8e8cf]),roof=pick([0x998e81,0xb5a897,0x7b9396,0x789197,0xbc8067,0xb2a898]);
     box(x,0,z,w,h,depth,wall);
     box(x,h-.29,z,w+.35,.32,depth+.35,white);
     if(rand()<.53){
       let a=[x-w/2,h,z-depth/2],b=[x+w/2,h,z-depth/2],c=[x+w/2,h,z+depth/2],e=[x-w/2,h,z+depth/2],p=[x-w*.28,h+1.9,z],q=[x+w*.28,h+1.9,z];
       g.quad(a,p,q,b,roof);g.quad(c,q,p,e,roof);g.tri(a,e,p,roof);g.tri(b,q,c,roof);
     }else{
       box(x,h,z,w-.32,.13,depth-.32,roof);box(x-w*.17,h+.1,z,2,.55,2,wall)
     }
     if(Math.abs(x)>52||Math.abs(z)>68)return;
     for(let dir of [-1,1])for(let y=.78;y<h-1.8;y+=3){
       for(let a=-w/2+1.15;a<w/2-.55;a+=2)d.box(x+a,y,z+dir*depth/2,.96,1.52,.07,0x819398);
       for(let a=-depth/2+1.15;a<depth/2-.55;a+=2)d.box(x+dir*w/2,y,z+a,.08,1.52,.96,0x819398);
     }
   }
   for(let x=-90;x<=90;x+=30)for(let z of [-93,-63,0,30,60,90]){
     s.box(x,-.31,z,24,.30,24,0xdcd6c6);s.box(x,-.315,z,24.25,.18,24.25,0xf3e8d1);
     const hero=positions.some(([X,Z])=>x===X&&z===Z);
     if(!hero)for(let i of [-1,1])for(let j of [-1,1])home(x+5.3*i,z+5.3*j,8+rand()*1.8,7+rand()*2,6+3*Math.floor(rand()*(z<0?5:3)));
     else {
       for(let i=-9;i<=9;i++){
         s.box(x+i,-.012,z,.018,.005,22,0xc3beac);
         s.box(x,-.012,z+i,22,.005,.018,0xc3beac);
       }
       for(let n=0;n<11;n++)person(x+rand()*19-9,z+10.6+rand()*.8);
       for(let j of [-1,1]){
         box(x+10.32*j,.04,z,.74,.41,3,0xb8804e);
         for(let k of [-1,1])box(x+10.32*j,.04,z+k*1.1,.82,.48,.17,0x64655a);
       }
     }
     for(let i of [-1,1]){
       for(let k of [-8,-3,3,8]){
         if(rand()>.25)tree(x+10.55*i,z+k,.92);
         if(rand()>.33)tree(x+k,z+10.34*i,.88);
       }
       for(let j of [-1,1]){
         const a=x+i*9.8,b=z+j*9.8;
         for(let n=-2;n<=2;n++){
           s.box(a+i*3.9,-.303,b+n*.77,2.42,.01,.41,0xeee9d9);
           s.box(a+n*.77,-.303,b+j*3.9,.41,.01,2.42,0xeee9d9);
         }
         box(a+i*1.6,.01,b+j*1.6,.11,3,.11,glass);
         box(a+i*1.6,3,b+j*1.6,.36,.51,.36,white);
       }
     }
     for(let n=-10;n<=10;n+=4){
       s.box(x+n,-.30,z-15,2,.012,.105,white);
       s.box(x+15,-.30,z+n,.105,.012,2,white)
     }
     for(let k=0;k<3;k++){
       const dir=k%2===0,X=dir?x+rand()*19-9:x+13.5,Z=dir?z-15+(k===0?-1.45:1.45):z+rand()*17-8;
       const col=pick([0xf4ce61,0xf6f2df,0xd46f4d,0x50757c,0xf4efe5]);
       box(X,-.22,Z,dir?3.56:1.5,.64,dir?1.5:3.56,col);
       box(X,.42,Z,dir?2.16:1.4,.55,dir?1.4:2.16,glass);
       box(X,.96,Z,dir?1.84:1.41,.1,dir?1.41:1.84,col);
     }
   }
   const group=new THREE.Group();group.add(s.mesh(false),g.mesh(),d.mesh(false));return group;
 }
 return {landscape,building,Batch};
})();
