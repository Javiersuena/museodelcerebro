import {h01Transport,h01SHA} from '/brain-h01-transport.js?v=2';
/* Experimental morphology extension. No change to pedagogical models. */
const titles = {
 NMO_01043:['Neurona piramidal humana · cíngulo anterior, capa V','Human pyramidal neuron · anterior cingulate, layer V','Neurone pyramidal humain · cingulaire antérieur, couche V','Neurone piramidale umano · cingolo anteriore, strato V','Menschliches Pyramidenneuron · anteriores Cingulum, Schicht V'],
 NMO_302214:['Microglía humana · corteza prefrontal, área 46, capa VI','Human microglia · prefrontal cortex, area 46, layer VI','Microglie humaine · cortex préfrontal, aire 46, couche VI','Microglia umana · corteccia prefrontale, area 46, strato VI','Menschliche Mikroglia · präfrontaler Kortex, Areal 46, Schicht VI'],
 NMO_177629:['Astrocito interlaminar humano · corteza frontal','Human interlaminar astrocyte · frontal cortex','Astrocyte interlaminaire humain · cortex frontal','Astrocita interlaminare umano · corteccia frontale','Menschlicher interlaminarer Astrozyt · frontaler Kortex'],
 H01_11843149123:['Oligodendrocito humano · H01','Human oligodendrocyte · H01','Oligodendrocyte humain · H01','Oligodendrocita umano · H01','Menschlicher Oligodendrozyt · H01'],
 H01_3819170325:['Precursor de oligodendrocito humano (OPC) · H01','Human oligodendrocyte precursor (OPC) · H01','Précurseur oligodendrocytaire humain (OPC) · H01','Precursore oligodendrocitario umano (OPC) · H01','Menschlicher Oligodendrozyten-Vorläufer (OPC) · H01']
};
const W=[
 ['Morfología experimental','Célula','Puntos','Prolongaciones primarias','Bifurcaciones','Terminaciones','Longitud de prolongaciones','Soma','Dendritas basales','Dendritas apicales','Prolongaciones gliales','Gira arrastrando; usa las flechas, la rueda o los botones de zoom.','Restablecer','Acercar','Alejar','Trazado','Radio SWC','Descargar SWC normalizado','Ficha científica','Cargando…','Error de carga','Reconstrucción de una muestra; no una célula viva. Colores didácticos. El soma es una esfera aproximada a partir del punto raíz. No representa membranas, sinapsis ni mielina.','Diámetros de las prolongaciones no medidos. Se muestra únicamente el trazado.','Radios del SWC; cilindros troncocónicos interpolados, no superficies celulares medidas.','Sin axón. Integridad dendrítica moderada.','Precursor, no oligodendrocito maduro; integridad de prolongaciones moderada.','Copia normalizada de los datos facilitados. No se ha comprobado identidad binaria con el repositorio.','Términos de uso','Tamaño de referencia','Cerrar el visor'],
 ['Experimental morphology','Cell','Points','Primary processes','Bifurcations','Tips','Process length','Soma','Basal dendrites','Apical dendrites','Glial processes','Drag to rotate; use arrow keys, the wheel or zoom buttons.','Reset','Zoom in','Zoom out','Tracing','SWC radius','Download normalised SWC','Scientific record','Loading…','Load error','Sample reconstruction, not a living cell. Educational colours. Soma approximated by a sphere at the root point. No membranes, synapses or myelin.','Process diameters not measured. Tracing only.','SWC radii; interpolated tapered cylinders, not measured cellular surfaces.','No axon. Moderate dendritic integrity.','Precursor, not a mature oligodendrocyte; moderate process integrity.','Normalised from supplied data. Byte identity with the repository is unverified.','Terms of use','Reference size','Close viewer'],
 ['Morphologie expérimentale','Cellule','Points','Prolongements primaires','Bifurcations','Terminaisons','Longueur des prolongements','Soma','Dendrites basales','Dendrites apicales','Prolongements gliaux','Glissez pour tourner ; flèches, molette ou boutons de zoom.','Réinitialiser','Agrandir','Réduire','Tracé','Rayon SWC','Télécharger le SWC normalisé','Fiche scientifique','Chargement…','Erreur de chargement','Reconstruction d’un échantillon, pas une cellule vivante. Couleurs didactiques. Soma approximé par une sphère au point racine. Ni membranes, ni synapses, ni myéline.','Diamètres des prolongements non mesurés. Tracé uniquement.','Rayons SWC ; cylindres tronconiques interpolés, pas des surfaces mesurées.','Sans axone. Intégrité dendritique modérée.','Précurseur, pas un oligodendrocyte mature ; intégrité modérée.','Copie normalisée des données fournies. Identité binaire avec le dépôt non vérifiée.','Conditions d’utilisation','Taille de référence','Fermer le visualiseur'],
 ['Morfologia sperimentale','Cellula','Punti','Prolungamenti primari','Biforcazioni','Terminazioni','Lunghezza dei prolungamenti','Soma','Dendriti basali','Dendriti apicali','Prolungamenti gliali','Trascina per ruotare; usa frecce, rotella o pulsanti zoom.','Ripristina','Ingrandisci','Riduci','Tracciato','Raggio SWC','Scarica SWC normalizzato','Scheda scientifica','Caricamento…','Errore di caricamento','Ricostruzione di un campione, non di una cellula viva. Colori didattici. Soma approssimato da una sfera nel punto radice. Senza membrane, sinapsi o mielina.','Diametri dei prolungamenti non misurati. Solo tracciato.','Raggi SWC; cilindri troncoconici interpolati, non superfici misurate.','Senza assone. Integrità dendritica moderata.','Precursore, non oligodendrocita maturo; integrità moderata.','Copia normalizzata dai dati forniti. Identità binaria col deposito non verificata.','Condizioni d’uso','Dimensione di riferimento','Chiudi visualizzatore'],
 ['Experimentelle Morphologie','Zelle','Punkte','Primäre Fortsätze','Verzweigungen','Endpunkte','Fortsatzlänge','Soma','Basale Dendriten','Apikale Dendriten','Gliafortsätze','Zum Drehen ziehen; Pfeiltasten, Mausrad oder Zoomtasten verwenden.','Zurücksetzen','Vergrößern','Verkleinern','Linienmodell','SWC-Radius','Normalisierte SWC-Datei laden','Datensatz','Laden…','Ladefehler','Rekonstruktion einer Probe, keine lebende Zelle. Didaktische Farben. Soma als Kugel am Wurzelpunkt angenähert. Keine Membranen, Synapsen oder Myelinscheiden.','Fortsatzdurchmesser nicht gemessen. Nur Linienmodell.','SWC-Radien; interpolierte Kegelstümpfe, keine gemessenen Zelloberflächen.','Ohne Axon. Mäßige dendritische Integrität.','Vorläufer, kein reifer Oligodendrozyt; mäßige Integrität.','Normalisierte Kopie gelieferter Daten. Byte-Identität mit dem Archiv ungeprüft.','Nutzungsbedingungen','Referenzgröße','Betrachter schließen']
];
const M=[
 ['Superficie experimental H01','Vértices','Triángulos','Dimensiones','Descargar GLB (gzip, sin pérdida)','Segmento clasificado entre los ejemplos OPC de H01; confirmación independiente pendiente.','Segmento incluido entre los ejemplos de oligodendrocitos de H01; madurez e integridad anatómica no verificadas independientemente.','Malla de microscopía electrónica de una muestra humana. Colores didácticos. Geometría íntegra de la malla descargada (LOD 0); no demuestra que la célula esté completa.'],
 ['H01 experimental surface','Vertices','Triangles','Dimensions','Download GLB (lossless gzip)','Segment listed among H01 OPC examples; independent confirmation pending.','Segment listed among H01 oligodendrocyte examples; maturity and anatomical completeness not independently verified.','Electron microscopy mesh from a human sample. Educational colours. Entire downloaded mesh (LOD 0); this does not establish that the cell is complete.'],
 ['Surface expérimentale H01','Sommets','Triangles','Dimensions','Télécharger le GLB (gzip sans perte)','Segment parmi les exemples OPC de H01 ; confirmation indépendante en attente.','Segment parmi les exemples oligodendrocytaires de H01 ; maturité et intégrité anatomique non vérifiées indépendamment.','Maillage de microscopie électronique d’un échantillon humain. Couleurs didactiques. Maillage téléchargé intégral (LOD 0) ; cela ne prouve pas que la cellule soit complète.'],
 ['Superficie sperimentale H01','Vertici','Triangoli','Dimensioni','Scarica GLB (gzip senza perdita)','Segmento tra gli esempi OPC di H01; conferma indipendente in attesa.','Segmento tra gli esempi di oligodendrociti di H01; maturità e integrità anatomica non verificate indipendentemente.','Maglia da microscopia elettronica di un campione umano. Colori didattici. Maglia scaricata integrale (LOD 0); non dimostra che la cellula sia completa.'],
 ['Experimentelle H01-Oberfläche','Eckpunkte','Dreiecke','Abmessungen','GLB herunterladen (verlustfreies gzip)','Segment unter den OPC-Beispielen von H01; unabhängige Bestätigung ausstehend.','Segment unter den Oligodendrozyten-Beispielen von H01; Reife und anatomische Vollständigkeit nicht unabhängig bestätigt.','Elektronenmikroskopisches Netz einer menschlichen Probe. Didaktische Farben. Vollständiges heruntergeladenes Netz (LOD 0); dies belegt keine vollständige Zelle.']
];
const labels={1:7,3:8,4:9,7:10};
const colors={1:0xefbc7c,3:0x79c6be,4:0xe6b77c,7:0x8dbfe2};
const make=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const link=(text,href)=>{const a=make('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
let manifestJob,engineJob;
function manifest(){return manifestJob||=(fetch('/anatomy/swc/manifest.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).catch(e=>{manifestJob=null;throw e}))}
function engine(){return engineJob||=(Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/utils/BufferGeometryUtils.js')]).catch(e=>{engineJob=null;throw e}))}
export function parseMorphology(text,c){
 const nodes=[],byId=new Map(),children=new Map(),edges=[],types={};
 for(const row of text.split(/\r?\n/)){
  const s=row.trim();if(!s||s.startsWith('#'))continue;
  const a=s.split(/\s+/).map(Number);if(a.length!==7||a.some(x=>!Number.isFinite(x))||!Number.isInteger(a[0])||a[0]<1||!Number.isInteger(a[1])||!Number.isInteger(a[6])||a[5]<0||byId.has(a[0]))throw Error('Invalid SWC row');
  const n={id:a[0],type:a[1],x:a[2],y:a[3],z:a[4],r:a[5],parent:a[6]};nodes.push(n);byId.set(n.id,n);types[n.type]=(types[n.type]||0)+1;
 }
 const roots=nodes.filter(n=>n.parent===-1);if(roots.length!==1||roots[0].type!==1)throw Error('Invalid root');
 let length=0,stems=0;
 for(const n of nodes){if(n.parent===-1)continue;const p=byId.get(n.parent);if(!p)throw Error('Missing parent');children.set(p.id,(children.get(p.id)||0)+1);const seen=new Set([n.id]);let t=p;while(t){if(seen.has(t.id))throw Error('Cycle');seen.add(t.id);t=byId.get(t.parent)}if(n.type!==1){edges.push([p,n]);length+=Math.hypot(n.x-p.x,n.y-p.y,n.z-p.z);if(p.type===1)stems++}}
 const branches=nodes.filter(n=>n.type!==1&&(children.get(n.id)||0)>1).length,tips=nodes.filter(n=>n.type!==1&&!children.has(n.id)).length;
 if(nodes.length!==c.nodes||edges.length!==c.nodes-3||Math.abs(length-c.length)>.0001||stems!==c.stems||branches!==c.branches||tips!==c.tips||Object.keys(types).length!==Object.keys(c.types).length||Object.keys(types).some(k=>types[k]!==c.types[k]))throw Error('Morphometry differs from manifest');
 return {nodes,edges,root:roots[0],length,stems,branches,tips};
}
function install(C){
 const p=C.prototype;if(p.morphologyV1)return;p.morphologyV1=true;
 const stores=new WeakMap(),baseLanguage=p.language,baseDisconnect=p.disconnectedCallback;
 const lang=a=>Math.min(4,Math.max(0,Number(a.lang)||0));
 function clearDownload(v){if(v.downloadURL){URL.revokeObjectURL(v.downloadURL);v.downloadURL=null}v.download.removeAttribute('href');v.loadMode=null}
 function disposeModel(v){if(v.model){v.model.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});v.scene?.remove(v.model)}v.model=null;v.trace=null;v.solid=null;v.soma=null;v.sw=null}
 function close(v){v.token++;delete v.panel.dataset.morphReady;v.observer?.disconnect();v.observer=null;v.control?.dispose();v.control=null;disposeModel(v);v.renderer?.dispose();v.renderer?.forceContextLoss();v.renderer?.domElement.remove();v.renderer=null;v.scene=null;v.camera=null;v.status.textContent='';v.scale.textContent='';clearDownload(v);v.ref.removeAttribute('href');v.paper.removeAttribute('href')}
 function visibility(v){if(!v.model)return;if(v.c?.format==='GLB'){v.render();return}for(const group of [v.trace,v.solid,v.soma])if(group)for(const obj of group.children)obj.visible=v.types.has(obj.userData.type);v.trace.visible=v.mode.value==='trace';if(v.solid)v.solid.visible=v.mode.value==='radius';v.render()}
 function fillUI(a,v){
  const i=lang(a),w=W[i],m=M[i],mesh=v.c?.format==='GLB';
  v.panel.querySelectorAll('[data-morph-t]').forEach(x=>x.textContent=w[Number(x.dataset.morphT)]);
  v.panel.querySelectorAll('[data-mesh-t]').forEach(x=>x.textContent=m[Number(x.dataset.meshT)]);
  v.mode.options[0].textContent=w[15];v.mode.options[1].textContent=w[16];v.mode.hidden=!!mesh;
  for(const o of v.pick.options)o.textContent=titles[o.value]?.[i]||o.value;
  for(const e of [v.swcNotice,v.copyNotice,v.nmo])e.style.display=mesh?'none':'';v.h01.style.display=mesh?'':'none';v.mode.style.display=mesh?'none':'';v.swcNotice.hidden=!!mesh;v.copyNotice.hidden=!!mesh;v.nmo.hidden=!!mesh;v.h01.hidden=!mesh;
  if(v.c){v.summary.textContent=w[0]+' · '+titles[v.c.id][i];v.caption.textContent=mesh?m[7]+' '+m[v.c.id==='H01_3819170325'?5:6]:w[v.c.diameterMeasured?23:22]+(v.c.id==='NMO_01043'?' '+w[24]:'');v.ref.textContent=w[18]+' · '+v.c.id;v.download.textContent=mesh?m[4]:w[17]}else v.summary.textContent=w[0];
  if(v.renderer&&v.c)v.renderer.domElement.setAttribute('aria-label',titles[v.c.id][i]+' · 3D');
 }
 function drawScale(a,v){if(!v.camera||!v.renderer)return;const units=(v.camera.top-v.camera.bottom)/v.camera.zoom,pix=v.stage.clientHeight;let value=10**Math.floor(Math.log10(Math.max(units/4,.001)));if(value*2<units/4)value*=2;v.scale.textContent=W[lang(a)][28]+' · '+Number(value.toPrecision(3))+' µm';v.scaleLine.style.width=Math.max(1,value*pix/units)+'px'}
 async function load(a,v){
  const token=++v.token;const w=W[lang(a)];delete v.panel.dataset.morphReady;v.c=null;v.filters.replaceChildren();v.metrics.replaceChildren();v.caption.textContent='';v.scale.textContent='';v.status.textContent=w[19];v.swcNotice.hidden=true;v.copyNotice.hidden=true;v.nmo.hidden=true;v.h01.hidden=true;v.mode.hidden=true;clearDownload(v);v.ref.removeAttribute('href');v.paper.removeAttribute('href');disposeModel(v);
  try{
   const [list,[T,{OrbitControls},{mergeGeometries}]]=await Promise.all([manifest(),engine()]);if(token!==v.token||!v.panel.open||!v.panel.isConnected)return;
   const c=list.find(c=>c.id===v.pick.value);if(!c)throw Error('Unknown cell');const mesh=c.format==='GLB';let sw=null,loaded=null,transport=null;if(mesh){transport=await h01Transport(c);const bytes=transport.bytes,u=new Uint8Array(bytes);const raw=u[0]===31&&u[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes;if(raw.byteLength!==c.glb_bytes)throw Error('GLB byte length mismatch');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==c.glb_sha256)throw Error('GLB SHA-256 mismatch');const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');loaded=await new GLTFLoader().parseAsync(raw,'/anatomy/h01/')}else{const r=await fetch(c.path);if(!r.ok)throw Error('HTTP '+r.status);sw=parseMorphology(await r.text(),c)}
   if(token!==v.token||!v.panel.open||!v.panel.isConnected){loaded?.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return}
   v.c=c;v.sw=sw;v.types=new Set(Object.keys(c.types||{}).map(Number));v.mode.value='trace';v.mode.options[1].disabled=!c.diameterMeasured;
   if(!v.renderer){
    const renderer=new T.WebGLRenderer({antialias:true});v.renderer=renderer;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setClearColor(0x102127);v.stage.replaceChildren(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
    v.scene=new T.Scene();v.scene.add(new T.HemisphereLight(0xffefd9,0x243b3d,2.1));const d=new T.DirectionalLight(0xffffff,2);d.position.set(1,2,3);v.scene.add(d);
    v.camera=new T.OrthographicCamera(-1,1,1,-1,.01,10000);v.control=new OrbitControls(v.camera,renderer.domElement);v.control.enableDamping=false;v.control.minZoom=.35;v.control.maxZoom=15;
    v.render=()=>{if(v.renderer&&v.model){v.renderer.render(v.scene,v.camera);drawScale(a,v)}};v.control.addEventListener('change',v.render);
    renderer.domElement.addEventListener('keydown',e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(!d)return;e.preventDefault();const p=new T.Spherical().setFromVector3(v.camera.position.clone().sub(v.control.target));p.theta+=d[0];p.phi=Math.min(Math.PI-.02,Math.max(.02,p.phi+d[1]));v.camera.position.copy(new T.Vector3().setFromSpherical(p).add(v.control.target));v.control.update();v.render()});
    v.resize=()=>{if(!v.renderer||!v.model)return;const width=Math.max(1,v.stage.clientWidth),height=Math.max(1,v.stage.clientHeight),aspect=width/height,f=v.radius*1.12/Math.min(1,aspect);v.camera.left=-f*aspect;v.camera.right=f*aspect;v.camera.top=f;v.camera.bottom=-f;v.camera.updateProjectionMatrix();renderer.setSize(width,height,false);v.render()};v.observer=new ResizeObserver(v.resize);v.observer.observe(v.stage);
   }
   if(mesh){
    const model=loaded.scene;let vertices=0,triangles=0;
    v.model=model;model.scale.setScalar(1e6);model.updateMatrixWorld(true);
    model.traverse(o=>{if(o.isMesh){vertices+=o.geometry.getAttribute('position').count;triangles+=(o.geometry.index?.count||o.geometry.getAttribute('position').count)/3;o.geometry.computeVertexNormals();o.material?.dispose();o.material=new T.MeshStandardMaterial({color:c.id==='H01_3819170325'?0x9fd2ce:0xe6b77c,side:T.DoubleSide,roughness:.72})}});
    if(vertices!==c.vertices||triangles!==c.triangles)throw Error('GLB counts differ from manifest');
    const box=new T.Box3().setFromObject(model);const ext=box.getSize(new T.Vector3());if(ext.toArray().some((n,i)=>Math.abs(n-c.extent_um[i])>.002))throw Error('GLB dimensions differ from manifest');
    model.position.sub(box.getCenter(new T.Vector3()));v.radius=Math.max(1,ext.length()/2);v.scene.add(model);v.camera.position.set(0,0,v.radius*3);v.camera.zoom=1;v.camera.near=.01;v.camera.far=v.radius*20+10;v.control.target.set(0,0,0);v.control.update();v.resize();v.control.saveState();
    for(const [i,n] of [[1,vertices],[2,triangles],[3,c.extent_um.map(x=>x.toFixed(2)).join(' × ')+' µm']]){const r=make('div'),label=make('span');label.dataset.meshT=String(i);r.append(label,document.createTextNode(' · '+n));v.metrics.append(r)}
    v.loadMode=transport.mode;v.downloadURL=URL.createObjectURL(new Blob([transport.bytes],{type:'application/gzip'}));v.download.href=v.downloadURL;v.download.download=c.name+'.glb.gz';v.ref.href=c.ref;v.paper.href=c.doi;v.paper.textContent=c.article;v.panel.dataset.morphReady=c.id;v.status.textContent='';fillUI(a,v);v.resize();return;
   }
   const vectors=sw.nodes.map(n=>new T.Vector3(n.x,n.y,n.z));const box=new T.Box3().setFromPoints(vectors);box.expandByPoint(new T.Vector3(sw.root.x-sw.root.r,sw.root.y-sw.root.r,sw.root.z-sw.root.r));box.expandByPoint(new T.Vector3(sw.root.x+sw.root.r,sw.root.y+sw.root.r,sw.root.z+sw.root.r));const center=box.getCenter(new T.Vector3());v.radius=Math.max(1,box.getSize(new T.Vector3()).length()/2);const pos=n=>new T.Vector3(n.x,n.y,n.z).sub(center);
   const model=new T.Group(),trace=new T.Group(),solid=new T.Group(),soma=new T.Group();v.model=model;v.trace=trace;v.solid=solid;v.soma=soma;model.add(trace,solid,soma);
   const coords=new Map(),parts=new Map(),axis=new T.Vector3(0,1,0);
   for(const [a0,b] of sw.edges){const u=pos(a0),q=pos(b),delta=q.clone().sub(u),len=delta.length();const arr=coords.get(b.type)||[];arr.push(...u.toArray(),...q.toArray());coords.set(b.type,arr);if(c.diameterMeasured&&len>1e-8){const g=new T.CylinderGeometry(b.r,a0.type===1?b.r:a0.r,len,8,1,false);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,delta.normalize()));g.translate(...u.clone().add(q).multiplyScalar(.5).toArray());const gg=parts.get(b.type)||[];gg.push(g);parts.set(b.type,gg)}}
   for(const [type,arr] of coords){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));const o=new T.LineSegments(g,new T.LineBasicMaterial({color:colors[type]}));o.userData.type=type;trace.add(o)}
   for(const [type,gg] of parts){const merged=mergeGeometries(gg);gg.forEach(g=>g.dispose());const o=new T.Mesh(merged,new T.MeshStandardMaterial({color:colors[type],roughness:.7}));o.userData.type=type;solid.add(o)}
   const sphere=new T.Mesh(new T.SphereGeometry(sw.root.r,24,16),new T.MeshStandardMaterial({color:colors[1],roughness:.65}));sphere.position.copy(pos(sw.root));sphere.userData.type=1;soma.add(sphere);v.scene.add(model);v.camera.position.set(0,0,v.radius*3);v.camera.zoom=1;v.camera.near=.01;v.camera.far=v.radius*20+10;v.control.target.set(0,0,0);v.control.update();v.resize();v.control.saveState();
   v.filters.replaceChildren();for(const type of v.types){const l=make('label'),check=make('input'),s=make('span');check.type='checkbox';check.checked=true;check.dataset.swcType=String(type);s.dataset.morphT=String(labels[type]);s.style.color='#'+colors[type].toString(16).padStart(6,'0');check.onchange=()=>{check.checked?v.types.add(type):v.types.delete(type);visibility(v)};l.append(check,s);v.filters.append(l)}
   v.metrics.replaceChildren();for(const [i,n] of [[2,c.nodes],[3,c.stems],[4,c.branches],[5,c.tips],[6,c.length.toFixed(2)+' µm']]){const r=make('div'),s=make('span');s.dataset.morphT=String(i);r.append(s,document.createTextNode(' · '+n));v.metrics.append(r)}
   v.download.href=c.path;v.download.download=c.name+'.normalized.swc';v.ref.href=c.ref;v.paper.href=c.doi;v.paper.textContent=c.article;v.panel.dataset.morphReady=c.id;v.status.textContent='';fillUI(a,v);visibility(v);v.resize();
  }catch(e){if(token===v.token){close(v);delete v.panel.dataset.morphReady;v.status.textContent=W[lang(a)][20]+' · '+String(e.message||e)}}
 }
 function mount(a){
  const root=a.shadowRoot;if(!root)return;let views=stores.get(a);if(!views){views=new Map();stores.set(a,views)}
  for(const [section,ids] of [['neuron',['NMO_01043']],['glia',['NMO_177629','NMO_302214','H01_11843149123','H01_3819170325']]]){
   const card=root.getElementById(section);if(!card||card.querySelector('[data-morphology]'))continue;const old=views.get(section);if(old)close(old);
   const panel=make('details');panel.dataset.morphology=section;panel.style.cssText='margin-top:16px;border:1px solid #45696b;padding:12px;border-radius:8px;background:#14282e';const summary=make('summary');summary.style.cssText='cursor:pointer;color:#e2bc82;font-weight:650';
   const stage=make('div');stage.style.cssText='height:clamp(280px,42vw,420px);width:100%;background:#102127;border-radius:6px;overflow:hidden';stage.dataset.morphStage='';const status=make('p');status.setAttribute('role','status');const caption=make('p');const scale=make('span'),scaleLine=make('div');scaleLine.style.cssText='height:4px;background:#b9c9c4;margin:4px 0';
   const controls=make('div');controls.className='controls';const filters=make('div');filters.className='controls';const metrics=make('div');metrics.className='detail';const pick=make('select');for(const id of ids)pick.add(new Option(titles[id][lang(a)],id));const mode=make('select');mode.add(new Option('','trace'));mode.add(new Option('','radius'));const download=make('a'),ref=make('a'),paper=make('a');ref.target=paper.target='_blank';ref.rel=paper.rel='noopener noreferrer';download.dataset.morphT='17';
   const v={panel,summary,stage,status,caption,scale,scaleLine,pick,mode,download,ref,paper,filters,metrics,token:0,types:new Set(),c:null,model:null,renderer:null};views.set(section,v);
   const tr=(tag,i)=>{const e=make(tag);e.dataset.morphT=String(i);return e};const btn=(i,fn)=>{const e=tr('button',i);e.type='button';e.onclick=fn;return e};const zoom=f=>{if(!v.camera)return;v.camera.zoom=Math.min(15,Math.max(.35,v.camera.zoom*f));v.camera.updateProjectionMatrix();v.render()};
   controls.append(btn(12,()=>{v.control?.reset();v.render?.()}),btn(13,()=>zoom(1.25)),btn(14,()=>zoom(.8)),mode,btn(29,()=>{panel.open=false}));mode.onchange=()=>visibility(v);pick.onchange=()=>load(a,v);const cellLabel=make('label');cellLabel.append(tr('span',1),pick);const sources=make('div');sources.className='source';const nmo=make('div'),h01=make('div');nmo.append(link('NeuroMorpho.Org (RRID:SCR_002145) · CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'),link('Tecuatl, Ljungquist & Ascoli (2024). Accelerating the continuous community sharing of digital neuromorphology data.','https://doi.org/10.1096/fba.2024-00048'),link('Terms of use','https://neuromorpho.org/useterm.jsp'));h01.append(link('H01 Release · Harvard / Google · CC BY 4.0','https://h01-release.storage.googleapis.com/'),link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'));v.nmo=nmo;v.h01=h01;sources.append(ref,paper,nmo,h01,download);
   v.swcNotice=tr('p',21);v.copyNotice=tr('p',26);panel.append(summary,cellLabel,stage,scaleLine,scale,status,tr('p',11),controls,filters,metrics,v.swcNotice,caption,v.copyNotice,sources);panel.addEventListener('toggle',()=>{if(panel.open){for(const x of views.values())if(x!==v&&x.panel.open){x.panel.open=false;close(x);delete x.panel.dataset.morphReady}load(a,v)}else{close(v);delete panel.dataset.morphReady}});card.append(panel);fillUI(a,v);
  }
 }
 p.language=function(...args){const result=baseLanguage.apply(this,args);mount(this);for(const v of stores.get(this)?.values()||[])fillUI(this,v);return result};
 p.disconnectedCallback=function(...args){for(const v of stores.get(this)?.values()||[])close(v);return baseDisconnect?.apply(this,args)};
 // Technical self-test, enabled only by the explicit diagnostic link.
 p.runMorphologyDiagnostic=async function(progress=()=>{}){
  const a=this;mount(a);const views=stores.get(a),started=performance.now(),checks=[],models=[],errors=[];
  const report={version:'morphology-diagnostic-2-h01-media',date:new Date().toISOString(),origin:location.origin,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},secureContext:isSecureContext,checks,models,errors};
  const check=(name,ok,detail)=>{checks.push({name,ok:!!ok,...(detail===undefined?{}:{detail})});progress(name,checks.filter(x=>x.ok).length,checks.length)};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const wait=async(test,ms=45000)=>{const end=performance.now()+ms;while(performance.now()<end){if(test())return true;await sleep(60)}return false};
  const codes=['es','en','fr','it','de'],language=a.shadowRoot.getElementById('language'),initial=language.value;
  const saved=Array.from(views.values(),v=>({v,open:v.panel.open,id:v.pick.value}));
  const setLanguage=code=>{language.value=code;language.dispatchEvent(new Event('change',{bubbles:true}))};
  const recordError=e=>errors.push(String(e.message||e.reason?.message||e.reason||e.type));
  window.addEventListener('error',recordError);window.addEventListener('unhandledrejection',recordError);
  try{
   const list=await manifest(),[T]=await engine(),{pixelProbe}=await import('/brain-render-probe.js');
   const ids=['NMO_01043','NMO_177629','NMO_302214','H01_11843149123','H01_3819170325'];
   check('manifest: five human reconstructions',list.length===5&&ids.every(id=>list.some(c=>c.id===id&&c.species==='Homo sapiens')));
   for(const v of views.values())v.panel.open=false;
   await sleep(120);setLanguage('es');
   for(const id of ids){
    const v=views.get(id==='NMO_01043'?'neuron':'glia'),c=list.find(x=>x.id===id),item={id};models.push(item);
    progress('Cargando '+id,checks.filter(x=>x.ok).length,checks.length);
    try{
     if(!v||!c)throw Error('Missing view or manifest entry');
     delete v.panel.dataset.morphReady;v.pick.value=id;
     if(v.panel.open)v.pick.dispatchEvent(new Event('change',{bubbles:true}));else v.panel.open=true;
     const settled=await wait(()=>v.panel.dataset.morphReady===id||v.status.textContent.startsWith(W[lang(a)][20]));
     const ready=settled&&v.panel.dataset.morphReady===id&&!!v.renderer&&!!v.model;
     check(id+': load and parse',ready,v.status.textContent||undefined);if(!ready)throw Error(v.status.textContent||'Load timeout');
     const renderer=v.renderer,gl=renderer.getContext(),canvas=renderer.domElement;
     item.format=c.format;item.webgl=gl.getParameter(gl.VERSION);item.canvas={width:canvas.width,height:canvas.height};
     check(id+': connected visible canvas',canvas.isConnected&&canvas.getBoundingClientRect().width>0&&canvas.getBoundingClientRect().height>0&&!gl.isContextLost());
     let bytes;if(c.format==='GLB'){item.loadMode=v.loadMode;check(id+': rendered from Wix Media (not fallback)',v.loadMode==='Wix Media',v.loadMode);try{const remote=await h01Transport(c,{remoteOnly:true});bytes=remote.bytes;check(id+': independent Wix Media download',remote.mode==='Wix Media')}catch(e){check(id+': independent Wix Media download',false,String(e.message||e));bytes=await (await fetch(v.download.href)).arrayBuffer()}}else{const response=await fetch(c.path);if(!response.ok)throw Error('HTTP '+response.status);bytes=await response.arrayBuffer()}
     const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
     const expected=c.format==='GLB'?c.compressed_sha256:c.sha256;
     item.bytes=bytes.byteLength;item.sha256=digest;check(id+': exact public file SHA-256',digest===expected);
     if(c.format==='GLB'){
      let vertices=0,triangles=0;v.model.traverse(o=>{if(o.isMesh){vertices+=o.geometry.getAttribute('position').count;triangles+=(o.geometry.index?.count||o.geometry.getAttribute('position').count)/3}});
      item.vertices=vertices;item.triangles=triangles;item.extentUm=new T.Box3().setFromObject(v.model).getSize(new T.Vector3()).toArray();
      check(id+': mesh vertices, triangles and extent',vertices===c.vertices&&triangles===c.triangles&&item.extentUm.every((n,i)=>Math.abs(n-c.extent_um[i])<.002));
     }else{
      item.nodes=v.sw.nodes.length;item.lengthUm=v.sw.length;check(id+': SWC nodes, branches and length',v.sw.nodes.length===c.nodes&&v.sw.branches===c.branches&&Math.abs(v.sw.length-c.length)<.0001);
     }
     // Read real pixels from the displayed WebGL drawing buffer immediately after rendering.
     const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,blank=new Uint8Array(4),pixels=new Uint8Array(w*h*4);
     renderer.render(new T.Scene(),v.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,blank);v.render();
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     let changed=0;for(let i=0;i<pixels.length;i+=4)if(Math.abs(pixels[i]-blank[0])+Math.abs(pixels[i+1]-blank[1])+Math.abs(pixels[i+2]-blank[2])>12)changed++;
     item.framebuffer={changed,total:w*h};check(id+': visible framebuffer pixels',changed>10&&!gl.isContextLost(),item.framebuffer);
     item.offscreen=pixelProbe(renderer,v.scene,v.camera);check(id+': independent offscreen render',item.offscreen.changed>5,item.offscreen);
     const initialPosition=v.camera.position.clone(),initialZoom=v.camera.zoom;
     canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));
     check(id+': keyboard rotation',v.camera.position.distanceTo(initialPosition)>.001);
     v.panel.querySelector('button[data-morph-t="13"]').click();check(id+': zoom button',v.camera.zoom>initialZoom);
     v.panel.querySelector('button[data-morph-t="12"]').click();check(id+': camera reset',v.camera.position.distanceTo(initialPosition)<.001&&Math.abs(v.camera.zoom-initialZoom)<.00001);
     const swcControls=c.format==='SWC';check(id+': format-specific controls and download',v.mode.hidden===!swcControls&&(swcControls?v.download.getAttribute('href')===c.path:v.download.getAttribute('href')===v.downloadURL&&v.downloadURL?.startsWith('blob:'))&&v.download.hasAttribute('download'));
     if(c.format==='GLB'){const b=await (await fetch(v.download.href)).arrayBuffer();check(id+': original gzip downloadable',b.byteLength===c.gzip_bytes&&await h01SHA(b)===c.compressed_sha256)}
     check(id+': one active experimental canvas',Array.from(views.values()).filter(x=>x.renderer).length===1);
     for(const [i,code] of codes.entries()){
      setLanguage(code);const expectedTitle=titles[id][i];const qualification=id==='H01_3819170325'?M[i][5]:id==='H01_11843149123'?M[i][6]:null;
      check(id+': locale '+code,lang(a)===i&&v.pick.selectedOptions[0]?.textContent===expectedTitle&&v.summary.textContent.includes(expectedTitle)&&v.panel.dataset.morphReady===id&&(!qualification||v.caption.textContent.includes(qualification)));
     }
     setLanguage('es');item.complete=true;
    }catch(e){item.error=String(e.message||e);check(id+': completed without exception',false,item.error);setLanguage('es');}
   }
   for(const v of views.values())v.panel.open=false;
   check('release: all experimental WebGL contexts closed',await wait(()=>Array.from(views.values()).every(v=>!v.renderer&&!v.model&&!v.downloadURL&&!v.stage.querySelector('canvas')),5000));
  }catch(e){check('diagnostic exception',false,String(e.message||e));}
  finally{
   for(const v of views.values())if(v.panel.open)v.panel.open=false;
   await sleep(120);setLanguage(initial);for(const s of saved){s.v.pick.value=s.id;if(s.open)s.v.panel.open=true}
   window.removeEventListener('error',recordError);window.removeEventListener('unhandledrejection',recordError);
  }
  check('no uncaught browser errors',errors.length===0,errors);report.passed=checks.filter(x=>x.ok).length;report.total=checks.length;report.seconds=Number(((performance.now()-started)/1000).toFixed(2));report.state=checks.length>0&&report.passed===report.total&&models.length===5&&models.every(x=>x.complete)?'COMPLETE':'FAILED';return report;
 };
 function mountDiagnostic(a){
  if(new URLSearchParams(location.search).get('diagnostico')!=='morfologia'||document.getElementById('morph-diagnostic-panel'))return;
  const box=make('section');box.id='morph-diagnostic-panel';box.style.cssText='max-width:900px;margin:20px auto;padding:20px;border:1px solid #45696b;background:#14282e;border-radius:8px;color:#e3e9e5';
  const heading=make('h2','Diagnóstico de las cinco células humanas'),description=make('p','Comprueba las cinco células y verifica que las dos mallas H01 se descargan realmente desde Wix Media, sin usar el respaldo estático. Deja esta pestaña abierta durante la prueba. No modifica los datos de la web.');
  const run=make('button','Comprobar las cinco células'),save=make('button','Descargar informe JSON'),copy=make('button','Copiar informe');save.disabled=copy.disabled=true;
  for(const b of [run,save,copy]){b.type='button';b.style.cssText='margin:5px 8px 5px 0;padding:10px 14px;border:1px solid #45696b;border-radius:5px;font:inherit;cursor:pointer'}
  const status=make('p','Preparado.');status.setAttribute('role','status');const out=make('pre');out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:420px;overflow:auto;background:#102127;padding:12px;font-size:12px';out.hidden=true;
  let result=null;run.onclick=async()=>{run.disabled=true;save.disabled=copy.disabled=true;out.hidden=true;result=null;try{result=await a.runMorphologyDiagnostic((label,passed,total)=>status.textContent=label+' · '+passed+'/'+total);const complete=result.state==='COMPLETE';status.textContent=(complete?'COMPROBACIÓN SUPERADA':'COMPROBACIÓN CON FALLOS')+' · '+result.passed+'/'+result.total+' · '+result.seconds+' s';out.textContent=JSON.stringify(result,null,2);out.hidden=false;save.disabled=copy.disabled=false;}catch(e){status.textContent='Error: '+String(e.message||e)}finally{run.disabled=false}};
  save.onclick=()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));const l=make('a');l.href=url;l.download='atlas-morfologia-diagnostico.json';l.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
  copy.onclick=async()=>{if(!result)return;try{await navigator.clipboard.writeText(JSON.stringify(result,null,2));status.textContent+=' · Informe copiado.'}catch(e){out.hidden=false;status.textContent+=' · Descarga el informe.'}};
  box.append(heading,description,run,save,copy,status,out);a.before(box);
 }
 for(const a of document.querySelectorAll('micro-atlas')){mount(a);mountDiagnostic(a);}
}
if(typeof customElements!=='undefined')customElements.whenDefined('micro-atlas').then(()=>install(customElements.get('micro-atlas')));
