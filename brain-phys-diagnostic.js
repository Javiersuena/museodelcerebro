(()=>{
'use strict';
const q=new URLSearchParams(location.search),lang=['es','en','fr','it','de'].includes(q.get('lang'))?q.get('lang'):'es';
const W={es:['Diagnóstico funcional','Ejecutar pruebas','Copiar informe','Pruebas en curso','Informe completo','Error de diagnóstico','Informe copiado','Selecciona y copia el informe','Prueba de funcionamiento real; no certificación clínica.'],en:['Functional diagnostic','Run checks','Copy report','Running checks','Report complete','Diagnostic error','Report copied','Select and copy the report','Runtime checks, not clinical certification.'],fr:['Diagnostic fonctionnel','Exécuter les tests','Copier le rapport','Tests en cours','Rapport complet','Erreur de diagnostic','Rapport copié','Sélectionnez et copiez le rapport','Tests de fonctionnement, non certification clinique.'],it:['Diagnostica funzionale','Esegui test','Copia rapporto','Test in corso','Rapporto completo','Errore diagnostico','Rapporto copiato','Seleziona e copia il rapporto','Test di funzionamento, non certificazione clinica.'],de:['Funktionsdiagnose','Tests ausführen','Bericht kopieren','Tests laufen','Bericht vollständig','Diagnosefehler','Bericht kopiert','Bericht auswählen und kopieren','Funktionsprüfung, keine klinische Zertifizierung.']}[lang];
const errors=[];const add=e=>{if(errors.length<40)errors.push(String(e.message||e.reason||e.target?.src||'Unknown error'))};
window.addEventListener('error',add,true);window.addEventListener('unhandledrejection',add);
function init(){
 const link=document.getElementById('phys-diagnostic-link'),box=document.getElementById('phys-diagnostics');if(!link||!box)return;
 link.textContent=W[0];const url=new URL(location.href);url.searchParams.set('diagnostic','1');link.href=url.href;
 if(q.get('diagnostic')!=='1')return;
 box.hidden=false;box.lang=lang;const heading=box.querySelector('h2'),run=box.querySelector('[data-run]'),copy=box.querySelector('[data-copy]'),status=box.querySelector('[role=status]'),out=box.querySelector('textarea');heading.textContent=W[0];box.querySelector('[data-notice]').textContent=W[8];run.textContent=W[1];copy.textContent=W[2];copy.disabled=true;
 run.onclick=async()=>{run.disabled=true;copy.disabled=true;out.value='';status.textContent=W[3];let report;try{
  await Promise.race([customElements.whenDefined('physiology-atlas'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Component not registered')),10000))]);
  const atlas=document.querySelector('physiology-atlas');
  if(typeof atlas?.runDiagnostic!=='function')throw Error('Missing diagnostic method');
  report=await atlas.runDiagnostic(p=>{status.textContent=W[3]+' · '+p.passed+'/'+p.tested+' · '+p.last;});
  const extra=[];for(const method of ['runHormoneDiagnostic','runCardiacDiagnostic','runGutDiagnostic','runRewardDiagnostic']){try{if(typeof atlas[method]!=='function')throw Error('Missing '+method);const r=await atlas[method]();extra.push({method,...r});}catch(e){extra.push({method,total:1,passed:0,checks:[{id:method,ok:false,error:String(e.message||e)}]});}}report.baseVersion=report.version;report.version='phys-diagnostic-2';report.extensions=extra;report.passed+=extra.reduce((a,r)=>a+r.passed,0);report.total+=extra.reduce((a,r)=>a+r.total,0);report.failed.push(...extra.flatMap(r=>r.checks.filter(c=>!c.ok).map(c=>c.id)));status.textContent=W[4]+' · '+report.passed+'/'+report.total;
 }catch(e){report={version:'phys-diagnostic-1',state:'ERROR',error:String(e.stack||e)};status.textContent=W[5]}
 report.browserErrors=[...errors];out.value=JSON.stringify(report,null,2);copy.disabled=false;run.disabled=false;};
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.value);status.textContent=W[6]}catch{out.focus();out.select();status.textContent=W[7]}};
 requestAnimationFrame(()=>run.click());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
