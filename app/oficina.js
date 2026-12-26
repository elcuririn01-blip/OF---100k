'use strict';
const draftKey=id=>key+'-rascunho-'+id;
const briefKey=key+'-pedido';
let installPrompt=null,imported=null;
function getDraft(id){
 try{const d=JSON.parse(localStorage.getItem(draftKey(id)));if(d&&d.id===id&&templates[d.service]&&Array.isArray(d.rows))return d}catch{}
}
function clearDraft(id){try{localStorage.removeItem(draftKey(id))}catch{}}
function storeLocal(k,v){
 try{localStorage.setItem(k,v)}catch{toast('Não foi possível guardar o rascunho. Verifique o espaço do dispositivo.')}
}
function recordDraft(){
 if(work&&$('#editor'))storeLocal(draftKey(work.id),JSON.stringify(work));
}
function refreshOffice(){
 if(blocked)toast('Armazenamento indisponível. Verifique o espaço livre e reabra o app.');
 if($('#drafts')){
  for(const id of [0,...data.quotes.map(q=>q.id)]){
   const d=getDraft(id);if(!d)continue;
   const box=document.createElement('div');box.className='draft';
   const a=document.createElement('a');a.className='secondary';a.href=id?'#editar/'+id:'#novo';
   a.textContent='Continuar rascunho'+(d.client?' · '+d.client:'');
   box.append(a);box.insertAdjacentHTML('beforeend',btn('Descartar rascunho','discard:'+id,'','text'));
   $('#drafts').append(box);
  }

 }
 if($('[name=brief]'))try{$('[name=brief]').value=localStorage.getItem(briefKey)||''}catch{}
 if(location.hash==='#montar')recordDraft();
}
for(const type of ['input','change'])document.addEventListener(type,e=>{
 if(e.target.name==='brief')storeLocal(briefKey,e.target.value);
 if(e.target.closest('#editor')||e.target.dataset.prop||e.target.matches('[name=service]'))recordDraft();
});
document.addEventListener('submit',e=>{if(e.target.id==='extra')recordDraft()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;updateInstall()});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;updateInstall();
 if($('.launchTip'))$('.launchTip').textContent='Instalação concluída. Abra Serralheria pelo ícone do app.';
});
async function installOffice(){
 const evt=installPrompt;if(!evt)return;
 installPrompt=null;updateInstall();
 try{await evt.prompt();await evt.userChoice}catch{toast('Use a opção de instalar no menu do navegador.')}
}
function exportOffice(){
 if(blocked){toast('Não foi possível ler os dados. Não apague o armazenamento.');return}
 if(localStorage.getItem(key)!==lastSaved){toast('Os dados mudaram. Reabra a oficina para exportar a versão atual.');return}
 const drafts=[0,...data.quotes.map(q=>q.id)].map(getDraft).filter(Boolean);
 const backup={...data,drafts,brief:readBrief()};
 download(new File([JSON.stringify(backup)],'Oficina-'+today()+'.json',{type:'application/json'}));
}
function replaceOffice(backup){
 if(blocked||localStorage.getItem(key)!==lastSaved){toast('Reabra a oficina antes de importar.');return false}
 const {drafts,brief,...db}=backup,old=data;
 const keys=new Set([briefKey,draftKey(0),...old.quotes.map(q=>draftKey(q.id)),...db.quotes.map(q=>draftKey(q.id))]);
 const previous=new Map();
 try{
  for(const k of keys)previous.set(k,localStorage.getItem(k));
  for(const k of keys)localStorage.removeItem(k);
  for(const draft of drafts)localStorage.setItem(draftKey(draft.id),JSON.stringify(draft));
  if(brief)localStorage.setItem(briefKey,brief);
  data=db;
  if(saveDb())return true;
 }catch{toast('Não foi possível importar. Verifique o espaço disponível.')}
 data=old;
 for(const k of previous.keys())localStorage.removeItem(k);
 for(const [k,v] of previous)if(v!==null)localStorage.setItem(k,v);
 return false;
}
function checkBackup(d){
 const check=ok=>{if(!ok)throw Error('Cópia inválida')};
 const price=n=>Number.isFinite(n)&&n>=0&&n<=99999999;
 const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&dateKey(new Date(v+'T12:00:00'))===v;
 check(d&&d.shop&&Array.isArray(d.quotes)&&Array.isArray(d.prices)&&Array.isArray(d.extras));
 check(d.prices.length===templates.length&&d.prices.every(p=>Array.isArray(p)&&p.length===2&&p.every(price)));
 check(d.extras.length===extraRows.length&&d.extras.every(price));
 check(['name','phone','city','terms','guarantee','logo'].every(k=>typeof d.shop[k]==='string'));
 check(!d.shop.logo||/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(d.shop.logo));
 check(Number.isInteger(+d.shop.days)&&+d.shop.days>=1&&+d.shop.days<=365);
 const ids=new Set();
 for(const q of d.quotes){
  check(Number.isSafeInteger(q.id)&&q.id>0&&!ids.has(q.id));ids.add(q.id);
  check(Number.isInteger(q.service)&&templates[q.service]&&Number.isInteger(q.status)&&statuses[q.status]&&date(q.date)&&(!q.reminder||date(q.reminder)));
  check(['phone','client','address','notes','name'].every(k=>typeof q[k]==='string'));
  check(Array.isArray(q.rows)&&q.rows.length&&q.rows.every(r=>typeof r.label==='string'&&['mat','mo','extra'].includes(r.kind)&&amount(r.qty)>0&&amount(r.price)>=0));
  check(totals(q)?.total>0&&amount(q.qty)>0);
 }
 d.notebook??=[];d.drafts??=[];d.brief??='';
 check(Array.isArray(d.notebook)&&Array.isArray(d.drafts)&&typeof d.brief==='string');
 const notes=new Set();
 for(const n of d.notebook){
  check(typeof n.id==='string'&&/^[a-f0-9]{4,32}$/.test(n.id)&&!notes.has(n.id)&&typeof n.title==='string'&&typeof n.body==='string'&&Number.isSafeInteger(n.time));
  notes.add(n.id);
 }
 for(const q of d.drafts){
  check((q.id===0||ids.has(q.id))&&Number.isInteger(q.service)&&templates[q.service]&&Array.isArray(q.rows));
  check(['client','phone','address','notes','name','width','height','qty','margin'].every(k=>typeof q[k]==='string'));
  check(q.rows.every(r=>typeof r.label==='string'&&typeof r.price==='string'&&typeof r.qty==='string'&&['mat','mo','extra'].includes(r.kind)));
 }
 d.seq=d.quotes.reduce((n,q)=>Math.max(n,q.id+1),Number.isSafeInteger(d.seq)&&d.seq>0?d.seq:1);
 return d;
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='restore')return;
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>12*1024*1024)throw Error();
  imported=checkBackup(JSON.parse(await file.text()));
  show('Importar cópia?', '<p>A cópia tem '+imported.quotes.length+' orçamento(s) e '+imported.notebook.length+' anotação(ões). Ela substituirá os dados e rascunhos atuais deste dispositivo. Exporte antes se quiser guardá-los.</p>'+btn('Substituir dados','acceptImport','','primary'));
 }catch{imported=null;toast('Arquivo inválido. Selecione a cópia JSON exportada pela oficina.')}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const [action,arg]=el.dataset.action.split(':');
 switch(action){
 case 'install':installOffice();break;
 case 'add':case 'del':recordDraft();break;
 case 'fillExample':storeLocal(briefKey,$('[name=brief]').value);break;
 case 'discard':show('Descartar rascunho?',btn('Descartar alterações','drop:'+arg,'trash','primary danger'));break;
 case 'drop':clearDraft(+arg);render();break;
 case 'export':exportOffice();break;
 case 'acceptImport':{
  if(!imported)return;
  dialog.close();if(!replaceOffice(imported))return;
  imported=null;go('inicio');toast('Cópia importada.');break
 }
 }
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/app/sw.js',{scope:'/app/',updateViaCache:'none'}).catch(()=>toast('Sem acesso offline. Reconecte e abra novamente.'));
window.addEventListener('hashchange',render);
matchMedia('(display-mode: standalone)').addEventListener?.('change',render);
if(inOffice()&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
render();
