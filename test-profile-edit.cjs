const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=path=>fs.readFileSync(path,'utf8');
const src=read('app/js/account-v2.js');
let elements={},focus='',out,save;
const elt=id=>({hidden:false,attrs:{},setAttribute(k,v){this.attrs[k]=v;if(k==='hidden')this.hidden=true;},focus(){focus=id;}});
const makeCopy=()=>Object.fromEntries(['ps','fa','ur','en'].map(x=>[x,{name:'Name',save:'Save'}]));
const ctx={lang:'en',view:'usr',accountSignedIn:true,accountReady:true,accountBusy:false,accountFailed:false,accountEmail:'example@example.invalid',accountDisplayName:'Example User',accountMessage:'',
 authCopy:makeCopy(),accountExtra:makeCopy(), I:{},provinces:['Kandahar'],document:{getElementById:id=>elements[id]},
 esc:x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),
 authText(){return ctx.authCopy[ctx.lang]},beginAccountAction(method,args){save={method,args};},
 receiveAccountState(ready,google,signedIn,email,failed,name,verified,message){Object.assign(ctx,{accountReady:ready,accountSignedIn:signedIn,accountEmail:email,accountFailed:failed,accountDisplayName:name,accountMessage:message});ctx.render();},
 render(){
  if(ctx.view!=='usr'||!ctx.accountSignedIn){elements={};return}
  out=ctx.a2profileCard('');
  const form=elt('form'),edit=elt('edit'),status=elt('status'),name=elt('name');
  form.hidden=/<form[^>]* hidden>/.test(out);
  form.elements={namedItem:k=>k==='displayName'?name:null};
  edit.hidden=!form.hidden;
  status.classList={remove(){}};
  elements={'a2-profile-form':form,'a2-profile-edit':edit,'auth-status':status};
 }
};
ctx.window=ctx;
vm.createContext(ctx);vm.runInContext(src,ctx);
ctx.receiveProfile({occupation:'herbalist',organization:'Clinic'});
for(const [lang,label] of [['ps','پروفایل سمول'],['fa','ویرایش پروفایل'],['ur','پروفائل میں ترمیم'],['en','Edit profile']]){
 ctx.lang=lang;ctx.render();
 assert.match(out,/<form[^>]* hidden>/);assert.ok(out.includes(label));
 assert.match(out,/aria-expanded="false"/);
 ctx.a2ToggleProfile(true);
 assert.equal(elements['a2-profile-form'].hidden,false);
 assert.equal(elements['a2-profile-edit'].attrs['aria-expanded'],'true');
 assert.equal(focus,'name');
 ctx.a2RecordProfileEdit({target:{name:'organization',value:'Draft <clinic>'}});
 ctx.render();
 assert.doesNotMatch(out,/<form[^>]* hidden>/);
 assert.match(out,/value="Draft &lt;clinic>"/);
 ctx.a2ToggleProfile(false);
 assert.match(out,/<form[^>]* hidden>/);
 assert.match(out,/value="Clinic"/);assert.equal(focus,'edit');
}
ctx.a2ToggleProfile(true);
ctx.a2RecordProfileEdit({target:{name:'organization',value:'New clinic'}});
ctx.saveProfileForm({preventDefault(){},currentTarget:{elements:Object.fromEntries(Object.entries({displayName:'Example User',occupation:'herbalist',organization:'New clinic',province:'',phone:''}).map(([k,value])=>[k,{value}]))}});
assert.equal(save.method,'saveProfile');assert.equal(save.args[0].organization,'New clinic');
const state=(failed,message)=>ctx.receiveAccountState(true,false,true,ctx.accountEmail,failed,'Example User',true,message);
state(true,'failed');
assert.doesNotMatch(out,/<form[^>]* hidden>/);assert.match(out,/value="New clinic"/);
ctx.receiveProfile({occupation:'herbalist',organization:'New clinic'});
state(false,'profile_ok');
assert.match(out,/<form[^>]* hidden>/);assert.match(out,/Profile saved/);assert.equal(focus,'edit');
ctx.a2ToggleProfile(true);
ctx.a2RecordProfileEdit({target:{name:'organization',value:'Discard on return'}});
ctx.view='set';ctx.render();ctx.view='usr';ctx.render();
assert.match(out,/<form[^>]* hidden>/);assert.doesNotMatch(out,/Discard on return/);
ctx.NativeAccount={};ctx.render();
assert.match(out,/saveOnlineProfile\(event\)" hidden/);assert.match(out,/id="account-name"/);
assert.doesNotMatch(out,/id="prof-job"/);
assert.match(read('app/css/account-v2.css'),/#a2-profile-form\\?\[hidden\][^{]*\{display:none\}/);
console.log('Profile: closed by default, localized edit and cancel, discard, failed/successful save, navigation and native fallback.');
