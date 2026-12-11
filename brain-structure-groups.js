/* Keep all render primitives; group verified anatomical IDs and local source nodes. */
export function groupStructures(records,verified=false){
 const groups=new Map();
 for(const r of records){
   const key=verified&&r.id!=null?'id:'+String(r.id):(r.owner||r);
   let g=groups.get(key);
   if(!g){g={members:[],center:null};groups.set(key,g);}
   g.members.push(r);r.structure=g;
 }
 return [...groups.values()];
}
export const representative=r=>r?.structure?.members[0]??r;
export const structureMembers=r=>r?(r.structure?.members||[r]):[];
export const structureRecords=rs=>[...new Set(rs.map(representative))];
export const structureCount=rs=>structureRecords(rs).length;
export const motionCenter=r=>r.structure?.center||r.c0;
