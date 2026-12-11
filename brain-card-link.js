// Card links use explicit labels and anatomical groups, never geometric proximity.
const aliases=new Map([['cortex cerebri','cerebral cortex'],['cortex','cerebral cortex'],['lobus frontalis','frontal lobe'],['lobus parietalis','parietal lobe'],['lobus temporalis','temporal lobe'],['lobus occipitalis','occipital lobe'],['lobus limbicus','limbic lobe'],['insular cortex','insula'],['ventricular system','ventricles'],['cerebral ventricles','ventricles'],['basal nuclei','basal ganglia'],['amygdaloid body','amygdala']]);
export function canonicalCard(s){
 const k=String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[_-]/g,' ').replace(/\s+/g,' ').trim().replace(/^(left|right|bilateral)\s+/,'').replace(/\s*\((left|right|l|r)\)$/,'').replace(/\s+(left|right)$/,'').trim();
 return aliases.get(k)||k;
}
const categoryKeys={cortex:'cerebral cortex',meninges:'meninges',meninges_dura:'meninges',ventricles:'ventricles',basal_ganglia:'basal ganglia'};
const lobeKeys={frontal:'frontal lobe',parietal:'parietal lobe',temporal:'temporal lobe',occipital:'occipital lobe',insula:'insula',limbic:'limbic lobe'};
export function recordDescriptor(r,lobe){
 return {label:String(r.label||''),side:String(r.side||''),cat:String(r.cat||''),lobe:lobe||'',parent:String(r.match?.parent||r.meta?.bx_parent||''),ancestors:Array.isArray(r.match?.ta2)?r.match.ta2.filter(x=>typeof x==='string'):[]};
}
export function candidateKeys(d){
 if(!d||!d.label)return [];
 const label=canonicalCard(d.label),cat=d.cat;
 const values=[[label,'exact']];
 const parent=canonicalCard(d.parent);
 if(parent)values.push([parent,'group']);
 // Source TA2 entries are unordered collection labels, not a parent chain.
 if(cat==='diencephalon'){
   if(parent==='hypothalamus'||/\bhypothalamus\b/.test(label))values.push(['hypothalamus','group']);
   else if(parent==='thalamus'||label==='thalamus'||/\bnuclei of thalamus\b/.test(label))values.push(['thalamus','group']);
 }
 if(cat==='deep_grey'||cat==='basal_ganglia'){
   if(/^(caudate nucleus|putamen|globus pallidus(?: external| internal)?|nucleus accumbens|subthalamic nucleus|substantia nigra)$/.test(label))values.push(['basal ganglia','group']);
 }
 if(cat==='cortex'&&lobeKeys[d.lobe])values.push([lobeKeys[d.lobe],'group']);
 if(categoryKeys[d.cat])values.push([categoryKeys[d.cat],'group']);
 const seen=new Set();return values.filter(([key])=>key&&!seen.has(key)&&(seen.add(key),true));
}
export function cardForRecord(d,keys){
 const found=candidateKeys(d).find(([key])=>keys.has(key));return found?{key:found[0],kind:found[1]}:{key:canonicalCard(d?.label),kind:'unmatched'};
}
export function matchingRecords(records,key,describe){
 const k=canonicalCard(key);if(!k)return [];
 return records.map(r=>({record:r,desc:describe(r)})).filter(({desc})=>candidateKeys(desc).some(([a])=>a===k));
}
