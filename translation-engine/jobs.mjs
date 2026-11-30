import {translateDraft,languages} from "./core.mjs";
import {approvedGlossary,draftPatch} from "./provider.mjs";

// Storage adapter contract: atomicDraftUpdate must re-read the recipe in a
// transaction, run the callback, and apply only the returned dotted fields.
export async function processTranslation({id,lang,storage,provider}){
 if(!languages.includes(lang))throw Error("Unsupported target language");
 const recipe=await storage.getRecipe(id);
 const eligible=r=>r?.status==="draft"&&r.originalUrdu?.trim()&&!r.titles?.[lang]&&!r.translations?.[lang]&&!(lang==="ps"&&r.pashto);
 if(!eligible(recipe))return {state:"skipped"};
 const glossary=approvedGlossary(await storage.getGlossary(),(recipe.originalTitle||recipe.title)+" "+recipe.originalUrdu,lang);
 const result=await translateDraft({recipe,lang,glossary,provider:input=>provider(input,false),reviewer:input=>provider(input,true)});
 const saved=await storage.atomicDraftUpdate(id,current=>{
  if(!eligible(current)||current.originalUrdu!==recipe.originalUrdu||(current.originalTitle||current.title)!==(recipe.originalTitle||recipe.title))return null;
  return draftPatch(current,result);
 });
 return {state:saved?"needs_human_review":"skipped",flags:saved?result.flags:[]};
}

// Approved corrections only; never treat generated drafts as memory.
export function memoryRecord({source,target,lang,reviewerId,reviewedAt}){
 if(!languages.includes(lang)||![source,target,reviewerId,reviewedAt].every(x=>typeof x==="string"&&x.trim()))throw Error("Invalid approved correction");
 return {ur:source,[lang]:target,status:"approved",reviewerId,reviewedAt};
}
