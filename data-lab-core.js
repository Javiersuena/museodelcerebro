export function parseSWC(text){
 const nodes=[],ids=new Map();
 for(const line of text.split(/\r?\n/)){
   const clean=line.split('#')[0].trim();if(!clean)continue;
   const a=clean.split(/\s+/).map(Number);
   if(a.length!==7||a.some(v=>!Number.isFinite(v)))throw Error('SWC: invalid row');
   const [id,type,x,y,z,r,parent]=a;
   if(!Number.isInteger(id)||id<1||ids.has(id)||!Number.isInteger(type)||type<0||r<0||!Number.isInteger(parent))throw Error('SWC: invalid id/type/radius/parent');
   const n={id,type,x,y,z,r,parent};nodes.push(n);ids.set(id,n);
   if(nodes.length>150000)throw Error('SWC: 150000 node limit');
 }
 if(!nodes.length)throw Error('SWC: empty');
 const edges=[],roots=[];let totalLength=0;
 for(const n of nodes){
   if(n.parent===-1){roots.push(n);continue}
   const p=ids.get(n.parent);if(!p||p===n)throw Error('SWC: invalid parent');
   edges.push([p,n]);totalLength+=Math.hypot(n.x-p.x,n.y-p.y,n.z-p.z);
 }
 if(!roots.length)throw Error('SWC: no root');
 const state=new Map();
 for(const n of nodes){let p=n,path=[];while(p&&!state.has(p.id)){state.set(p.id,1);path.push(p);p=ids.get(p.parent)}if(p&&state.get(p.id)===1)throw Error('SWC: cycle');for(const a of path)state.set(a.id,2)}
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const n of nodes){[n.x,n.y,n.z].forEach((v,i)=>{min[i]=Math.min(min[i],v);max[i]=Math.max(max[i],v)})}
 return {nodes,edges,roots,min,max,totalLength};
}
export function parseNifti(buffer){
 const d=new DataView(buffer);
 if(d.byteLength<352)throw Error('NIfTI: truncated header');
 const le=d.getInt32(0,true)===348;
 if(!le&&d.getInt32(0,false)!==348)throw Error('Only NIfTI-1 supported');
 const i16=p=>d.getInt16(p,le),f32=p=>d.getFloat32(p,le);
 if(String.fromCharCode(...new Uint8Array(buffer,344,3))!=='n+1')throw Error('Single-file NIfTI-1 only');
 const rank=i16(40),dims=[i16(42),i16(44),i16(46)];
 if(rank<3||rank>7||dims.some(x=>x<1||x>1024))throw Error('Invalid 3D dimensions');
 for(let i=4;i<=rank;i++)if(i16(40+2*i)>1)throw Error('Only scalar 3D volumes supported');
 const count=dims.reduce((a,b)=>a*b,1);
 if(count>40000000)throw Error('Volume limit: 40 million voxels');
 const code=i16(70),bitpix=i16(72),off=f32(108);
 const kinds={2:[1,'getUint8'],4:[2,'getInt16'],8:[4,'getInt32'],16:[4,'getFloat32'],64:[8,'getFloat64'],256:[1,'getInt8'],512:[2,'getUint16'],768:[4,'getUint32']};
 const t=kinds[code];
 if(!t||bitpix!==8*t[0]||!Number.isInteger(off)||off<352||off+count*t[0]>d.byteLength)throw Error('Unsupported or truncated voxel data');
 let slope=f32(112),inter=f32(116);if(!Number.isFinite(slope)||slope===0){slope=1;inter=0}if(!Number.isFinite(inter))inter=0;
 const spaceUnit=d.getUint8(123)&7;
 const unit=({1:'m',2:'mm',3:'µm'})[spaceUnit]||'?';
 const pix=[f32(80),f32(84),f32(88)].map(v=>Math.abs(v)||1);
 const qcode=i16(252),scode=i16(254);
 let affine=null,space=0,form='none';
 if(scode>0){
   const a=Array.from({length:3},(_,r)=>Array.from({length:4},(_,c)=>f32(280+r*16+c*4)));
   if(a.flat().every(Number.isFinite)){affine=a;space=scode;form='sform'}
 }
 if(!affine&&qcode>0){
   let b=f32(256),c=f32(260),e=f32(264);
   if([b,c,e].every(Number.isFinite)){
     let a2=1-b*b-c*c-e*e,a;
     if(a2<1e-7){const s=Math.hypot(b,c,e);if(s){b/=s;c/=s;e/=s}a=0}else a=Math.sqrt(a2);
     const [dx,dy,dz]=[pix[0],pix[1],pix[2]*(f32(76)<0?-1:1)];
     affine=[
       [(a*a+b*b-c*c-e*e)*dx,2*(b*c-a*e)*dy,2*(b*e+a*c)*dz,f32(268)],
       [2*(b*c+a*e)*dx,(a*a+c*c-b*b-e*e)*dy,2*(c*e-a*b)*dz,f32(272)],
       [2*(b*e-a*c)*dx,2*(c*e+a*b)*dy,(a*a+e*e-c*c-b*b)*dz,f32(276)]];
     if(affine.flat().every(Number.isFinite)){space=qcode;form='qform'}else affine=null;
   }
 }
 const value=(x,y,z)=>{if(x<0||y<0||z<0||x>=dims[0]||y>=dims[1]||z>=dims[2])return NaN;return d[t[1]](off+(x+y*dims[0]+z*dims[0]*dims[1])*t[0],le)*slope+inter};
 let min=Infinity,max=-Infinity;
 const step=Math.max(1,Math.floor(count/100000));
 for(let k=0;k<count;k+=step){const v=d[t[1]](off+k*t[0],le)*slope+inter;if(Number.isFinite(v)){min=Math.min(min,v);max=Math.max(max,v)}}
 if(!Number.isFinite(min))throw Error('No finite sample intensities');if(max===min)max=min+1;
 const world=(i,j,k)=>affine?affine.map(r=>r[0]*i+r[1]*j+r[2]*k+r[3]):null;
 return {dims,pix,unit,space,form,min,max,value,world};
}
export function demoVolume(){
 const n=[32,40,24],b=new ArrayBuffer(352+n.reduce((x,y)=>x*y,1)*2),d=new DataView(b);
 d.setInt32(0,348,true);[3,...n,1,1,1,1].forEach((v,i)=>d.setInt16(40+2*i,v,true));
 d.setInt16(70,4,true);d.setInt16(72,16,true);[1,2,2,2].forEach((v,i)=>d.setFloat32(76+i*4,v,true));
 d.setFloat32(108,352,true);d.setFloat32(112,1,true);d.setUint8(123,2);
 d.setInt16(254,2,true);[2,0,0,-32,0,2,0,-40,0,0,2,-24].forEach((v,i)=>d.setFloat32(280+i*4,v,true));
 new Uint8Array(b,344,4).set([110,43,49,0]);
 for(let z=0;z<n[2];z++)for(let y=0;y<n[1];y++)for(let x=0;x<n[0];x++){
 const a=((x-15)/12)**2+((y-19)/16)**2+((z-11)/9)**2;
 const v=a<1?Math.round(30+180*(1-a)):0;d.setInt16(352+2*(x+y*n[0]+z*n[0]*n[1]),v,true)}
 return b;
}
export function demoSWC(){return '# SYNTHETIC TEST ONLY\n1 1 0 0 0 3 -1\n2 3 8 6 0 1 1\n3 3 15 13 5 0.6 2\n4 3 9 14 -5 0.7 2\n5 4 -8 12 3 1 1\n6 4 -15 20 9 0.6 5\n7 2 0 -12 0 0.8 1\n8 2 4 -25 5 0.5 7\n9 2 14 -31 -2 0.4 8\n'}
