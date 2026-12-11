import {recordDescriptor,matchingRecords,candidateKeys} from "/brain-card-link.js";
import {uiText,uiWrite,initUI,refreshUI,uiRelease} from "/brain-ui-language.js?v=10";
import {ANAT_ES} from "/brain-anatomia-es.js?v=2";
import {lobes,targets,norm,lobeOf,targetOf,cerebralSide,axisFromRecords,deepSettings,canonicalCategory,deepOpacity,preferredHit,hemiVisible,hemisphereViewVisible,framingRecords,cameraFitDistance} from "/brain-anatomy-core.js";
import {groupStructures,representative,structureMembers,structureRecords,structureCount,motionCenter} from "/brain-structure-groups.js";
const $=id=>document.getElementById(id);
const buttons=['whole','inner','isolate','animate','front','back','lateral','top','plus','minus','spin','full','flip','focus','unhide'];
function enable(v){document.querySelectorAll("[data-brain-control]").forEach(b=>b.disabled=!v);buttons.forEach(k=>$(k).disabled=!v);['search','side','explode','opacity','cut','depth'].forEach(k=>$(k).disabled=!v)}
let T,Controls,Loader,Draco,renderer,scene,camera,controls,records=[],selected=null,isolated=false,flip=1,center,extent=1,loading=false,manifest=[],catalogued=false,animation=null;
const bases=[new URL('/anatomy/models/',location.origin).href,'https://itayinbarr.github.io/brainproject/models/','https://brain-atlas-7f5fe.web.app/models/','https://raw.githubusercontent.com/itayinbarr/brainproject/main/brain-atlas/models/'];
const museoTissue={cortex:0xd2a9a1,tracts:0xe9dfcf,white_matter:0xeee4d6,diencephalon:0xc08b86,brainstem:0xcf9f86,cerebellum:0xb9837f,arteries:0xb3302b,veins:0x3f5f9e,venous_sinuses:0x34508a,cranial_nerves:0xe2c25b,ventricles:0x6fa8cf,meninges:0xc9b9a8,basal_ganglia:0x9c6f86,deep_grey:0xa87781};
function museoTissueColor(r){const h=r&&museoTissue[r.cat];return h!=null&&T?new T.Color(h):null}
const catNames={cortex:'Corteza y circunvoluciones',tracts:'Tractos de sustancia blanca',white_matter:'Sustancia blanca',diencephalon:'Diencéfalo',brainstem:'Tronco encefálico',cerebellum:'Cerebelo',arteries:'Arterias',veins:'Venas',venous_sinuses:'Senos venosos',cranial_nerves:'Nervios craneales',ventricles:'Ventrículos',meninges:'Meninges',basal_ganglia:'Ganglios basales',deep_grey:'Núcleos profundos'};
const names={'hippocampus':'Hipocampo','amygdala':'Amígdala','thalamus':'Tálamo','hypothalamus':'Hipotálamo','putamen':'Putamen','caudate nucleus':'Núcleo caudado','globus pallidus':'Globo pálido','corpus callosum':'Cuerpo calloso','precuneus':'Precúneo','insula':'Ínsula','cingulate gyrus':'Giro cingulado','substantia nigra':'Sustancia negra','habenula':'Habénula','nucleus accumbens':'Núcleo accumbens','falx cerebri':'Hoz del cerebro','tentorium cerebelli':'Tienda del cerebelo','vagus nerve (x)':'Nervio vago (X)','precentral gyrus':'Giro precentral','postcentral gyrus':'Giro poscentral','pons':'Puente','medulla oblongata':'Bulbo raquídeo','midbrain':'Mesencéfalo','pineal gland':'Glándula pineal','cerebellum':'Cerebelo','anterior commissure':'Comisura anterior','posterior commissure':'Comisura posterior','arcuate fasciculus':'Fascículo arqueado'};for(const [en,es] of ANAT_ES){const k=en.toLowerCase();if(!names[k])names[k]=es;}
const translate=s=>uiText(names[String(s).toLowerCase()]||s);const sideName=s=>uiText(({left:'izquierdo',right:'derecho',median:'medial'})[s]||s||'sin identificar');
function state(msg,bad=false){uiWrite($('status'),msg);$('status').className=bad?'bad':'';}
function fail(msg){enable(false);state('Carga no completada',true);$('loading').style.display='grid';uiWrite($('loading'),msg);uiWrite($('checkMesh'),'No verificada');$('checkMesh').className='bad';}
async function init(){try{T=await import('three');Controls=(await import('three/addons/controls/OrbitControls.js')).OrbitControls;Loader=(await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader;Draco=(await import('three/addons/loaders/DRACOLoader.js')).DRACOLoader;renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;scene=new T.Scene();camera=new T.PerspectiveCamera(42,1,.005,100);camera.position.set(1.6,.6,1.5);scene.add(new T.HemisphereLight(0xfff5df,0x456577,1.4));const light=new T.DirectionalLight(0xfff0da,2.6);light.position.set(2,3,4);scene.add(light);const rim=new T.DirectionalLight(0x7ec5e7,2);rim.position.set(-3,1,-2);scene.add(rim);$('stage').append(renderer.domElement);controls=new Controls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.autoRotateSpeed=.65;controls.minDistance=.01;controls.maxDistance=8;let resize=()=>{const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.setSize(r.width,r.height,false)};new ResizeObserver(resize).observe($('stage'));resize();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Se perdió el contexto WebGL. Recarga la página.')});uiWrite($('checkWebgl'),'WebGL inicializado en este navegador');$('checkWebgl').className='ok';bind();await remote()}catch(e){uiWrite($('checkWebgl'),'Motor no disponible');$('checkWebgl').className='bad';fail('El motor WebGL no pudo iniciarse. '+e.message)}}
function loader(){const l=new Loader(),d=new Draco();d.setDecoderPath('/anatomy/draco/');d.setDecoderConfig({type:'js'});l.setDRACOLoader(d);return {l,d};}
async function remote(){if(loading||!renderer)return;loading=true;lastAtlasLoadErrors=[];state('Buscando mallas anatómicas…');$('loading').style.display='grid';uiWrite($('loading'),'Descargando geometría del atlas abierto…');for(const base of bases){try{const mr=await fetch(base+'manifest.json',{signal:AbortSignal.timeout(14000)});if(!mr.ok)throw Error('Metadatos HTTP '+mr.status);const m=await mr.json();if(!Array.isArray(m.nodes))throw Error('Manifiesto no reconocido');const {l,d}=loader();const r=await fetch(base+'brain.glb',{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('Malla HTTP '+r.status);const b=await r.arrayBuffer();if(new DataView(b).getUint32(0,true)!==0x46546c67)throw Error('El archivo no es GLB');const gltf=await l.parseAsync(b,base);d.dispose();manifest=m.nodes;install(gltf,base,true);loading=false;return}catch(e){lastAtlasLoadErrors.push({source:base,error:String(e.message||e)});console.warn(base,e)}}loading=false;if(!records.length)fail('No se pudo descargar el modelo abierto. Puedes abrir el visor original o descargar brain.glb y cargarlo aquí. No se mostrará una anatomía inventada.');else{$('loading').style.display='none';state('No se pudo renovar el modelo; se conserva el anterior',true)}}
function install(gltf,source,verifiedSource){const parts=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;let p=o,meta={};while(p){if(p.userData?.bx_id!==undefined||p.userData?.bx_label){meta=p.userData;break}p=p.parent}const match=manifest.find(x=>String(x.id)===String(meta.bx_id))||{source:meta.bx_source,parent:meta.bx_parent};const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);geo.computeBoundingBox();const c=geo.boundingBox.getCenter(new T.Vector3());const material=new T.MeshStandardMaterial({color:o.material?.color?.clone?.()||new T.Color('#d7ba9b'),roughness:.65,metalness:.02,side:T.DoubleSide});const mesh=new T.Mesh(geo,material);parts.push({mesh,c,owner:p||o,meta,match,label:meta.bx_label||match.label||o.name||'Malla sin nombre',cat:canonicalCategory(meta.bx_cat||match.category),side:norm(meta.bx_side||match.side||''),region:meta.bx_region||match.region||'',id:meta.bx_id??match.id??null});});if(!parts.length)throw Error('GLB sin mallas utilizables');for(const r of records){scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh.material.dispose()}records=parts;const groups=groupStructures(records,verifiedSource);for(const r of records)delete r.owner;selected=null;isolated=false;catalogued=verifiedSource||records.some(r=>r.id!==null);const box=new T.Box3();for(const r of framingRecords(records))box.union(r.mesh.geometry.boundingBox);center=box.getCenter(new T.Vector3());extent=Math.max(...box.getSize(new T.Vector3()).toArray())||1;for(const r of records){r.mesh.geometry.translate(-center.x,-center.y,-center.z);r.mesh.geometry.scale(1/extent,1/extent,1/extent);r.c.sub(center).divideScalar(extent);r.c0=r.c.clone();r.on=verifiedSource?(!['arteries','veins','venous_sinuses','cranial_nerves','tracts','meninges'].includes(r.cat)):true;r.mesh.userData.record=r;scene.add(r.mesh);}for(const g of groups){const bounds=new T.Box3();for(const r of g.members)bounds.union(r.mesh.geometry.boundingBox);g.center=bounds.getCenter(new T.Vector3());}selected=null;reset();buildLayers();buildList();select(null);enable(true);syncPart();$('loading').style.display='none';uiWrite($('modelInfo'),verifiedSource?'Modelo externo cargado desde '+source+' — geometría educativa; validación anatómica de la edición pendiente.':'Archivo local cargado. '+(catalogued?'Contiene etiquetas de estructura; procedencia pendiente de revisión.':'Sin metadatos anatómicos reconocidos.'));uiWrite($('checkMesh'),verifiedSource?structureCount(records)+' estructuras cargadas · '+records.length+' piezas gráficas':records.length+' objetos de malla cargados; '+records.filter(r=>r.id!==null).length+' con identificador');$('checkMesh').className='ok';const requested=new URLSearchParams(location.search).get('anatomy');if(requested){$('search').value=requested.slice(0,100);buildList();update();}state(verifiedSource?'Modelo 3D cargado · '+structureCount(records)+' estructuras · '+records.length+' piezas gráficas':'Modelo 3D cargado · '+records.length+' mallas');}
function baseUpdate(){const e=Number($('explode').value)/100;$('explodeValue').textContent=Math.round(e*100)+'%';const q=$('search').value.toLowerCase(),side=$('side').value;const ax=$('cut').value;const normal=new T.Vector3(ax==='x'?flip:0,ax==='y'?flip:0,ax==='z'?flip:0);const clip=ax==='none'?[]:[new T.Plane(normal,-Number($('depth').value)/100*.8*flip)];for(const r of records){r.mesh.position.copy(motionCenter(r)).multiplyScalar(e*1.65);const found=matches(r,q);r.mesh.visible=r.on&&(!side||!r.side||r.side==='median'||r.side===side)&&(!isolated||representative(r)===selected||(!selected&&found));const opacity=r.cat==='cortex'?Number($('opacity').value)/100:1;const a=opacity;r.mesh.material.opacity=q&&!found?Math.min(a,.14):a;r.mesh.material.transparent=r.mesh.material.opacity<.995;r.mesh.material.depthWrite=!r.mesh.material.transparent;r.mesh.material.clippingPlanes=clip;r.mesh.material.emissive.set(representative(r)===selected?0x734822:0x000000);r.mesh.material.emissiveIntensity=representative(r)===selected?.85:0;}}
function matches(r,q){return norm([r.label,translate(r.label),names[String(r.label).toLowerCase()],r.cat,catNames[r.cat],uiText(catNames[r.cat]),r.region,sideName(r.side),...candidateKeys(recordDescriptor(r,'')).flatMap(([k])=>[k,({'basal ganglia':'Ganglios basales','cerebral cortex':'Corteza cerebral','hypothalamus':'Hipotálamo','thalamus':'Tálamo','meninges':'Meninges','ventricles':'Sistema ventricular'})[k]||''])].join(' ')).includes(norm(q));}
function baseBuildLayers(){const host=$('layers');host.replaceChildren();const groups=[...new Set(records.map(r=>r.cat))].sort();for(const cat of groups){const rs=records.filter(r=>r.cat===cat),l=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=rs.some(r=>r.on);l.className='layer';l.append(document.createTextNode(uiText(catNames[cat]||cat)+' · '+structureCount(rs)),check);check.onchange=()=>{rs.forEach(r=>r.on=check.checked);isolated=false;update()};host.append(l);}}
function buildList(){const host=$('items');host.replaceChildren();const q=$('search').value.toLowerCase();for(const r of structureRecords(records.filter(r=>matches(r,q))).slice(0,600)){const b=document.createElement('button');b.textContent=translate(r.label)+' · '+sideName(r.side);b.setAttribute('aria-pressed',String(r===selected));b.onclick=()=>{for(const item of structureMembers(r))item.on=true;hiddenParts.delete(representative(r));select(r);update()};host.append(b);}}
function baseSelect(r){r=representative(r);selected=r;$('label').textContent=r?translate(r.label):uiText('Selecciona una estructura');$('detail').textContent=r?(uiText('Nombre de origen')+': '+r.label+' · '+uiText(catNames[r.cat]||r.cat)+' · '+sideName(r.side)+(r.region?' · '+uiText('Región')+': '+r.region:'')+(r.match.source?' · '+uiText('Fuente')+': '+r.match.source:'')+(Array.isArray(r.match.ta2)&&r.match.ta2.length?' · '+uiText('Taxonomía')+': '+r.match.ta2.join(' › '):'')+'. '+uiText('Ficha funcional en revisión.')):uiText('Pincha en una malla o selecciona una estructura en el índice.');buildList();if(records.length)update();}
function view(v){controls.target.set(0,0,0);camera.position.set(...v);controls.update();}
function frameVisible(viewDirection=null){
 const box=new T.Box3();
 for(const r of records)if(r.mesh.visible&&r.mesh.material.opacity>.003)box.union(r.mesh.geometry.boundingBox.clone().translate(r.mesh.position));
 if(box.isEmpty())return;
 const c=box.getCenter(new T.Vector3()),radius=box.getBoundingSphere(new T.Sphere()).radius;
 const distance=cameraFitDistance(radius,camera.fov,camera.aspect);
 const direction=viewDirection?viewDirection.clone().normalize():camera.position.clone().sub(controls.target).normalize();
 if(direction.lengthSq()<.001)direction.set(1,.4,1).normalize();
 controls.target.copy(c);camera.position.copy(c).addScaledVector(direction,distance);controls.maxDistance=Math.max(8,distance*1.3);controls.update();
}
function baseReset(){if(animation){cancelAnimationFrame(animation);animation=null}isolated=false;uiWrite($('isolate'),'Aislar selección');uiWrite($('spin'),'Giro automático');selected=null;flip=1;$('search').value='';$('side').value='';$('explode').value=0;$('opacity').value=100;$('cut').value='none';$('depth').value=0;controls.autoRotate=false;view([1.25,.48,1.3]);update();if(records.length)frameVisible();}
function bind(){const ray=new T.Raycaster(),p=new T.Vector2();let down=null;renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const b=renderer.domElement.getBoundingClientRect();p.set(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height);ray.setFromCamera(p,camera);const hits=ray.intersectObjects(records.filter(r=>r.mesh.visible&&r.mesh.material.opacity>.04).map(r=>r.mesh));const hit=preferredHit(hits,deepActive&&visualMode==='translucent');if(hit)select(hit.object.userData.record);});['search','side','explode','opacity','cut','depth'].forEach(k=>$(k).addEventListener('input',()=>{if(k==='search')buildList();update()}));$('whole').onclick=()=>{records.forEach(r=>r.on=!['arteries','veins','venous_sinuses','cranial_nerves','tracts','meninges'].includes(r.cat));reset();buildLayers();select(null)};$('inner').onclick=()=>{$('opacity').value=0;records.forEach(r=>{if(r.cat!=='cortex')r.on=!['arteries','veins','venous_sinuses','cranial_nerves'].includes(r.cat);});isolated=false;buildLayers();update()};$('isolate').onclick=()=>{isolated=!isolated;uiWrite($('isolate'),isolated?'Salir del aislamiento':'Aislar selección');update()};$('unhide').onclick=()=>{setMode('natural');records.forEach(r=>r.on=true);buildLayers();buildList();update();frameVisible()};$('animate').onclick=()=>{if(animation)cancelAnimationFrame(animation);const start=performance.now(),from=Number($('explode').value),to=from<50?100:0;const tick=t=>{const f=Math.min(1,(t-start)/1600);$('explode').value=from+(to-from)*(f*f*(3-2*f));update();if(f<1)animation=requestAnimationFrame(tick)};animation=requestAnimationFrame(tick)};$('focus').onclick=()=>{if(!selected)return;const c=motionCenter(selected).clone().add(selected.mesh.position);controls.target.copy(c);camera.position.copy(c).add(new T.Vector3(.26,.12,.28));controls.update()};$('front').onclick=()=>view([0,0,1.7]);$('back').onclick=()=>view([0,0,-1.7]);$('lateral').onclick=()=>view([1.7,0,0]);$('top').onclick=()=>view([0,1.7,.001]);$('plus').onclick=()=>{camera.position.sub(controls.target).multiplyScalar(.8).add(controls.target);controls.update()};$('minus').onclick=()=>{camera.position.sub(controls.target).multiplyScalar(1.25).add(controls.target);controls.update()};$('spin').onclick=()=>{controls.autoRotate=!controls.autoRotate;uiWrite($('spin'),controls.autoRotate?'Pausar giro':'Giro automático')};$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else $('stage').requestFullscreen?.()};$('flip').onclick=()=>{flip*=-1;update()};$('retry').onclick=remote;$('file').onchange=async()=>{if(loading)return;const f=$('file').files[0];if(!f)return;try{loading=true;const {l,d}=loader();const g=await l.parseAsync(await f.arrayBuffer(),'');d.dispose();manifest=[];install(g,f.name,false)}catch(e){state('Archivo local no cargado: '+e.message,true)}finally{loading=false}};}

const opacityMap=new Map(), partMap=new Map(), offsetMap=new Map(), hiddenParts=new Set();
let visualMode='natural';
const defaultsHidden=['arteries','veins','venous_sinuses','cranial_nerves','tracts','meninges'];
const modeText={
natural:'Vista anatómica general. Las capas accesorias se pueden activar en el panel izquierdo.',
translucent:'La corteza se vuelve translúcida y permite estudiar las mallas internas disponibles.',
exploded:'Separación reversible. Ajusta la apertura global o extrae una pieza seleccionada.',
section:'Mueve el plano de recorte. La superficie recortada no equivale a una sección histológica.',
interior:'Cámara dentro del volumen del modelo. Utiliza los desplazamientos o W/A/S/D/Q/E.',
mapped:'Seis lóbulos coloreados cuando existe una etiqueta de región o taxonomía reconocida; en gris, las mallas no clasificadas. No es un mapa funcional medido.',
connected:'Se muestran los tractos y la sustancia blanca que existan en el archivo; no se fabrican conexiones.',
vascular:'Selecciona vasos, ventrículos o meninges disponibles; las capas ausentes se indican.'};
function role(r){
  const c=String(r.cat||'').toLowerCase();
  const n=String(r.label||'').toLowerCase();
  if(/cortex|cortical/.test(c))return 'cortex';
  if(/tract|white_matter|white matter|fascicul|commissur/.test(c+' '+n))return 'connected';
  if(/arter|vein|vascular|venous/.test(c))return 'vascular';
  if(/ventric|choroid/.test(c+' '+n))return 'ventricles';
  if(/mening|dura|falx|tentorium|arachnoid/.test(c+' '+n))return 'meninges';
  return c;
}
function regionColor(r){
  const k=String(r.region||r.cat||'unknown');
  let hash=0;for(let i=0;i<k.length;i++)hash=((hash<<5)-hash+k.charCodeAt(i))|0;
  return new T.Color().setHSL((Math.abs(hash)%360)/360,.48,.56);
}
function refreshExtras(){
  const target=$('opacity-layer');
  if(!target)return;
  const previous=target.value;target.replaceChildren();
  for(const cat of [...new Set(records.map(r=>r.cat))].sort()){
    const option=document.createElement('option');option.value=cat;option.textContent=uiText(catNames[cat]||cat);target.append(option);
  }
  if([...target.options].some(o=>o.value===previous))target.value=previous;
  syncLayer();syncPart();
}
function syncLayer(){const cat=$('opacity-layer').value;const representative=records.find(r=>r.cat===cat&&!targets.some(([id])=>targetOf(r,id)))||records.find(r=>r.cat===cat);const v=opacityMap.get(cat)??(deepActive&&representative?Math.round(deepSettings(representative).opacity*100):100);$('opacity-layer-range').value=v;$('opacity-layer-value').textContent=v+'%'}
function syncPart(){
  const exists=!!selected;
  for(const id of ['part-opacity','part-extract','part-hide','part-restore'])$(id).disabled=!exists;
  const v=exists?(partMap.get(selected)??(deepActive?Math.round(deepOpacity(selected,opacityMap.get(selected.cat),null)*100):100)):100;
  $('part-opacity').value=v;$('part-opacity-value').textContent=v+'%';
  $('part-extract').value=exists?(offsetMap.get(selected)??0):0;
}
function update(){
  baseUpdate();
  for(const r of records){
    const material=r.mesh.material;
    if(!r.baseColor)r.baseColor=museoTissueColor(r)||material.color.clone();
    const a=deepActive&&visualMode==='translucent'?material.opacity*deepOpacity(r,opacityMap.get(r.cat),partMap.get(representative(r))):material.opacity*(opacityMap.get(r.cat)??100)/100*(partMap.get(representative(r))??100)/100;
    material.opacity=a;material.transparent=a<.995;material.depthWrite=!material.transparent;
    r.mesh.visible=r.mesh.visible&&!hiddenParts.has(representative(r))&&a>.002;
    const distance=(offsetMap.get(representative(r))??0)/100;
    if(distance){const d=motionCenter(r).clone();if(d.lengthSq()<.0001)d.set(1,0,0);r.mesh.position.addScaledVector(d.normalize(),distance*.9)}
    material.color.copy(visualMode==='mapped'?regionColor(r):r.baseColor);
    applyAnatomyFocus(r,material);
  }
}
function select(r){r=representative(r);baseSelect(r);syncPart();window.dispatchEvent(new CustomEvent('brain:selected',{detail:r?recordDescriptor(r,lobeOf(r)):null}))}
function buildLayers(){baseBuildLayers();refreshExtras();renderAnatomyPanel()}
function reset(){
  opacityMap.clear();partMap.clear();offsetMap.clear();hiddenParts.clear();
  clearAnatomyFocus();visualMode='natural';baseReset();refreshExtras();renderAnatomyPanel();showMode();window.dispatchEvent(new CustomEvent('brain:selected',{detail:''}));
}
function showMode(note){
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===visualMode));
  $('flight-panel').hidden=visualMode!=='interior';
  $('special-modes').hidden=visualMode!=='vascular';
  uiWrite($('mode-note'),note||modeText[visualMode]||'');
}
function setMode(mode){
  if(!records.length)return;
  reset();visualMode=mode;
  for(const r of records)r.on=!defaultsHidden.includes(r.cat);
  let note=modeText[mode];
  if(mode==='translucent'){deepActive=true;for(const r of records)r.on=deepSettings(r).on;note='Capas profundas y meninges disponibles; la lista indica las mallas identificadas. Ajusta la opacidad y selecciona una estructura.';}else if(mode==='interior'){
    let count=0;for(const r of records){if(role(r)==='cortex'){opacityMap.set(r.cat,mode==='interior'?9:22);count++}else if(!['vascular','meninges'].includes(role(r)))r.on=true;}
    if(!count)note+=' El archivo no identifica una capa cortical; se necesita una malla segmentada.';
    if(mode==='interior'){controls.target.set(0,0,0);camera.position.set(.03,.07,.17);controls.update()}
  }else if(mode==='exploded'){$('explode').value=78}
  else if(mode==='section'){$('cut').value='x';$('depth').value=0;view([1.3,.28,.8])}
  else if(mode==='connected'){
    const n=records.filter(r=>role(r)==='connected').length;
    if(n){for(const r of records){r.on=role(r)==='connected'||role(r)==='cortex';if(role(r)==='cortex')opacityMap.set(r.cat,10)}}else note+=' No se han encontrado tractos etiquetados; se conserva la anatomía general.';
  }else if(mode==='vascular'){return specialLayer()}
  buildLayers();update();showMode(note);
}
function specialLayer(){
  const type=$('special-layer').value;
  const target=type==='all'?['vascular','ventricles','meninges']:[type];
  const count=records.filter(r=>target.includes(role(r))).length;
  opacityMap.clear();
  for(const r of records){r.on=target.includes(role(r))||role(r)==='cortex';if(role(r)==='cortex')opacityMap.set(r.cat,14)}
  if(!count){for(const r of records)r.on=!defaultsHidden.includes(r.cat);opacityMap.clear()}
  buildLayers();update();showMode(count?modeText.vascular+' · '+count+' mallas identificadas.':'No se han encontrado mallas etiquetadas para esta capa; se conserva la vista general.');
}
function fly(dir){
  if(!records.length||visualMode!=='interior')return;
  const forward=new T.Vector3();camera.getWorldDirection(forward);
  const right=new T.Vector3().crossVectors(forward,camera.up).normalize();
  let delta;
  if(dir==='forward')delta=forward;else if(dir==='back')delta=forward.negate();else if(dir==='right')delta=right;else if(dir==='left')delta=right.negate();else delta=new T.Vector3(0,dir==='up'?1:-1,0);
  delta.multiplyScalar(Number($('flight-step').value)/1000);
  camera.position.add(delta);controls.target.add(delta);controls.update();
}
function bindExtras(){
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
  for(const b of document.querySelectorAll('[data-fly]'))b.onclick=()=>fly(b.dataset.fly);
  $('special-layer').onchange=specialLayer;
  $('opacity-layer').onchange=syncLayer;
  $('opacity-layer-range').oninput=()=>{const v=Number($('opacity-layer-range').value);opacityMap.set($('opacity-layer').value,v);syncLayer();syncPart();update()};
  $('opacity-restore').onclick=()=>{opacityMap.clear();partMap.clear();$('opacity').value=100;syncLayer();syncPart();update()};
  $('part-opacity').oninput=()=>{if(!selected)return;partMap.set(selected,Number($('part-opacity').value));syncPart();update()};
  $('part-extract').oninput=()=>{if(!selected)return;offsetMap.set(selected,Number($('part-extract').value));update()};
  $('part-hide').onclick=()=>{if(!selected)return;hiddenParts.add(selected);update()};
  $('part-restore').onclick=()=>{if(!selected)return;hiddenParts.delete(selected);partMap.delete(selected);offsetMap.delete(selected);for(const r of structureMembers(selected))r.on=true;syncPart();update()};
  $('part-restore-all').onclick=()=>{hiddenParts.clear();partMap.clear();offsetMap.clear();syncPart();update()};
  $('stage').addEventListener('keydown',e=>{const d={w:'forward',s:'back',a:'left',d:'right',q:'down',e:'up'}[e.key.toLowerCase()];if(d&&visualMode==='interior'){e.preventDefault();fly(d)}});
  $('stage').addEventListener('pointerdown',()=>{$('stage').focus({preventScroll:true})});
}

let hemiGap=0,hemiAxis=null,activeLobe='',deepFocus='',deepActive=false;
const langIndex=()=>Math.max(0,['es','en','fr','it','de'].indexOf($('brain-language-select')?.value));
const axTexts=[
['Exploración profunda','Deep exploration','Exploration profonde','Esplorazione profonda','Tiefenerkundung'],
['Abrir hemisferios','Open hemispheres','Ouvrir les hémisphères','Apri emisferi','Hemisphären öffnen'],
['Separación','Separation','Séparation','Separazione','Trennung'],
['Cara medial izquierda','Left medial view','Vue médiale gauche','Vista mediale sinistra','Linke Medialansicht'],
['Cara medial derecha','Right medial view','Vue médiale droite','Vista mediale destra','Rechte Medialansicht'],
['Ambos hemisferios','Both hemispheres','Deux hémisphères','Entrambi gli emisferi','Beide Hemisphären'],
['Reconstruir','Reassemble','Reconstituer','Ricostruisci','Zusammensetzen'],
['Seis lóbulos · funciones','Six lobes · functions','Six lobes · fonctions','Sei lobi · funzioni','Sechs Lappen · Funktionen'],
['Selecciona un lóbulo','Choose a lobe','Choisissez un lobe','Scegli un lobo','Lappen auswählen'],
['Las funciones se distribuyen en redes. Los colores identifican regiones etiquetadas, no áreas funcionales medidas.','Functions are distributed across networks. Colours identify labelled regions, not measured functional areas.','Les fonctions sont distribuées en réseaux. Les couleurs désignent des régions étiquetées, non des aires fonctionnelles mesurées.','Le funzioni sono distribuite in reti. I colori indicano regioni etichettate, non aree funzionali misurate.','Funktionen sind über Netzwerke verteilt. Farben kennzeichnen beschriftete Regionen, keine gemessenen Funktionsareale.'],
['Mostrar estructuras profundas','Show deep structures','Afficher les structures profondes','Mostra strutture profonde','Tiefe Strukturen zeigen'],
['Grupos de estructuras encontrados','Structure groups found','Groupes de structures trouvés','Gruppi di strutture trovati','Strukturgruppen gefunden'],
['No identificada en esta malla','Not identified in this mesh','Non identifié dans ce modèle','Non identificata nella mesh','Nicht in diesem Modell identifiziert'],
['Se requieren mallas corticales con lateralidad izquierda y derecha.','Left and right labelled cortical meshes are required.','Des maillages corticaux gauche et droit étiquetés sont nécessaires.','Servono mesh corticali sinistre e destre etichettate.','Links und rechts beschriftete Kortexmodelle sind erforderlich.'],
['Separación visual de piezas etiquetadas; las estructuras mediales permanecen en su lugar.','Visual separation of labelled parts; midline structures stay in place.','Séparation visuelle des pièces étiquetées ; les structures médianes restent en place.','Separazione visiva delle parti etichettate; le strutture mediane restano in posizione.','Visuelle Trennung beschrifteter Teile; Mittellinienstrukturen bleiben an ihrem Ort.'],
['Fuente de la geometría y taxonomía ↗','Geometry and taxonomy source ↗','Source de géométrie et taxonomie ↗','Fonte di geometria e tassonomia ↗','Geometrie- und Taxonomiequelle ↗'],
['Volver a mostrar todos los lóbulos','Show all lobes again','Réafficher tous les lobes','Mostra tutti i lobi','Alle Lappen wieder anzeigen'],
['Selecciona una estructura de la lista para destacarla.','Choose a structure in the list to highlight it.','Choisissez une structure dans la liste pour la mettre en évidence.','Scegli una struttura dalla lista per evidenziarla.','Struktur aus der Liste zum Hervorheben wählen.']
];
axTexts.push(['Vista medial aislada. Las piezas centrales y las demás regiones se ocultan temporalmente. Pulsa Ambos hemisferios para volver a verlas.','Isolated medial view. Midline pieces and other regions are temporarily hidden. Choose Both hemispheres to show them again.','Vue médiale isolée. Les pièces médianes et les autres régions sont temporairement masquées. Choisissez Deux hémisphères pour les revoir.','Vista mediale isolata. Le parti mediane e le altre regioni sono temporaneamente nascoste. Scegli Entrambi gli emisferi per rivederle.','Isolierte Medialansicht. Mittellinienstrukturen und andere Regionen sind vorübergehend ausgeblendet. Beide Hemisphären zeigt sie wieder an.']);
const axt=i=>axTexts[i][langIndex()];
function clearAnatomyFocus(){hemiGap=0;hemiAxis=null;activeLobe='';deepFocus='';deepActive=false;$('hemi-gap').value=0;$('hemi-value').textContent='0%';$('hemi-status').textContent='';$('lobe-detail').textContent='';}
function renderAnatomyPanel(){
 document.querySelectorAll('[data-ax-t]').forEach(e=>e.textContent=axt(Number(e.dataset.axT)));
 const l=langIndex(),host=$('lobe-buttons');host.replaceChildren();
 for(const lob of lobes){const n=structureCount(records.filter(r=>lobeOf(r)===lob.id));const b=document.createElement('button');b.type='button';b.disabled=false;b.textContent=lob.labels[l]+' · '+(records.length?n:'—');b.style.borderLeft='5px solid #'+lob.color.toString(16).padStart(6,'0');b.setAttribute('aria-pressed',String(activeLobe===lob.id));b.onclick=()=>chooseLobe(lob.id);host.append(b)}
 const detail=$('lobe-detail');detail.replaceChildren();
 if(activeLobe){const x=lobes.find(lob=>lob.id===activeLobe);const p=document.createElement('p');p.textContent=x.body[l];const q=document.createElement('p');q.className='note';q.textContent=axt(9);detail.append(p,q);if(!records.some(r=>lobeOf(r)===activeLobe)){const n=document.createElement('p');n.textContent=records.length?axt(12):['Funciones disponibles sin el modelo 3D. La representación requiere las mallas correspondientes.','Functions available without the 3D model. Visualisation requires the corresponding meshes.','Fonctions disponibles sans le modèle 3D. La représentation nécessite les maillages correspondants.','Funzioni disponibili senza il modello 3D. La rappresentazione richiede le mesh corrispondenti.','Funktionen ohne 3D-Modell verfügbar. Die Darstellung benötigt die entsprechenden Modelle.'][l];detail.append(n)}}else detail.textContent=axt(9);
 const list=$('deep-targets');list.replaceChildren();
 for(const [id,rx,names] of targets){const count=structureCount(records.filter(r=>targetOf(r,id)));const b=document.createElement('button');b.type='button';b.textContent=names[l]+' · '+(count||'—');b.disabled=!count;b.setAttribute('aria-pressed',String(deepFocus===id));b.onclick=()=>focusDeep(id);list.append(b)}
 $('deep-status').textContent=axt(11)+': '+targets.filter(([id])=>records.some(r=>targetOf(r,id))).length+'/'+targets.length+' · '+axt(17);
}
function chooseLobe(id){
 if(!lobes.some(l=>l.id===id))return;
 if(!records.length){activeLobe=id;renderAnatomyPanel();return;}
 if(visualMode!=='mapped')setMode('mapped');
 activeLobe=id;for(const r of records)if(lobeOf(r)===id){r.on=true;hiddenParts.delete(representative(r))}$('side').value='';$('cut').value='none';renderAnatomyPanel();update();
}
function focusDeep(id){
 if(!records.some(r=>targetOf(r,id)))return;
 if(visualMode!=='translucent')setMode('translucent');
 deepFocus=deepFocus===id?'':id;isolated=false;$('side').value='';$('cut').value='none';
 const found=records.filter(r=>targetOf(r,id));
 if(deepFocus){for(const r of found){hiddenParts.delete(representative(r));partMap.delete(representative(r));r.on=true;}select(found[0]);}else select(null);
 renderAnatomyPanel();update();
}
function openHemispheres(){
 const axis=axisFromRecords(records);
 if(!axis){$('hemi-status').textContent=axt(13);return false;}
 reset();hemiAxis=new T.Vector3(...axis);hemiGap=.55;$('hemi-gap').value=55;$('hemi-value').textContent='55%';
 for(const r of records)r.on=hemiVisible(r);
 buildLayers();update();frameVisible();$('hemi-status').textContent=axt(14);return true;
}
function medial(side){
 if(!['left','right'].includes(side))return;
 if(!hemiAxis&&!openHemispheres())return;
 if(!records.some(r=>r.cat==='cortex'&&cerebralSide(r)===side))return;
 $('side').value=side;update();
 frameVisible(hemiAxis.clone().multiplyScalar(side==='left'?1:-1));
 $('hemi-status').textContent=axt(18);
}
function showBothHemispheres(){
 if(!hemiAxis){openHemispheres();return;}
 $('side').value='';update();frameVisible(new T.Vector3(1.25,.48,1.3));$('hemi-status').textContent=axt(14);
}
function applyAnatomyFocus(r,material){
 if(hemiAxis){
   const side=$('side').value;
   if(side==='left'||side==='right')r.mesh.visible=r.mesh.visible&&hemisphereViewVisible(r,side);
   if(hemiGap&&cerebralSide(r))r.mesh.position.addScaledVector(hemiAxis,(cerebralSide(r)==='left'?-1:1)*hemiGap*.52);
 }
 if(visualMode==='mapped'){const l=lobes.find(l=>l.id===lobeOf(r));if(l){material.color.setHex(l.color);if(activeLobe&&l.id!==activeLobe){material.opacity*=activeLobe==='insula'||activeLobe==='limbic'?.025:.12;material.transparent=true;material.depthWrite=false;}}else{material.color.setHex(0x9ba5a4);if(activeLobe){material.opacity*=activeLobe==='insula'||activeLobe==='limbic'?.025:.15;material.transparent=true;material.depthWrite=false}}}
 if(deepActive&&visualMode==='translucent'){
 if(deepFocus&&!targetOf(r,deepFocus))material.opacity*=.12;
 material.transparent=material.opacity<.995;material.depthWrite=!material.transparent;
 if(material.opacity<.003)r.mesh.visible=false;
 }
}
function bindAnatomyFocus(){
 $('hemi-open').onclick=openHemispheres;
 $('hemi-gap').oninput=()=>{
   const value=Number($('hemi-gap').value);
   if(!hemiAxis&&!openHemispheres()){$('hemi-gap').value=0;return;}
   hemiGap=value/100;$('hemi-gap').value=value;$('hemi-value').textContent=value+'%';update();frameVisible();
 };
 $('hemi-left').onclick=()=>medial('left');$('hemi-right').onclick=()=>medial('right');
 $('hemi-both').onclick=showBothHemispheres;
 $('hemi-close').onclick=()=>{$('whole').click();renderAnatomyPanel()};
 $('lobe-all').onclick=()=>{if(!records.length){activeLobe='';renderAnatomyPanel();return}if(visualMode!=='mapped')setMode('mapped');activeLobe='';renderAnatomyPanel();update()};
 $('deep-open').onclick=()=>setMode('translucent');
 $('brain-language-select')?.addEventListener('change',()=>{refreshUI();if(records.length){baseBuildLayers();refreshExtras()}baseSelect(selected);renderAnatomyPanel();if(hemiAxis)$('hemi-status').textContent=axt($('side').value?18:14)});
 renderAnatomyPanel();
}


let cardTicket=0,cardCandidates=[];
function cardResult(key){
 const ticket=++cardTicket;
 cardCandidates=records.length?matchingRecords(structureRecords(records),key,r=>recordDescriptor(r,lobeOf(r))):[];
 const count=cardCandidates.length;
 window.dispatchEvent(new CustomEvent('brain:card-result',{detail:{ticket,count,loaded:records.length>0,entries:cardCandidates.slice(0,80).map(({desc},i)=>({i,label:desc.label,side:desc.side}))}}));
}
function pickCardMesh(detail){
 if(!detail||detail.ticket!==cardTicket||!Number.isInteger(detail.i)||detail.i<0||detail.i>=80)return;
 const r=cardCandidates[detail.i]?.record;
 if(!r||!records.includes(r)){cardResult('');return}
 // An explicit choice opens a reversible view; it never changes the underlying mesh.
 const isDeep=targets.some(([id])=>targetOf(r,id));
 setMode(isDeep?'translucent':'natural');
 for(const item of structureMembers(r))item.on=true;
 hiddenParts.delete(representative(r));partMap.set(representative(r),100);isolated=false;
 $('search').value='';$('side').value='';$('cut').value='none';$('opacity').value=100;
 if(isDeep)deepFocus=targets.find(([id])=>targetOf(r,id))?.[0]||'';
 buildLayers();select(r);update();
 $('focus').click();
}
window.addEventListener('brain:card-request',e=>cardResult(e.detail));
window.addEventListener('brain:card-pick',e=>pickCardMesh(e.detail));


const originalPrimitiveCounts=new Map([["16",1],["38",1],["52",1],["51",1],["13",1],["14",1],["21",1],["22",1],["23",1],["30",1],["31",1],["37",1],["47",1],["48",1],["99",1],["100",1],["112",1],["113",1],["138",1],["139",1],["140",1],["147",1],["148",1],["149",1],["150",1],["171",1],["172",1],["192",1],["193",1],["204",1],["205",1],["206",1],["207",1],["228",1],["237",1],["238",1],["259",1],["260",1],["263",1],["264",1],["267",1],["268",1],["271",1],["272",1],["274",1],["275",1],["280",1],["281",1],["316",1],["323",1],["324",1],["333",1],["334",1],["337",1],["350",1],["351",1],["373",1],["374",1],["375",1],["388",1],["389",1],["403",1],["404",1],["427",1],["428",1],["395",1],["103",1],["59",1],["58",1],["392",2],["226",2],["56",2],["309",2],["342",2],["68",2],["70",2],["72",2],["26",2],["305",2],["253",2],["407",2],["249",2],["261",2],["399",2],["335",2],["157",2],["297",2],["208",2],["251",2],["284",2],["359",2],["361",2],["307",2],["255",2],["257",2],["303",2],["319",2],["321",2],["11",2],["386",2],["269",2],["314",2],["286",2],["371",2],["301",2],["136",2],["175",2],["167",2],["45",2],["94",2],["369",2],["180",2],["401",2],["405",2],["390",2],["380",2],["169",2],["190",2],["299",2],["143",2],["212",2],["382",2],["229",2],["145",2],["62",2],["64",2],["66",2],["60",2],["123",1],["122",1],["296",1],["50",1],["49",1],["326",1],["325",1],["74",1],["15",1],["121",1],["108",1],["107",1],["341",1],["340",1],["433",1],["174",1],["173",1],["332",1],["155",2],["159",2],["0",2],["348",2],["120",1],["248",1],["247",1],["339",1],["338",1],["273",1],["396",1],["162",1],["187",1],["182",1],["183",1],["242",1],["161",1],["186",1],["241",1],["353",1],["352",1],["224",1],["225",1],["7",1],["6",1],["292",1],["293",1],["34",1],["358",1],["357",1],["131",1],["130",1],["202",1],["151",1],["152",1],["201",1],["431",1],["432",1],["222",1],["223",1],["214",1],["215",1],["376",1],["377",1],["313",1],["312",1],["109",1],["196",1],["327",1],["236",1],["235",1],["328",1],["331",1],["330",1],["216",1],["217",1],["435",1],["418",1],["413",1],["397",1],["378",1],["355",1],["329",1],["317",1],["265",1],["219",1],["179",1],["141",1],["118",1],["106",1],["104",1],["96",1],["93",1],["53",1],["41",1],["28",1],["393",2],["227",2],["57",2],["310",2],["343",2],["69",2],["71",2],["73",2],["27",2],["306",2],["254",2],["408",2],["250",2],["262",2],["400",2],["336",2],["158",2],["298",2],["209",2],["252",2],["285",2],["360",2],["362",2],["308",2],["256",2],["258",2],["304",2],["320",2],["322",2],["12",2],["387",2],["270",2],["315",2],["287",2],["372",2],["302",2],["137",2],["176",2],["168",2],["46",2],["95",2],["370",2],["181",2],["402",2],["406",2],["391",2],["381",2],["170",2],["191",2],["300",2],["144",2],["213",2],["383",2],["230",2],["146",2],["63",2],["65",2],["67",2],["61",2],["434",1],["156",2],["160",2],["1",2],["349",2],["436",1],["398",1],["379",1],["356",1],["318",1],["266",1],["142",1],["119",1],["105",1],["42",1],["29",1],["394",1],["114",1],["115",1],["116",1],["117",1],["346",1],["347",1],["344",1],["345",1],["220",1],["221",1],["290",1],["291",1],["24",1],["25",1],["194",1],["195",1],["423",1],["424",1],["153",1],["154",1],["421",1],["422",1],["425",1],["426",1],["165",1],["166",1],["39",1],["40",1],["54",1],["55",1],["77",1],["78",1],["288",1],["289",1],["19",1],["20",1],["414",1],["415",1],["163",1],["164",1],["278",1],["279",1],["10",1],["218",1],["311",1],["2",1],["3",1],["4",1],["5",1],["8",1],["9",1],["17",1],["18",1],["32",1],["33",1],["35",1],["36",1],["43",1],["44",1],["75",1],["76",1],["79",1],["80",1],["81",1],["82",1],["83",1],["84",1],["85",1],["86",1],["87",1],["88",1],["89",1],["90",1],["91",1],["92",1],["97",1],["98",1],["101",1],["102",1],["110",1],["111",1],["124",1],["125",1],["126",1],["127",1],["128",1],["129",1],["132",1],["133",1],["134",1],["135",1],["177",1],["178",1],["184",1],["185",1],["188",1],["189",1],["197",1],["198",1],["199",1],["200",1],["203",1],["210",1],["211",1],["231",1],["232",1],["233",1],["234",1],["239",1],["240",1],["243",1],["244",1],["245",1],["246",1],["276",1],["277",1],["282",1],["283",1],["294",1],["295",1],["354",1],["363",1],["364",1],["365",1],["366",1],["367",1],["368",1],["384",1],["385",1],["409",1],["410",1],["411",1],["412",1],["416",1],["417",1],["419",1],["420",1],["429",1],["430",1]]);
function atlasInventory(rs, catalogue){
 const actual=new Map(),catalogueIds=new Set(catalogue.map(m=>String(m.id)));
 for(const r of rs){const id=String(r.id);actual.set(id,(actual.get(id)||0)+1);}
 const missing=[...originalPrimitiveCounts.keys()].filter(id=>!actual.has(id));
 const unexpected=[...actual.keys()].filter(id=>!originalPrimitiveCounts.has(id));
 const wrongMultiplicity=[...originalPrimitiveCounts].filter(([id,n])=>actual.has(id)&&actual.get(id)!==n).map(([id,n])=>({id,expected:n,actual:actual.get(id)}));
 const catalogueMatches=catalogue.length===437&&catalogueIds.size===437&&[...originalPrimitiveCounts.keys()].every(id=>catalogueIds.has(id));
 return {structures:actual.size,renderMeshes:rs.length,catalogueMatches,missing,unexpected,wrongMultiplicity,exact:catalogueMatches&&rs.length===563&&actual.size===437&&!missing.length&&!unexpected.length&&!wrongMultiplicity.length};
}
let lastAtlasLoadErrors=[];

function diagnoseLanguages(check,details){
 const selectLang=$('brain-language-select'),saved=selectLang.value;
 const expected={"es":["Natural","Translúcido","Desplegado","Seccionado","Viaje interior","Cartografiado","Conectado","Vascular y capas"],"en":["Natural","Translucent","Exploded","Sectioned","Inside the brain","Mapped","Connected","Vessels and layers"],"fr":["Naturel","Translucide","Éclaté","En coupe","Voyage intérieur","Cartographié","Connecté","Vaisseaux et couches"],"it":["Naturale","Traslucido","Espanso","In sezione","Viaggio interno","Mappato","Connesso","Vasi e strati"],"de":["Natürlich","Durchscheinend","Explosionsansicht","Schnittansicht","Innenansicht","Kartiert","Vernetzt","Gefäße und Schichten"]};
 const modeIds=["natural","translucent","exploded","section","interior","mapped","connected","vascular"];
 details.languageChecks={};
 try{
  for(const [i,lang] of ['es','en','fr','it','de'].entries()){
   selectLang.value=lang;selectLang.dispatchEvent(new Event('change',{bubbles:true}));
   check('LANG_DOCUMENT_'+lang,()=>document.documentElement.lang===lang&&document.title===uiText('Museo del Cerebro · Anatomía viva'));
   check('LANG_MODES_'+lang,()=>modeIds.every((mode,k)=>{
     const b=document.querySelector('[data-mode="'+mode+'"]');
     return b&&Array.from(b.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()===expected[lang][k]&&b.querySelector('b')?.textContent===String(k+1).padStart(2,'0');
   }));
   check('LANG_CONTROLS_'+lang,()=>['whole','front','back','top','full'].every((id,k)=>$(id).textContent.trim()===uiText(['Reconstruir','Anterior','Posterior','Superior','Pantalla completa'][k])));
   check('LANG_DEEP_'+lang,()=>targets.every(([id,rx,names],k)=>{
     const n=structureCount(records.filter(r=>targetOf(r,id)));
     return $('deep-targets').children[k]?.textContent===names[i]+' · '+(n||'—');
   }));
   check('LANG_HEMISPHERES_'+lang,()=>[1,2,3,4,5,6].every(k=>{const es=Array.from(document.querySelectorAll('[data-ax-t="'+k+'"]'));return es.length>0&&es.every(e=>e.textContent===axTexts[k][i]);}));
   check('LANG_LOBES_'+lang,()=>lobes.every((l,k)=>$('lobe-buttons').children[k]?.textContent===l.labels[i]+' · '+structureCount(records.filter(r=>lobeOf(r)===l.id))));
   check('LANG_LOBE_DETAIL_'+lang,()=>{const l=lobes.find(l=>l.id===activeLobe);return !!l&&$('lobe-detail').textContent.includes(l.body[i]);});
   check('LANG_STATUS_'+lang,()=>{const text=$('checkMesh').textContent;return text.includes('437')&&text.includes('563')&&(lang==='es'?text.includes('estructuras cargadas'):!text.includes('estructuras cargadas'));});
   details.languageChecks[lang]={modeButtons:modeIds.map(mode=>document.querySelector('[data-mode="'+mode+'"]')?.textContent.trim()),title:document.title,structureStatus:$('checkMesh').textContent};
  }
 }finally{selectLang.value=saved;selectLang.dispatchEvent(new Event('change',{bubbles:true}));}
 check('LANG_RESTORE',()=>selectLang.value===saved&&document.documentElement.lang===saved);
}

function atlasDiagnostic(){
 const checks=[],details={};
 const check=(id,fn)=>{try{const result=fn();checks.push({id,pass:!!result});}catch(e){checks.push({id,pass:false,error:String(e.message||e)});}};
 const report={version:'atlas-diagnostic-5',checks,details};
 details.loadErrors=lastAtlasLoadErrors.slice();
 details.meshes=records.length;
 details.catalogue=manifest.length;
 details.status=$('status')?.textContent||'';
 details.webgl=$('checkWebgl')?.textContent||'';
 details.model=$('checkMesh')?.textContent||'';
 if(loading){report.state='LOADING';return report;}
 if(!renderer||!T){report.state='ENGINE_UNAVAILABLE';return report;}
 if(!records.length){report.state='MODEL_UNAVAILABLE';return report;}
 const inventory=atlasInventory(records,manifest);details.inventory=inventory;
 if(!inventory.exact){report.state='INVENTORY_MISMATCH';return report;}
 report.state='COMPLETE';
 details.three=T.REVISION;
 details.webglVersion=renderer.getContext().getParameter(renderer.getContext().VERSION);
 details.release={engine:'brain-viewer-5',dictionary:uiRelease,document:document.querySelector('meta[name=brain-release]')?.content||null,modeOwner:'brain-ui-language.js'};
 check('RELEASE_SYNC',()=>uiRelease==='brain-ui-5'&&details.release.document==='brain-viewer-5');
 check('WEBGL_CONTEXT',()=>!renderer.getContext().isContextLost());
 check('ORIGINAL_437_STRUCTURES_563_PRIMITIVES',()=>inventory.exact);
 check('FINITE_GEOMETRY',()=>records.every(r=>r.mesh.geometry.attributes.position.count>0&&r.c0.toArray().every(Number.isFinite)));
 function draw(id){
   let target=null;const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
   try{
     target=new T.WebGLRenderTarget(160,120,{depthBuffer:true});
     renderer.setRenderTarget(target);renderer.setClearAlpha(0);
     renderer.clear();renderer.render(scene,camera);
     const calls=renderer.info.render.calls,triangles=renderer.info.render.triangles;
     const pixels=new Uint8Array(160*120*4);renderer.readRenderTargetPixels(target,0,0,160,120,pixels);
     let occupied=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)occupied++;
     details[id]={calls,triangles,occupiedPixels:occupied,pixelCount:160*120};
     check(id,()=>calls>0&&triangles>0&&occupied>0);
   }catch(e){checks.push({id,pass:false,error:String(e.message||e)});}
   finally{renderer.setRenderTarget(previous);renderer.setClearAlpha(alpha);target?.dispose();}
 }
 try{
   $('whole').click();frameVisible();draw('RENDER_NATURAL');

   const structures=structureRecords(records),multi=structures.filter(r=>structureMembers(r).length===2);
   details.groups={structures:structures.length,onePiece:structures.filter(r=>structureMembers(r).length===1).length,twoPieces:multi.length,renderMeshes:records.length};
   check('STRUCTURE_GROUP_COUNT',()=>structures.length===437&&multi.length===126&&structures.filter(r=>structureMembers(r).length===1).length===311);
   check('STRUCTURE_GROUP_MEMBERSHIP',()=>structures.every(r=>structureMembers(r).every(p=>String(p.id)===String(r.id)&&representative(p)===r&&motionCenter(p)===motionCenter(r))));
   check('STRUCTURE_INDEX_UNIQUE',()=>$('items').children.length===437);
   const multiTarget=multi.find(r=>r.cat==='cortex'&&r.mesh.visible);
   check('STRUCTURE_GROUP_SELECTION',()=>{
     if(!multiTarget)return false;const rs=structureMembers(multiTarget);select(rs[1]);
     return selected===multiTarget&&rs.every(r=>r.mesh.material.emissiveIntensity>.8);
   });
   if(multiTarget){
     const members=structureMembers(multiTarget);
     $('part-opacity').value='37';$('part-opacity').dispatchEvent(new Event('input',{bubbles:true}));
     check('STRUCTURE_GROUP_OPACITY',()=>members.every(r=>Math.abs(r.mesh.material.opacity-.37)<1e-5));
     $('part-extract').value='45';$('part-extract').dispatchEvent(new Event('input',{bubbles:true}));
     check('STRUCTURE_GROUP_EXTRACT',()=>members[0].mesh.position.length()>.1&&members.every(r=>r.mesh.position.distanceTo(members[0].mesh.position)<1e-6));
     $('isolate').click();
     check('STRUCTURE_GROUP_ISOLATE',()=>members.every(r=>r.mesh.visible)&&records.filter(r=>r.mesh.visible).every(r=>representative(r)===multiTarget));
     $('part-hide').click();
     check('STRUCTURE_GROUP_HIDE',()=>members.every(r=>!r.mesh.visible));
     $('part-restore').click();
     check('STRUCTURE_GROUP_RESTORE',()=>members.every(r=>r.mesh.visible&&r.mesh.position.length()<1e-6&&r.mesh.material.opacity>.99));
     $('isolate').click();
     $('explode').value='65';$('explode').dispatchEvent(new Event('input',{bubbles:true}));
     check('STRUCTURE_GROUP_GLOBAL_EXPLODE',()=>multi.every(r=>structureMembers(r).every(p=>p.mesh.position.distanceTo(r.mesh.position)<1e-6)));
     const key=recordDescriptor(multiTarget,lobeOf(multiTarget)).label;
     check('STRUCTURE_CARD_UNIQUE',()=>{const result=matchingRecords(structures,key,r=>recordDescriptor(r,lobeOf(r)));return result.some(x=>x.record===multiTarget)&&new Set(result.map(x=>String(x.record.id))).size===result.length;});
     $('whole').click();
   }

   $('deep-open').click();
   check('DEEP_TRANSPARENCY',()=>visualMode==='translucent'&&records.some(r=>r.cat==='cortex'&&r.mesh.visible&&r.mesh.material.opacity>0&&r.mesh.material.opacity<.2));
   draw('RENDER_DEEP');
   for(let i=0;i<targets.length;i++){
     const [id]=targets[i],rs=records.filter(r=>targetOf(r,id));
     check('DEEP_'+id,()=>{
       const b=$('deep-targets').children[i];if(!b||b.disabled||!rs.length)return false;
       b.click();
       return deepFocus===id&&rs.every(r=>r.mesh.visible&&r.mesh.material.opacity>.98);
     });
   }
   $('hemi-open').click();
   const left=records.filter(r=>r.cat==='cortex'&&cerebralSide(r)==='left'),right=records.filter(r=>r.cat==='cortex'&&cerebralSide(r)==='right');
   check('HEMI_AXIS',()=>!!hemiAxis&&hemiAxis.toArray().every(Number.isFinite)&&left.length>0&&right.length>0);
   check('HEMI_SPLIT',()=>!!hemiAxis&&left.every(r=>r.mesh.position.dot(hemiAxis)<0)&&right.every(r=>r.mesh.position.dot(hemiAxis)>0));
   check('HEMI_MIDLINE',()=>records.filter(r=>targetOf(r,'falx')||targetOf(r,'callosum')).every(r=>r.mesh.position.length()<1e-5));
   if(hemiAxis)details.hemisphereAxis=hemiAxis.toArray();
   $('hemi-gap').value='100';$('hemi-gap').dispatchEvent(new Event('input',{bubbles:true}));
   check('HEMI_SLIDER',()=>!!hemiAxis&&hemiGap===1&&left.every(r=>Math.abs(r.mesh.position.dot(hemiAxis)+.52)<1e-4));
   frameVisible();draw('RENDER_SPLIT');
   $('hemi-left').click();
   check('MEDIAL_LEFT',()=>!!hemiAxis&&$('side').value==='left'&&right.every(r=>!r.mesh.visible)&&camera.position.clone().sub(controls.target).normalize().dot(hemiAxis)>.9);
   check('MEDIAL_LEFT_CLEAN',()=>records.filter(r=>r.mesh.visible).every(r=>hemisphereViewVisible(r,'left')));
   draw('RENDER_MEDIAL_LEFT');
   $('hemi-right').click();
   check('MEDIAL_RIGHT',()=>!!hemiAxis&&$('side').value==='right'&&left.every(r=>!r.mesh.visible)&&camera.position.clone().sub(controls.target).normalize().dot(hemiAxis)<-.9);
   check('MEDIAL_RIGHT_CLEAN',()=>records.filter(r=>r.mesh.visible).every(r=>hemisphereViewVisible(r,'right')));
   draw('RENDER_MEDIAL_RIGHT');
   $('hemi-both').click();
   check('HEMI_BOTH_RESTORES_MIDLINE',()=>$('side').value===''&&records.filter(r=>targetOf(r,'falx')||targetOf(r,'callosum')).every(r=>r.mesh.visible));
   $('hemi-close').click();
   check('HEMI_RESTORE',()=>!hemiAxis&&hemiGap===0&&records.every(r=>r.mesh.position.length()<1e-5));
   $('lobe-all').click();
   draw('RENDER_LOBES');
   details.lobeCounts={};
   for(let i=0;i<lobes.length;i++){
     const l=lobes[i],rs=records.filter(r=>lobeOf(r)===l.id);details.lobeCounts[l.id]=new Set(rs.map(r=>String(r.id))).size;
     check('LOBE_'+l.id,()=>{
       const b=$('lobe-buttons').children[i];if(!b||!rs.length)return false;b.click();
       return activeLobe===l.id&&rs.every(r=>r.mesh.visible&&r.mesh.material.color.equals(new T.Color(l.color)))&&$('lobe-detail').textContent.trim().length>0;
     });
   }
   diagnoseLanguages(check,details);
 }catch(e){checks.push({id:'CONTROL_SEQUENCE',pass:false,error:String(e.message||e)});}
 finally{try{$('whole').click();frameVisible();check('RESTORE_NATURAL',()=>visualMode==='natural'&&!hemiAxis&&!deepActive&&records.every(r=>r.mesh.position.length()<1e-5));}catch(e){checks.push({id:'RESTORE_NATURAL',pass:false,error:String(e.message||e)});}}
 return report;
}
window.addEventListener('brain:diagnostic-request',e=>{
 if(!e.detail)return;e.detail.accepted=true;
 setTimeout(()=>{
   let result;try{result=atlasDiagnostic()}catch(error){result={version:'atlas-diagnostic-5',state:'ERROR',checks:[],details:{error:String(error.message||error)}}}
   window.dispatchEvent(new CustomEvent('brain:diagnostic-result',{detail:{ticket:e.detail.ticket,result}}));
 },60);
});

initUI();
bindExtras();
bindAnatomyFocus();
enable(false);
init();