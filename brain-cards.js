import {canonicalCard,cardForRecord} from "/brain-card-link.js";
import {queryItems} from '/js/wix/items.js';
const langs=['es','en','fr','it','de'];
const words={
es:['Idioma','Biblioteca anatómica','Seleccionar ficha','Fuente científica','Revisión especializada pendiente','No hay ficha específica para esta estructura','Cargando fichas','No se pudieron cargar las fichas','Fichas disponibles'],
en:['Language','Anatomy library','Choose a card','Scientific source','Specialist review pending','No specific card for this structure','Loading cards','Cards could not be loaded','Available cards'],
fr:['Langue','Bibliothèque anatomique','Choisir une fiche','Source scientifique','Validation spécialisée en attente','Aucune fiche spécifique pour cette structure','Chargement des fiches','Impossible de charger les fiches','Fiches disponibles'],
it:['Lingua','Biblioteca anatomica','Scegli una scheda','Fonte scientifica','Revisione specialistica in attesa','Nessuna scheda specifica per questa struttura','Caricamento schede','Impossibile caricare le schede','Schede disponibili'],
de:['Sprache','Anatomiebibliothek','Karte auswählen','Wissenschaftliche Quelle','Fachliche Prüfung ausstehend','Keine spezifische Karte für diese Struktur','Karten werden geladen','Karten konnten nicht geladen werden','Verfügbare Karten']};
let lang='es',rows=[],key='',state='loading',mesh=null,cardKind='',result=null;
const $=id=>document.getElementById(id);
const canonical=canonicalCard;
const linkWords={"es":["Mostrar mallas en 3D","El modelo 3D no está cargado. La ficha sigue disponible.","No se han identificado mallas para esta ficha.","Mallas correspondientes","Se muestran las primeras 80 mallas.","Ficha de grupo anatómico; no describe específicamente la pieza seleccionada.","Selecciona la malla que quieres explorar.","Modelo de referencia"],"en":["Find meshes in 3D","The 3D model is not loaded. The card remains available.","No meshes have been identified for this card.","Matching meshes","Showing the first 80 meshes.","Anatomical group card; not a specific description of the selected part.","Choose the mesh you want to explore.","Reference model"],"fr":["Rechercher les maillages en 3D","Le modèle 3D n’est pas chargé. La fiche reste disponible.","Aucun maillage identifié pour cette fiche.","Maillages correspondants","Les 80 premiers maillages sont affichés.","Fiche de groupe anatomique ; elle ne décrit pas spécifiquement la pièce sélectionnée.","Choisissez le maillage à explorer.","Modèle de référence"],"it":["Cerca le mesh in 3D","Il modello 3D non è caricato. La scheda resta disponibile.","Nessuna mesh identificata per questa scheda.","Mesh corrispondenti","Sono mostrate le prime 80 mesh.","Scheda del gruppo anatomico; non descrive specificamente la parte selezionata.","Scegli la mesh da esplorare.","Modello di riferimento"],"de":["Modelle in 3D finden","Das 3D-Modell ist nicht geladen. Die Karte bleibt verfügbar.","Für diese Karte wurden keine Modelle identifiziert.","Passende Modelle","Die ersten 80 Modelle werden angezeigt.","Karte einer anatomischen Gruppe; keine spezifische Beschreibung des gewählten Teils.","Wählen Sie das zu erkundende Modell.","Referenzmodell"]};
const sideWords={left:['izquierdo','left','gauche','sinistro','links'],right:['derecho','right','droit','destro','rechts'],median:['medial','midline','médian','mediano','median']};
function resolveMeshCard(){
 if(!mesh)return;
 const available=new Set(rows.filter(r=>r.lang===lang).map(r=>canonical(r.key)));
 const picked=cardForRecord(mesh,available);
 key=picked.key;cardKind=picked.kind;
}
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;}
function viewLinks(panel){
 const t=linkWords[lang];
 if(cardKind==='group'){const p=document.createElement('p');p.className='note';p.textContent=t[5];panel.append(p)}
 const launch=button(t[0],()=>{result=null;window.dispatchEvent(new CustomEvent('brain:card-request',{detail:key}))});
 panel.append(launch);
 if(!result)return;
 const status=document.createElement('p');status.className='note';status.setAttribute('role','status');
 status.textContent=!result.loaded?t[1]:!result.count?t[2]:t[3]+': '+result.count+' · '+t[6]+(result.count>80?' '+t[4]:'');
 panel.append(status);
 if(result.entries?.length){
 const list=document.createElement('div');list.className='items';
 for(const item of result.entries){
 const side=sideWords[item.side]?.[langs.indexOf(lang)]||item.side;
 list.append(button(item.label+(side?' · '+side:''),()=>window.dispatchEvent(new CustomEvent('brain:card-pick',{detail:{ticket:result.ticket,i:item.i}}))));
 }panel.append(list);
 }
}
window.addEventListener('brain:card-result',e=>{result=e.detail;render()});

function render(){resolveMeshCard();const t=words[lang];$('lang-label').textContent=t[0];$('library-title').textContent=t[1];const list=$('anatomy-directory');list.replaceChildren(new Option(t[2],''));const available=rows.filter(r=>r.lang===lang).sort((a,b)=>a.order-b.order);for(const r of available)list.add(new Option(r.title,canonical(r.key)));list.value=key;$('cards-count').textContent=state==='loading'?t[6]:state==='error'?t[7]:t[8]+': '+available.length;const panel=$('scientific-card');panel.replaceChildren();if(key){const r=available.find(r=>canonical(r.key)===key);if(r){const h=document.createElement('h3'),p=document.createElement('p'),n=document.createElement('p');h.textContent=r.title;p.textContent=r.body;n.textContent=t[4];n.className='note';panel.append(h,p,n);try{const u=new URL(r.source);if(u.protocol==='https:'){const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=t[3]+' ↗';panel.append(a)}}catch{}viewLinks(panel)}else panel.textContent=state==='loading'?t[6]:state==='error'?t[7]:t[5];}}
$('brain-language-select').addEventListener('change',e=>{if(langs.includes(e.target.value)){lang=e.target.value;render()}});
$('anatomy-directory').onchange=e=>{mesh=null;cardKind='';result=null;key=e.target.value;render()};
window.addEventListener('brain:selected',e=>{mesh=typeof e.detail==='string'?(e.detail?{label:e.detail}:null):e.detail;key=mesh?canonical(mesh.label):'';cardKind='';result=null;render()});
lang=langs.includes($('brain-language-select').value)?$('brain-language-select').value:'es';render();
try{let skip=0;for(let i=0;i<20;i++){const p=await queryItems('BrainAnatomyCards',{limit:100,skip});rows.push(...p.items);if(!p.hasNext||!p.items.length)break;skip+=p.items.length;}state='ready'}catch(e){state='error';console.error(e)}render();