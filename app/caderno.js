'use strict';
const inOffice=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const isApple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroid=/Android/i.test(navigator.userAgent);
function installationPage(){
 document.querySelector('header').hidden=true;
 view.className='setup';
 const steps=isApple?['Abra este endereço no <b>Safari</b>.','Toque em <b>Compartilhar</b> e escolha <b>Adicionar à Tela de Início</b>.','Se aparecer, ative <b>Abrir como App da Web</b>. Toque em <b>Adicionar</b>.']:
 isAndroid?['Abra este endereço no <b>Chrome</b>.','No menu <b>⋮</b>, toque em <b>Adicionar à tela inicial</b>.','Escolha <b>Instalar aplicativo</b> e confirme.']:
 ['Abra este endereço no <b>Chrome ou Edge</b>.','Clique no ícone de instalação na barra de endereço ou no menu do navegador.','Confirme em <b>Instalar</b>. No Safari do Mac, use Arquivo → Adicionar ao Dock.'];
 const hasData=lastSaved||getDraft(0)||readBrief();
 view.innerHTML=`<section class="panel setupCard">
 <div class="setupHead"><img src="/app/icone-180.png" alt="" width="62" height="62"><strong>Serralheria<br>no <b>Preço</b> Certo</strong></div>
 <h1>Instale o app para entrar</h1>
 <p class="hint">Abra a oficina pelo ícone do app para guardar anotações e fazer orçamentos mesmo sem internet.</p>
 ${hasData?'<aside class="notice">Já existem dados neste navegador. Antes de instalar, guarde uma cópia. Se a oficina abrir vazia, use Minha oficina → Importar cópia.'+btn('Exportar dados','export','download-simple','secondary wide')+'</aside>':''}
 <button type="button" class="primary" data-action="install" hidden>${ic('download-simple')} Instalar aplicativo</button>
 <div id="installSteps"><h2>${isApple?'No iPhone ou iPad':isAndroid?'No Android':'No computador'}</h2>
 <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol></div>
 <p class="launchTip" role="status">Já instalou? Abra <b>Serralheria</b> pelo ícone do aplicativo.</p>
 <details><summary>Não aparece a opção de instalar?</summary><p class="hint">Saia do navegador interno do WhatsApp ou Instagram. Copie o link e abra no Safari do iPhone ou no Chrome do Android. Use uma janela normal e conecte-se à internet na primeira abertura.</p>${btn('Copiar link','copyApp','copy','secondary wide')}</details>
 </section>`;
 updateInstall();
}
function updateInstall(){
 const button=$('[data-action=install]');
 if(button)button.hidden=!installPrompt;
}
function readBrief(){try{return localStorage.getItem(briefKey)||''}catch{return ''}}
function notebook(){
 return title('Anotações')+`<div class="toolbar"><input id="noteSearch" type="search" aria-label="Buscar anotações" placeholder="Buscar anotações"><a class="primary" href="#nota/nova">${ic('plus')} Nova</a></div>
 <p class="hint">Para uso da oficina. Estas anotações ficam neste aparelho e não aparecem no PDF do cliente.</p>
 <div id="notebook">${data.notebook.map(n=>`<a class="noteLink" href="#nota/${n.id}"><b>${esc(n.title.trim()||'Sem título')}</b><span>${esc(n.body.slice(0,150))}</span><small>${new Date(n.time).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</small></a>`).join('')}</div>
 <p id="noNotes" class="hint" ${data.notebook.length?'hidden':''}>${data.notebook.length?'Nenhuma anotação encontrada.':'Toque em Nova para anotar medidas, compras ou recados.'}</p>`;
}
function editNote(id){
 const n=data.notebook.find(row=>row.id===id);
 if(!n&&id!=='nova')return notebook();
 return title(n?'Editar anotação':'Nova anotação','anotacoes')+`<section class="panel" id="noteEditor" data-id="${n?.id||''}">
 <label>Título<input id="noteTitle" maxlength="120" placeholder="Ex. Portão da Ana" value="${esc(n?.title||'')}"></label>
 <label>Anotação<textarea rows="9" id="noteText" maxlength="15000" placeholder="Medidas, materiais, telefone ou recado…">${esc(n?.body||'')}</textarea></label>
 <small id="savedNote" role="status">${n?'Salvo neste aparelho':'O app salva enquanto você escreve.'}</small>
 ${btn('Concluir','finishNote','check','primary')}
 <button type="button" data-action="forgetNote" class="text danger" ${n?'':'hidden'}>Excluir anotação</button></section>`;
}
function writeNote(){
 const editor=$('#noteEditor'),status=$('#savedNote');
 const title=$('#noteTitle').value,body=$('#noteText').value;
 if(!title.trim()&&!body.trim()&&!editor.dataset.id)return true;
 const id=editor.dataset.id||Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('');
 const prev=data.notebook;
 data.notebook=[{id,title,body,time:Date.now()},...prev.filter(n=>n.id!==id)];
 if(!saveDb()){
  data.notebook=prev;status.textContent='Não foi salvo. Copie o texto antes de sair.';status.className='danger';return false;
 }
 if(!editor.dataset.id){editor.dataset.id=id;history.replaceState(null,'','#nota/'+id);$('[data-action=forgetNote]').hidden=false}
 status.textContent='Salvo neste aparelho';status.className='';return true;
}
document.addEventListener('input',e=>{
 if(e.target.closest('#noteEditor'))writeNote();
 if(e.target.id==='noteSearch'){
  const query=plain(e.target.value.trim());
  $$('.noteLink').forEach((el,i)=>{const n=data.notebook[i];el.hidden=!plain(n.title+' '+n.body).includes(query)});
  $('#noNotes').hidden=!!$('.noteLink:not([hidden])');
 }
});
document.addEventListener('click',async e=>{
 const action=e.target.closest('[data-action]')?.dataset.action;
 if(action==='copyApp'){
  const url=location.origin+'/app/';
  try{await navigator.clipboard.writeText(url);toast('Link copiado.')}catch{window.prompt('Copie este endereço',url)}
 }
 if(!inOffice())return;
 if(action==='finishNote'&&writeNote())go('anotacoes');
 if(action==='forgetNote')show('Excluir anotação?',btn('Confirmar exclusão','eraseNote','trash','primary danger'));
 if(action==='eraseNote'){
  const old=data.notebook;data.notebook=old.filter(n=>n.id!==$('#noteEditor').dataset.id);
  dialog.close();if(saveDb())go('anotacoes');else data.notebook=old;
 }
});
