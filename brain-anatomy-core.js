
export const lobes=[
{id:'frontal',color:0xd9a76e,labels:['Lóbulo frontal','Frontal lobe','Lobe frontal','Lobo frontale','Frontallappen'],body:['Movimiento voluntario, planificación, control ejecutivo y componentes del lenguaje.','Voluntary movement, planning, executive control and components of language.','Mouvement volontaire, planification, contrôle exécutif et composantes du langage.','Movimento volontario, pianificazione, controllo esecutivo e componenti del linguaggio.','Willkürbewegung, Planung, exekutive Kontrolle und Sprachfunktionen.']},
{id:'parietal',color:0x79b9ba,labels:['Lóbulo parietal','Parietal lobe','Lobe pariétal','Lobo parietale','Parietallappen'],body:['Integración somatosensorial, atención y representación espacial y corporal.','Somatosensory integration, attention, spatial and body representation.','Intégration somatosensorielle, attention, représentation spatiale et corporelle.','Integrazione somatosensoriale, attenzione, rappresentazione spaziale e corporea.','Somatosensorische Integration, Aufmerksamkeit, Raum- und Körperrepräsentation.']},
{id:'temporal',color:0x9b94cb,labels:['Lóbulo temporal','Temporal lobe','Lobe temporal','Lobo temporale','Temporallappen'],body:['Audición, reconocimiento, componentes del lenguaje y memoria en redes con estructuras temporales mediales.','Hearing, recognition, language components and memory in networks with medial temporal structures.','Audition, reconnaissance, composantes du langage et mémoire en réseau avec les structures temporales médiales.','Udito, riconoscimento, componenti del linguaggio e memoria in reti con strutture temporali mediali.','Hören, Wiedererkennen, Sprachfunktionen und Gedächtnis in Netzwerken mit medialen Temporalstrukturen.']},
{id:'occipital',color:0x7b9acb,labels:['Lóbulo occipital','Occipital lobe','Lobe occipital','Lobo occipitale','Okzipitallappen'],body:['Procesamiento visual, en cooperación con las vías visuales y regiones de asociación.','Visual processing in cooperation with visual pathways and association regions.','Traitement visuel en coopération avec les voies visuelles et les régions associatives.','Elaborazione visiva in cooperazione con vie visive e regioni associative.','Visuelle Verarbeitung im Zusammenspiel mit Sehbahnen und Assoziationsarealen.']},
{id:'insula',color:0xe9a4a5,labels:['Ínsula','Insula','Insula','Insula','Inselrinde'],body:['Interocepción, integración de señales viscerales y somáticas, gusto y participación en redes de saliencia.','Interoception, integration of visceral and somatic signals, taste and participation in salience networks.','Interoception, intégration des signaux viscéraux et somatiques, goût et participation aux réseaux de saillance.','Interocezione, integrazione di segnali viscerali e somatici, gusto e reti di salienza.','Interozeption, Integration viszeraler und somatischer Signale, Geschmack und Salienznetzwerke.']},
{id:'limbic',color:0x8eae84,labels:['Lóbulo límbico','Limbic lobe','Lobe limbique','Lobo limbico','Limbischer Lappen'],body:['Anillo cortical medial, que incluye regiones cinguladas y parahipocampales; participa en redes de memoria, emoción y motivación. No equivale al sistema límbico entero.','Medial cortical ring including cingulate and parahippocampal regions; contributes to memory, emotion and motivation networks. Not the entire limbic system.','Anneau cortical médial incluant les régions cingulaires et parahippocampiques ; participe aux réseaux de mémoire, émotion et motivation. Ne correspond pas à tout le système limbique.','Anello corticale mediale con regioni cingolate e paraippocampali; partecipa a reti di memoria, emozione e motivazione. Non coincide con tutto il sistema limbico.','Medialer Kortexring mit cingulären und parahippocampalen Regionen; beteiligt an Gedächtnis-, Emotions- und Motivationsnetzwerken. Nicht das gesamte limbische System.']}
];
export const targets=[
['falx',/\bfalx cerebri\b|\bcerebral falx\b/,['Hoz del cerebro','Falx cerebri','Faux du cerveau','Falce cerebrale','Hirnsichel']],
['tentorium',/\btentorium cerebelli\b|\bcerebellar tentorium\b/,['Tienda del cerebelo','Tentorium cerebelli','Tente du cervelet','Tentorio del cervelletto','Kleinhirnzelt']],
['callosum',/\bcorpus callosum\b|\bcallosal body\b/,['Cuerpo calloso','Corpus callosum','Corps calleux','Corpo calloso','Balken']],
['putamen',/\bputamen\b/,['Putamen','Putamen','Putamen','Putamen','Putamen']],
['caudate',/\bcaudate\b/,['Caudado','Caudate','Noyau caudé','Caudato','Nucleus caudatus']],
['pallidum',/\bglobus pallidus\b|\bpallidum\b/,['Globo pálido','Globus pallidus','Globus pallidus','Globo pallido','Globus pallidus']],
['thalamus',/\bthalamus\b/,['Tálamo','Thalamus','Thalamus','Talamo','Thalamus']],
['hypothalamus',/\bhypothalamus\b/,['Hipotálamo','Hypothalamus','Hypothalamus','Ipotalamo','Hypothalamus']],
['hippocampus',/\bhippocampus\b|\bhippocampal formation\b/,['Hipocampo','Hippocampus','Hippocampe','Ippocampo','Hippocampus']],
['amygdala',/\bamygdala\b|\bamygdaloid\b/,['Amígdala','Amygdala','Amygdale','Amigdala','Amygdala']],
['ventricles',/\bventricle\b|\bventricles\b|\bventricular system\b/,['Ventrículos','Ventricles','Ventricules','Ventricoli','Ventrikel']],
['fornix',/\bfornix\b/,['Fórnix','Fornix','Fornix','Fornice','Fornix']],
['septum',/\bseptum pellucidum\b/,['Septum pellucidum','Septum pellucidum','Septum pellucidum','Setto pellucido','Septum pellucidum']]
];
export const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();
const regionRegex={frontal:/\bfrontal(?: lobe)?\b|\blobus frontalis\b/,parietal:/\bparietal(?: lobe)?\b|\blobus parietalis\b/,temporal:/\btemporal(?: lobe)?\b|\blobus temporalis\b/,occipital:/\boccipital(?: lobe)?\b|\blobus occipitalis\b/,insula:/\binsul(?:a|ar)(?: lobe| cortex)?\b|\blobus insularis\b/,limbic:/\blimbic lobe\b|\blobus limbicus\b|^limbic$/};
export function lobeOf(r){
 if(!/cortex|cortical/.test(norm(r.cat)))return null;
 const fields=[r.region,...(Array.isArray(r.match?.ta2)?r.match.ta2:[])].map(norm);
 for(const f of fields)for(const l of lobes)if(regionRegex[l.id].test(f))return l.id;
 return null;
}
export function targetOf(r,key){
 const x=targets.find(a=>a[0]===key);
 if(!x)return false;
 const cat=canonicalCategory(r.cat),label=norm(r.label),parent=norm(r.match?.parent||r.meta?.bx_parent);
 if(key==='thalamus')return cat==='diencephalon'&&(parent==='thalamus'||label==='thalamus'||/\bnuclei of thalamus\b/.test(label));
 if(key==='hypothalamus')return cat==='diencephalon'&&(parent==='hypothalamus'||/\bhypothalamus\b/.test(label));
 if(key==='amygdala')return ['deep_grey','basal_ganglia'].includes(cat)&&(parent==='amygdaloid body'||x[1].test(label));
 if(key==='callosum')return cat==='white_matter'&&x[1].test(label);
 if(key==='hippocampus')return cat==='cortex'&&x[1].test(label);
 if(key==='ventricles')return cat==='ventricles'&&x[1].test(label);
 if(key==='falx'||key==='tentorium')return cat==='meninges'&&x[1].test(label);
 return x[1].test(label);
}
export function cerebralSide(r){const side=norm(r.side);if(!['left','right'].includes(side))return '';if(!['cortex','white matter','diencephalon','basal ganglia','deep grey','ventricles'].includes(norm(r.cat)))return '';return side;}
export function axisFromRecords(rs){
 const average=side=>{const a=rs.filter(r=>norm(r.cat)==='cortex'&&cerebralSide(r)===side&&r.c0);if(!a.length)return null;return [0,1,2].map(i=>a.reduce((v,r)=>v+r.c0.toArray()[i],0)/a.length)};
 const a=average('left'),b=average('right');if(!a||!b)return null;const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);return len>1e-5?d.map(v=>v/len):null;
}
export function deepSettings(r){const c=norm(r.cat),isTarget=targets.some(t=>targetOf(r,t[0]));if(isTarget)return {on:true,opacity:1};if(/cortex|cortical/.test(c))return {on:true,opacity:.08};if(['meninges','meninges dura'].includes(c))return {on:true,opacity:.28};if(['arteries','veins','venous sinuses','veins sinuses','cranial nerves'].includes(c))return {on:false,opacity:1};if(c==='tracts'||c==='white matter')return {on:true,opacity:.2};return {on:true,opacity:.48};}

export function canonicalCategory(c){const k=norm(c).replace(/ /g,'_');return ({meninges_dura:'meninges',veins_sinuses:'venous_sinuses'})[k]||k||'sin_clasificar'}
export function deepOpacity(r,layer,part){
 const preset=deepSettings(r).opacity;
 const clamp=x=>Math.max(0,Math.min(1,x));
 return part!=null?clamp(part/100):layer!=null?clamp(layer/100):preset;
}
export function preferredHit(hits,deep=false){const valid=hits.filter(h=>(h.object.material.clippingPlanes||[]).every(p=>p.distanceToPoint(h.point)>=0));return deep?(valid.find(h=>h.object.material.opacity>=.65)||valid[0]):valid[0]}
export function hemiVisible(r){return !['arteries','veins','venous_sinuses','cranial_nerves','tracts'].includes(canonicalCategory(r.cat))}
export function hemisphereViewVisible(r,side){
 // A medial view isolates only explicitly lateralised cerebral pieces.
 if(side==='left'||side==='right')return cerebralSide(r)===side;
 return hemiVisible(r);
}

export function framingRecords(records){
 const brainCategories=new Set(['cortex','cerebellum','brainstem','diencephalon','deep_grey','white_matter','ventricles','basal_ganglia']);
 const cerebral=records.filter(r=>brainCategories.has(canonicalCategory(r.cat)));
 return cerebral.some(r=>canonicalCategory(r.cat)==='cortex')?cerebral:records;
}
export function cameraFitDistance(radius,verticalFov,aspect){
 const vfov=verticalFov*Math.PI/360;
 const hfov=Math.atan(Math.tan(vfov)*Math.max(.05,aspect));
 return radius/Math.sin(Math.min(vfov,hfov))*1.12;
}
