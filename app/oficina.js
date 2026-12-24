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
 if(blocked)toast('Armazenamento indisponível. Abra no navegador normal e confira os dados antes de continuar.');
 if($('#drafts')){
  for(const id of [0,...data.quotes.map(q=>q.id)]){
   const d=getDraft(id);if(!d)continue;
   const box=document.createElement('div');box.className='draft';
   const a=document.createElement('a');a.className='secondary';a.href=id?'#editar/'+id:'#novo';
   a.textContent='Continuar rascunho'+(d.client?' · '+d.client:'');
   box.append(a);box.insertAdjacentHTML('beforeend',btn('Descartar rascunho','discard:'+id,'','text'));
   $('#drafts').append(box);
  }
  if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)$('.installBox').hidden=true;
 }
 if($('[name=brief]'))try{$('[name=brief]').value=localStorage.getItem(briefKey)||''}catch{}
 if(location.hash==='#montar')recordDraft();
}
for(const type of ['input','change'])document.addEventListener(type,e=>{
 if(e.target.name==='brief')storeLocal(briefKey,e.target.value);
 if(e.target.closest('#editor')||e.target.dataset.prop||e.target.matches('[name=service]'))recordDraft();
});
document.addEventListener('submit',e=>{if(e.target.id==='extra')recordDraft()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;if($('.installBox'))$('.installBox').hidden=true});
async function installOffice(){
 if(installPrompt){
  const evt=installPrompt;installPrompt=null;
  try{await evt.prompt();await evt.userChoice;return}catch{}
 }
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const apple='<h3>iPhone e iPad</h3><ol><li>Abra este link no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer, ative <b>Abrir como App da Web</b> e toque em <b>Adicionar</b>.</li></ol>';
 const android='<h3>Android</h3><ol><li>Abra o link no <b>Chrome</b>.</li><li>Toque no menu ⋮ e em <b>Adicionar à tela inicial</b> ou <b>Instalar aplicativo</b>.</li><li>Confirme a instalação.</li></ol>';
 show('Adicionar à tela inicial',(ios?apple:android+apple)+'<p class="hint">Se você já criou orçamentos, exporte seus dados em Minha oficina antes de instalar. Abra o app conectado pela primeira vez. O ditado e o envio podem precisar de internet.</p>');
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
 d.seq=d.quotes.reduce((n,q)=>Math.max(n,q.id+1),Number.isSafeInteger(d.seq)&&d.seq>0?d.seq:1);
 return d;
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='restore')return;
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>12*1024*1024)throw Error();
  imported=checkBackup(JSON.parse(await file.text()));
  show('Importar cópia?', '<p>A cópia tem '+imported.quotes.length+' orçamento(s). Ela substituirá os dados e rascunhos atuais deste dispositivo. Exporte antes se quiser guardá-los.</p>'+btn('Substituir dados','acceptImport','','primary'));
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
 case 'export':download(new File([JSON.stringify(data)],'Oficina-'+today()+'.json',{type:'application/json'}));break;
 case 'acceptImport':{
  if(!imported)return;
  const old=data;data=imported;
  if(!saveDb()){data=old;dialog.close();return}
  imported=null;clearDraft(0);for(const q of old.quotes)clearDraft(q.id);
  try{localStorage.removeItem(briefKey)}catch{}
  dialog.close();go('inicio');toast('Cópia importada.');break
 }
 }
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/app/sw.js',{scope:'/app/',updateViaCache:'none'}).catch(()=>toast('Sem acesso offline. Reconecte e abra novamente.'));
render();
