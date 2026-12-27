import {DataTexture,PMREMGenerator,LinearSRGBColorSpace,EquirectangularReflectionMapping,RGBAFormat,FloatType,Vector3} from 'three';

export function studio(renderer){
  const width=512,height=256,pixels=new Float32Array(width*height*4);
  const box=(x,y,z,power,rx,ry,tint)=>{
    const n=new Vector3(x,y,z).normalize();
    const u=new Vector3(0,1,0).cross(n).normalize(),v=n.clone().cross(u).normalize();
    return {n,u,v,power,rx,ry,tint};
  };
  const lights=[
    box(-3.5,5.7,3.0,7.5,.46,.30,[1,.975,.92]),
    box(-3.77,2.83,5.78,6.2,.17,.04,[.85,.91,1.]),
    box(4,3.3,-1.5,12,.166,.46,[.73,.84,1.]),
    box(4.3,-1.78,1.5,2.1,.22,.23,[1,.27,.07]),
    box(-2.3,.9,-2.35,9.2,.21,.405,[1,.138,.032]),
    box(.01,5,-1.6,6.2,.32,.08,[1,1,1]),
    box(1.52,.08,5.9,1.5,.17,.24,[.65,.78,1])
  ];
  const d=new Vector3();
  for(let j=0;j<height;j++){
    const lat=Math.PI*(j/height-.5);
    for(let i=0;i<width;i++){
      const phi=2*Math.PI*(i/width-.5);
      d.set(Math.cos(lat)*Math.cos(phi),Math.sin(lat),Math.cos(lat)*Math.sin(phi));
      const k=(i+width*j)*4;
      const v0=.07+.085*Math.max(d.y,0);
      pixels[k]=v0;pixels[k+1]=v0*1.12;pixels[k+2]=v0*1.3;pixels[k+3]=1;
      for(const l of lights){
        const den=d.dot(l.n);
        if(den<=0)continue;
        const q=Math.max(Math.abs(d.dot(l.u))/(l.rx*den),Math.abs(d.dot(l.v))/(l.ry*den));
        if(q>=1.08)continue;
        const r=l.power*Math.min(1,(1.08-q)*6);
        for(let z=0;z<3;z++)pixels[k+z]+=r*l.tint[z];
      }
    }
  }
  const source=new DataTexture(pixels,width,height,RGBAFormat,FloatType);
  source.colorSpace=LinearSRGBColorSpace;
  source.mapping=EquirectangularReflectionMapping;
  source.needsUpdate=true;
  const pm=new PMREMGenerator(renderer);
  const env=pm.fromEquirectangular(source);
  pm.dispose();source.dispose();
  return env;
}
