/* Geometry shared by the viewport, difference check and exported design.
   Local coordinates use metres. In a plan, north is -z. */
const Town = (()=>{
  const N=9,S=2;
  const profiles=['Flat','Gable','Hip','Shed'];
  const names=['Market Hall','Canal Library','Glasshouse','North Studios','Dock Works','The Arcade'];
  const positions=[[0,0],[-30,0],[30,0],[0,30],[-30,30],[30,30]];
  function mask(kind){
    return Array.from({length:N*N},(_,i)=>{
      let x=i%N,z=i/N|0;
      return +(kind==='U'? z<3||x<3||x>=6: kind==='L'?z<3||x<4:kind==='O'?x<3||x>=6||z<3||z>=6:z>=1&&z<8)
    })
  }
  function start(){
    return positions.map((_,i)=>{
      let type=['U','L','I','O','I','L'][i];
      return {type,mask:mask(type),parts:[0,1,2].map(j=>({h:[9,12,6,6,7,9][i],roof:[1,0,3,2,1,2][i],rise:i===0?3:2}))}
    })
  }
  function region(x){return Math.floor(x/3)}
  function at(b,x,z){return x>=0&&z>=0&&x<N&&z<N&&b.mask[x+z*N]===1}
  // Two half-cell samples make ridge and hip creases explicit.
  function elevation(b,x,z,u,v) {
    if(!at(b,x,z))return 0;
    const r=region(x),{h,roof,rise}=b.parts[r];
    const X=x+u-3*r,Z=z+v;
    const ridge=1-Math.abs(X/1.5-1);
    return h+rise*[0,ridge,Math.min(ridge,Z/1.5,(9-Z)/1.5),X/3][roof]
  }
  function compare(a,b,scope){
    let changed=0,outside=0,area=0,vol=0;
    for(let i=0;i<81;i++){
      const x=i%9,z=i/9|0;
      if(a.mask[i])area+=4;
      let diff=false;
      for(let u=0;u<=2;u++)for(let v=0;v<=2;v++){
        let h=elevation(a,x,z,u/2,v/2);
        if(Math.abs(h-elevation(b,x,z,u/2,v/2))>1e-6)diff=true;
        if(u===1&&v===1)vol+=h*4;
      }
      if(diff){changed++;if(scope>=0 && region(x)!==scope)outside++}
    }
    return {changed,outside,area,vol:Math.round(vol)}
  }
  function validate(list){
    if(!Array.isArray(list)||list.length!==6)throw Error('Expected six parcels.');
    for(const b of list){
      if(!['U','L','I','O','custom'].includes(b.type)||!Array.isArray(b.mask)||b.mask.length!==81||!b.mask.includes(1)||b.mask.some(v=>v!==0&&v!==1)||!Array.isArray(b.parts)||b.parts.length!==3)throw Error('Invalid plan.');
      for(const p of b.parts)if(![p.h,p.roof,p.rise].every(Number.isInteger)||p.h<3||p.h>30||p.roof<0||p.roof>3||p.rise<0||p.rise>6)throw Error('Invalid dimensions.');
    }
    return list;
  }
  // Each half-cell triangle has a linear height. Integrate its intersection
  // with the original flat prism by clipping the triangle at the height cap.
  function overlap(b,cap){
    let inter=0,union=0;
    for(let i=0;i<81;i++)if(b.mask[i]){
      const H=(u,v)=>elevation(b,i%9,i/9|0,u/2,v/2);
      for(let u=0;u<2;u++)for(let v=0;v<2;v++){
        const a=H(u,v),d=H(u+1,v),c=H(u+1,v+1),e=H(u,v+1);
        const triangles=a+c>=d+e?[[a,c,e],[a,c,d]]:[[a,d,e],[c,d,e]];
        for(let heights of triangles){
          const [lo,mid,hi]=heights.sort((a,b)=>a-b);
          const mean=(lo+mid+hi)/3;
          let common;
          if(hi<=cap)common=mean;
          else if(lo>=cap)common=cap;
          else if(mid<=cap)common=mean-(hi-cap)**3/(3*(hi-lo)*(hi-mid));
          else common=cap-(cap-lo)**3/(3*(mid-lo)*(hi-lo));
          inter+=common;union+=cap+mean-common;
        }
      }
    }
    return inter/union;
  }
  return {N,S,profiles,names,positions,mask,start,region,at,elevation,compare,validate,overlap};
})();
if(typeof module!=='undefined')module.exports=Town;

