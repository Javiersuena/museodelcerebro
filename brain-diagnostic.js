(()=>{
const translations={
 es:['Diagnóstico del visor 3D','Ejecuta una prueba real de carga, renderizado y controles. No envía datos. La vista vuelve al modo natural.','Ejecutar diagnóstico','Copiar informe','Ejecutando…','Informe listo. Cópialo y envíalo al equipo editorial.','No ha respondido el módulo 3D. El informe incluye el estado disponible.','Informe copiado.','Selecciona el texto y cópialo manualmente.'],
 en:['3D viewer diagnostics','Tests loading, rendering and controls. No data is sent. The natural view is restored.','Run diagnostics','Copy report','Running…','Report ready. Copy it for the editorial team.','The 3D module has not responded. Available status is included.','Report copied.','Select and copy the text manually.'],
 fr:['Diagnostic du visualiseur 3D','Teste le chargement, le rendu et les commandes. Aucune donnée envoyée. La vue naturelle est restaurée.','Lancer le diagnostic','Copier le rapport','En cours…','Rapport prêt. Copiez-le pour l’équipe éditoriale.','Le module 3D ne répond pas. État disponible inclus.','Rapport copié.','Sélectionnez et copiez le texte manuellement.'],
 it:['Diagnostica del visualizzatore 3D','Verifica caricamento, rendering e controlli. Nessun dato inviato. Ripristina la vista naturale.','Esegui diagnostica','Copia rapporto','In corso…','Rapporto pronto. Copialo per la redazione.','Il modulo 3D non risponde. Stato disponibile incluso.','Rapporto copiato.','Seleziona e copia il testo manualmente.'],
 de:['Diagnose des 3D-Viewers','Prüft Laden, Rendering und Steuerung. Keine Datenübertragung. Die natürliche Ansicht wird wiederhergestellt.','Diagnose starten','Bericht kopieren','Läuft…','Bericht bereit. Für die Redaktion kopieren.','Das 3D-Modul antwortet nicht. Verfügbarer Status enthalten.','Bericht kopiert.','Text auswählen und manuell kopieren.']
};
const $=id=>document.getElementById(id);
const tr=i=>(translations[$('brain-language-select')?.value]||translations.es)[i];
const errors=[];let ticket=0,timer=null,phase=null;
window.addEventListener('error',e=>{
 const target=e.target;
 if(target?.tagName==='SCRIPT'&&/brain-v2|brain-anatomy|brain-ui-language|brain-card-link|anatomy\/three|anatomy\/draco/.test(target.src||''))errors.push('SCRIPT '+new URL(target.src,location.href).pathname);
 else if(e.filename&&/brain-v2|brain-anatomy|anatomy\/three|anatomy\/draco/.test(e.filename))errors.push(String(e.message||'Script error').slice(0,240));
},true);
function setPhase(i){phase=i;$('diag-state').textContent=i==null?'':tr(i);}
function localize(){for(const el of document.querySelectorAll('[data-diag]'))el.textContent=tr(Number(el.dataset.diag));setPhase(phase);}
function complete(result,unavailable=false){
 clearTimeout(timer);timer=null;
 const checks=Array.isArray(result.checks)?result.checks:[];
 result.summary={passed:checks.filter(c=>c.pass).length,failed:checks.filter(c=>!c.pass).length,total:checks.length};
 result.scriptErrors=errors.slice(-10);
 $('diag-output').value=JSON.stringify(result,null,2);$('diag-output').hidden=false;
 $('diag-copy').disabled=false;$('diag-run').disabled=false;
 setPhase(unavailable?6:5);
}
function unavailable(){complete({version:'atlas-diagnostic-5',state:'NO_ENGINE_RESPONSE',checks:[],details:{status:$('status')?.textContent||'',webgl:$('checkWebgl')?.textContent||'',model:$('checkMesh')?.textContent||''}},true);}
$('diag-run').addEventListener('click',()=>{
 $('diag-run').disabled=true;$('diag-copy').disabled=true;$('diag-output').hidden=true;setPhase(4);
 const detail={ticket:++ticket,accepted:false};
 window.dispatchEvent(new CustomEvent('brain:diagnostic-request',{detail}));
 if(!detail.accepted){unavailable();return;}
 timer=setTimeout(unavailable,90000);
});
window.addEventListener('brain:diagnostic-result',e=>{if(e.detail?.ticket===ticket&&$('diag-run').disabled)complete(e.detail.result);});
$('diag-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('diag-output').value);setPhase(7)}catch(e){$('diag-output').focus();$('diag-output').select();setPhase(8)}});
$('brain-language-select')?.addEventListener('change',localize);
localize();
})();