import {createHash} from "node:crypto";
export function createGlossary(db){
 const col=db.collection("medical_translation_glossary");
 return {
  async list(){const s=await col.limit(1000).get();return s.docs.map(d=>({...d.data(),id:d.id}));},
  async save(input,uid){
   const data={};
   for(const l of ["ur","ps","fa","en"]){
    const v=input?.[l];if(typeof v!=="string"||!v.trim()||v.length>300)throw Error("All four approved terms required");data[l]=v.trim();
   }
   if(input.confirmed!==true)throw Error("Explicit human approval required");
   const id=createHash("sha256").update(data.ur.normalize("NFC")).digest("hex");
   await col.doc(id).set({...data,status:"approved",reviewerId:uid,reviewedAt:new Date().toISOString()});
   return id;
  }
 };
}
