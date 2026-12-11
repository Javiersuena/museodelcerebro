import * as T from 'three';
export function pixelProbe(renderer,scene,camera){
 const gl=renderer.getContext();
 if(gl.isContextLost())throw Error('WebGL context lost');
 const previous=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(128,96);
 const before=new Uint8Array(128*96*4),after=new Uint8Array(before.length);
 try{
  renderer.setRenderTarget(target);renderer.render(new T.Scene(),camera);renderer.readRenderTargetPixels(target,0,0,128,96,before);
  renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,128,96,after);
  let changed=0;for(let i=0;i<after.length;i+=4)if(Math.abs(after[i]-before[i])+Math.abs(after[i+1]-before[i+1])+Math.abs(after[i+2]-before[i+2])>12)changed++;
  return {changed,total:128*96};
 }finally{renderer.setRenderTarget(previous);target.dispose();renderer.render(scene,camera);}
}
