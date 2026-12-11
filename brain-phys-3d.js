import {pixelProbe} from '/brain-render-probe.js?v=1';

import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
export const structureMap={"nac":{"ids":[220,221],"kind":"exact"},"amy":{"ids":[39,40,54,55,77,78,165,166],"kind":"exact"},"hip":{"ids":[122,123],"kind":"exact"},"ds":{"ids":[49,50,325,326],"kind":"partial"},"lh":{"ids":[163,164],"kind":"exact"},"sn":{"ids":[344,345],"kind":"partial"},"hy":{"ids":[19,20,163,164,278,279,288,289,414,415],"kind":"exact"},"bs":{"ids":[196],"kind":"partial"},"va":{"ids":[419,420],"kind":"partial"},"hp":{"ids":[10],"kind":"partial"},"pfc":{"ids":[208,209,249,250,251,252],"kind":"partial"},"brain":{"ids":[19,20,163,164,278,279,288,289,414,415],"kind":"partial"}};
const W={
es:['Cargando anatomía de referencia…','No se ha podido cargar el visor 3D.','Girar','Acercar','Alejar','Restablecer','Transparencia del contexto','Aislar fase','Volver al contexto','Estructuras destacadas','Regiones de la secuencia','Sin malla específica para esta fase','Correspondencia parcial: consulta las etiquetas originales.','Anatomía de referencia, no mapa de actividad ni trayectorias medidas.','Fuente y registro anatómico','Piezas','Estructuras','Arrastra para girar; rueda o pellizca para ampliar.'],
en:['Loading reference anatomy…','The 3D viewer could not load.','Rotate','Zoom in','Zoom out','Reset','Context transparency','Isolate phase','Restore context','Highlighted structures','Sequence regions','No specific mesh for this phase','Partial correspondence: see original labels.','Reference anatomy, not measured activity or pathways.','Source and anatomical registration','Primitives','Structures','Drag to rotate; scroll or pinch to zoom.'],
fr:['Chargement de l’anatomie de référence…','Le visualiseur 3D n’a pas pu être chargé.','Tourner','Agrandir','Réduire','Réinitialiser','Transparence du contexte','Isoler la phase','Rétablir le contexte','Structures mises en évidence','Régions de la séquence','Aucun maillage spécifique pour cette phase','Correspondance partielle : voir les étiquettes originales.','Anatomie de référence, ni carte d’activité ni trajets mesurés.','Source et recalage anatomique','Primitives','Structures','Faites glisser pour tourner ; défilez ou pincez pour zoomer.'],
it:['Caricamento anatomia di riferimento…','Impossibile caricare il visualizzatore 3D.','Ruota','Ingrandisci','Riduci','Ripristina','Trasparenza del contesto','Isola fase','Ripristina contesto','Strutture evidenziate','Regioni della sequenza','Nessuna mesh specifica per questa fase','Corrispondenza parziale: consulta le etichette originali.','Anatomia di riferimento, non mappa di attività né percorsi misurati.','Fonte e registrazione anatomica','Primitive','Strutture','Trascina per ruotare; scorri o pizzica per ingrandire.'],
de:['Referenzanatomie wird geladen…','3D-Ansicht konnte nicht geladen werden.','Drehen','Vergrößern','Verkleinern','Zurücksetzen','Transparenz des Kontexts','Phase isolieren','Kontext wiederherstellen','Hervorgehobene Strukturen','Regionen der Sequenz','Kein spezifisches Netz für diese Phase','Teilweise Zuordnung: Originalbezeichnungen beachten.','Referenzanatomie, keine gemessene Aktivität oder Bahnen.','Quelle und anatomische Registrierung','Primitive','Strukturen','Ziehen zum Drehen; scrollen oder mit zwei Fingern zoomen.']};
const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const contextCats=new Set(['cortex','cerebellum','brainstem','diencephalon','deep_grey','white_matter','ventricles']);
let modelPromise=null, state=null, owner=null, observer=null, view=null, generation=0;
function load(){
 if(modelPromise)return modelPromise;
 modelPromise=(async()=>{
  const d=new DRACOLoader();d.setDecoderPath('/anatomy/draco/');d.setDecoderConfig({type:'js'});
  const l=new GLTFLoader();l.setDRACOLoader(d);
  try{
   const [g,mr]=await Promise.all([l.loadAsync('/anatomy/models/brain.glb'),fetch('/anatomy/models/manifest.json')]);
   if(!mr.ok)throw Error('Manifest HTTP '+mr.status);
   const manifest=(await mr.json()).nodes;const catalogue=new Map(manifest.map(n=>[Number(n.id),n]));
   const parts=[];g.scene.updateMatrixWorld(true);
   g.scene.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;
    let p=o;while(p&&p.userData?.bx_id===undefined)p=p.parent;
    if(!p)throw Error('Unlabelled mesh');const id=Number(p.userData.bx_id),n=catalogue.get(id);
    if(!n)throw Error('Unknown anatomical ID '+id);
    const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);geo.computeBoundingBox();
    parts.push({id,n,geo});
   });
   const ids=new Set(parts.map(p=>p.id));if(ids.size!==437||parts.length!==563||catalogue.size!==437||[...catalogue.keys()].some(id=>!ids.has(id)))throw Error('Unexpected anatomy inventory');
   if(Object.values(structureMap).flatMap(x=>x.ids).some(id=>!ids.has(id)))throw Error('Anatomy mapping mismatch');
   const box=new T.Box3();for(const p of parts)if(contextCats.has(p.n.category))box.union(p.geo.boundingBox);
   const c=box.getCenter(new T.Vector3()),extent=Math.max(...box.getSize(new T.Vector3()).toArray());
   if(!Number.isFinite(extent)||extent<=0)throw Error('Invalid bounds');
   for(const p of parts){p.geo.translate(-c.x,-c.y,-c.z);p.geo.scale(1/extent,1/extent,1/extent);p.geo.computeBoundingBox();}
   return {parts,catalogue,count:ids.size};
  }finally{d.dispose()}
 })().catch(e=>{modelPromise=null;throw e});return modelPromise;
}
function makeState(model){
 if(state)return state;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x102126,1);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.005,30);
 scene.add(new T.HemisphereLight(0xfff5df,0x456577,2));const light=new T.DirectionalLight(0xfff0da,2.4);light.position.set(2,3,4);scene.add(light);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=.2;controls.maxDistance=5;
 const render=()=>{if(owner?.isConnected&&renderer.domElement.isConnected)renderer.render(scene,camera)};
 controls.addEventListener('change',render);
 const records=model.parts.map(p=>{const mesh=new T.Mesh(p.geo,new T.MeshStandardMaterial({color:0x769297,roughness:.72,side:T.DoubleSide}));scene.add(mesh);return {...p,mesh};});
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
 state={model,renderer,scene,camera,controls,records,render,opacity:.12,isolated:false};return state;
}
function resetCamera(){if(!state)return;const {camera,controls}=state;controls.target.set(0,0,0);camera.position.set(1.45,.52,1.45);controls.update();}
function resize(){if(!owner?.isConnected||!state||!view?.stage)return;const r=view.stage.getBoundingClientRect();if(r.width<2||r.height<2)return;state.renderer.setSize(Math.round(r.width),Math.round(r.height),false);state.camera.aspect=r.width/r.height;state.camera.updateProjectionMatrix();state.render();}
function refresh(){
 if(!state||!view?.status||!owner?.isConnected)return;const s=view.spec,w=W[s.lang]||W.es;
 const active=structureMap[s.node]||{ids:[],kind:'missing'};
 const chosen=new Set(active.ids);
 const related=new Set(s.sequence.flatMap(n=>structureMap[n]?.ids||[]));
 if(!chosen.size)state.isolated=false;
 for(const r of state.records){const hit=chosen.has(r.id),near=related.has(r.id),context=contextCats.has(r.n.category);const mat=r.mesh.material;
  r.mesh.visible=hit||(!state.isolated&&(near||(context&&state.opacity>.001)));
  mat.color.set(hit?0xf0b95d:near?0x5caeae:0x79969a);
  mat.emissive.set(hit?0x7d4a0d:near?0x123b3b:0);
  mat.opacity=hit||near?1:state.opacity;const transparent=mat.opacity<.995;if(mat.transparent!==transparent){mat.transparent=transparent;mat.depthWrite=!transparent;mat.needsUpdate=true;}
 }
 view.status.textContent=s.label+' · '+(chosen.size?w[9]+': '+chosen.size: w[11])+(active.kind==='partial'?' · '+w[12]:'');
 view.names.textContent=[...chosen].map(id=>{const n=state.model.catalogue.get(id);return n.label+' ['+n.side+']';}).join(' · ');
 view.related.textContent=w[10]+': '+related.size+' · '+w[16]+': '+state.model.count+' · '+w[15]+': '+state.records.length;
 view.isolate.disabled=!chosen.size;view.isolate.textContent=state.isolated?w[8]:w[7];view.isolate.setAttribute('aria-pressed',String(state.isolated));state.render();
}
export function update(host,spec){if(owner===host&&view){view.spec=spec;refresh()}}
export function detach(host){
 if(owner!==host)return;generation++;observer?.disconnect();observer=null;state?.renderer.domElement.remove();owner=null;view=null;
}
export async function attach(host,spec){
 if(owner&&owner!==host)detach(owner);owner=host;const token=++generation,w=W[spec.lang]||W.es;
 host.replaceChildren(E('p',w[0],'note'));view={spec};
 try{const model=await load();if(owner!==host||token!==generation||!host.isConnected)return false;const latest=view.spec;const st=makeState(model);st.opacity=.12;st.isolated=false;
  const stage=E('div');stage.style.cssText='height:clamp(240px,36vw,380px);border:1px solid #345057;border-radius:6px;overflow:hidden;background:#102126';stage.append(st.renderer.domElement);
  const bar=E('div');bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0';
  const btn=(name,fn)=>{const b=E('button',name);b.type='button';b.onclick=fn;bar.append(b);return b};
  const move=(scale)=>{const delta=st.camera.position.clone().sub(st.controls.target);delta.setLength(T.MathUtils.clamp(delta.length()*scale,.2,5));st.camera.position.copy(st.controls.target).add(delta);st.controls.update();st.render();};
  btn(w[2],()=>{st.camera.position.sub(st.controls.target).applyAxisAngle(new T.Vector3(0,1,0),Math.PI/6).add(st.controls.target);st.controls.update();st.render()});
  btn(w[3],()=>move(.8));btn(w[4],()=>move(1.25));btn(w[5],()=>{st.opacity=.12;st.isolated=false;slider.value='88';resetCamera();refresh()});
  const isolate=btn(w[7],()=>{st.isolated=!st.isolated;refresh()});
  const lab=E('label',w[6]+' ');const slider=E('input');slider.type='range';slider.min='0';slider.max='100';slider.value='88';slider.oninput=()=>{st.opacity=1-Number(slider.value)/100;refresh()};lab.append(slider);bar.append(lab);
  const status=E('p','','note'),names=E('p','','note'),related=E('p','','note'),notice=E('p',w[13]+' '+w[17],'note');status.setAttribute('role','status');
  const credit=E('a',w[14]+' · brainproject / anatomical source documentation ↗');credit.href='/anatomy/registration.txt';credit.target='_blank';credit.rel='noopener noreferrer';
  host.replaceChildren(stage,bar,status,names,related,notice,credit);view={spec:latest,stage,status,names,related,isolate};
  observer?.disconnect();observer=new ResizeObserver(resize);observer.observe(stage);resetCamera();resize();refresh();return true;
 }catch(e){if(owner===host&&token===generation){host.replaceChildren(E('p',w[1]+' '+String(e.message||e),'note'));view=null;owner=null;}return false}
}


export function diagnosticState(host,pixels=false){
 if(owner!==host||!state||!view?.status)return {ready:false,attached:owner===host};
 const {records,renderer,scene,camera,model}=state;
 const selected=structureMap[view.spec.node]?.ids||[];
 return {ready:true,attached:renderer.domElement.isConnected,structures:model.count,primitives:records.length,node:view.spec.node,selected:[...selected],visible:[...new Set(records.filter(r=>r.mesh.visible).map(r=>r.id))],isolated:state.isolated,opacity:state.opacity,camera:camera.position.toArray(),pixels:pixels?pixelProbe(renderer,scene,camera):null};
}
