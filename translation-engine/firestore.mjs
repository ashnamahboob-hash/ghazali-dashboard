// Firebase Admin SDK adapter. The caller must provide an authenticated server-side Firestore instance.
export function createStorage(db){
 const recipes=db.collection("mufrad_aza_recipes");
 const glossary=db.collection("medical_translation_glossary");
 return {
  async getRecipe(id){const s=await recipes.doc(id).get();return s.exists?{...s.data(),id:s.id}:null},
  async getGlossary(){const s=await glossary.where("status","==","approved").limit(1000).get();return s.docs.map(d=>d.data())},
  async atomicDraftUpdate(id,callback){
   const ref=recipes.doc(id);
   return db.runTransaction(async tx=>{
    const snapshot=await tx.get(ref);
    if(!snapshot.exists)return false;
    const patch=callback({...snapshot.data(),id:snapshot.id});
    if(!patch)return false;
    tx.update(ref,patch);
    return true;
   });
  }
 };
}
