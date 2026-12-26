'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], view=$('#view'), dialog=$('#dialog');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=i=>'<i aria-hidden="true" class="ph-bold ph-'+i+'"></i>';
const art=(name,cls='')=>'<img class="art '+cls+'" src="/app/ilustracoes/'+name+'.svg" alt="">';
const btn=(label,id,icon='',cls='')=>`<button type="button" class="${cls}" data-action="${id}">${icon?ic(icon):''}${label}</button>`;
const input=(label,key,value='',type='text',extra='')=>`<label>${label}<input ${type==='money'?'inputmode="decimal"':'type="'+type+'"'} name="${key}" value="${esc(type==='money'?String(value).replace(/^(\d+)\.(\d{1,2})$/,'$1,$2'):value)}" maxlength="${type==='money'?12:100}" ${extra}></label>`;
const textarea=(label,key,value,extra='')=>`<label>${label}<textarea name="${key}" rows="3" maxlength="900" ${extra}>${esc(value)}</textarea></label>`;
const options=(values,sel)=>values.map((v,i)=>`<option value="${i}" ${i===+sel?'selected':''}>${esc(v)}</option>`).join('');
const dropdown=(label,key,values,sel)=>`<label>${label}<select name="${key}">${options(values,sel)}</select></label>`;
const key='serralheria-oficina-3', statuses=['Em aberto','Enviado','Aprovado','Recusado'];
const title=(heading,back='inicio')=>`<div class="pageTitle"><a class="square" aria-label="Voltar" href="#${back}">${ic('caret-left')}</a><h1>${heading}</h1></div>`;
const head=(label,image)=>`<div class="sectionTitle"><h2>${label}</h2>${art(image)}</div>`;
let data={shop:{name:'',phone:'',city:'',terms:'',guarantee:'',days:'7',logo:''},prices:templates.map(t=>t.slice(3,5)),extras:extraRows.map(r=>r[1]),quotes:[],notebook:[],seq:1};
let logoPending=false,work=null, speech=null, timer, notice='', mobileFile=null;
let lastSaved=null,blocked=false;
try{lastSaved=localStorage.getItem(key);if(lastSaved){const stored=JSON.parse(lastSaved);if(!Array.isArray(stored?.quotes)||!stored.shop)throw Error();data={...data,...stored,shop:{...data.shop,...stored.shop}};data.seq=data.quotes.reduce((n,q)=>Math.max(n,q.id+1),data.seq)}}catch{blocked=true}
function saveDb(){try{if(blocked||localStorage.getItem(key)!==lastSaved){toast('Dados indisponíveis ou alterados em outra janela. Reabra a oficina antes de salvar.');return false}const raw=JSON.stringify(data);localStorage.setItem(key,raw);lastSaved=raw;return true}catch{toast('Não foi possível salvar neste aparelho. Confira o espaço disponível.');return false}}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('active');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('active'),4500)}
const go=hash=>{if(location.hash==='#'+hash)render();else location.hash=hash};
const today=()=>dateKey();
const number=o=>'#'+String(o.id).padStart(4,'0');
const service=o=>o.name||templates[o.service][0];
const imageFor=o=>templates[o.service][5];
const empty=(text,image)=>`<div class="empty">${art(image)}<p>${text}</p></div>`;
const toNumber=s=>s.replace(/\D/g,'');
const linkWa=tel=>{const d=toNumber(tel);return 'https://wa.me/'+(d.length===10||d.length===11?'55'+d:d)};
function rowLink(o,reminder=false){return `<a class="quoteRow" href="#ver/${o.id}">${art(reminder?'tempo':imageFor(o))}<span><b>${esc(o.client)}</b><small>${esc(service(o))} · ${reminder?brDate(o.reminder):number(o)}</small></span><span class="right"><b>${fmt(totals(o).total)}</b><small class="status s${o.status}">${statuses[o.status]}</small></span></a>`}
function dashboard(){
 const month=today().slice(0,7),list=data.quotes.filter(o=>o.date.startsWith(month)),due=data.quotes.filter(o=>o.reminder&&o.reminder<=today());
 return `<div class="dash"><section class="workshop">
 <div class="welcome"><div><span class="date">${new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</span>
 <h1>${esc(data.shop.name||'Minha oficina')}</h1></div><a class="square" aria-label="Retornos agendados" href="#retornos">${ic('bell')}${due.length?`<b>${due.length}</b>`:''}</a></div>
 <div class="hero"><div><h2>Orçamento por áudio</h2><p>Diga o serviço, as medidas e os preços. Complete o que faltar depois.</p>
 <a href="#audio" class="primary">${ic('microphone')} Falar o serviço</a></div>${art('audio')}</div>
 <a class="manual" href="#novo">${ic('note-pencil')} Digitar orçamento e preços</a>
 <div id="drafts"></div><a class="notebookEntry" href="#anotacoes">${ic('note-pencil')}<span>Anotações<small>Medidas, compras e recados da oficina</small></span>${ic('caret-right')}</a>
 <div class="stats"><div><small>Orçado no mês</small><b>${fmt(list.reduce((s,o)=>s+totals(o).total,0))}</b></div><div><small>Aprovados</small><b>${list.filter(o=>o.status===2).length} de ${list.length}</b></div></div>
 <h2>Ferramentas</h2>
 <div class="tools">${[['catalogo','Serviços e preços','ferramentas'],['clientes','Clientes','cliente'],['retornos','Retornos','tempo'],['perfil','Minha oficina','solda']].map(([url,l,a])=>`<a href="#${url}">${art(a)}<span>${l}</span></a>`).join('')}</div></section>
 <section class="history">${due.length?`<div class="sectionTitle"><h2>Retornos pendentes</h2><a href="#retornos">Ver todos</a></div>${due.slice(0,3).map(o=>rowLink(o,true)).join('')}`:''}
 <div class="sectionTitle"><h2>Últimos orçamentos</h2><a href="#lista">Ver todos</a></div>
 ${data.quotes.slice(0,5).map(o=>rowLink(o)).join('')||empty('Seus orçamentos aparecerão aqui.','calculo')}
 <a class="sample" href="#exemplo">${art('portao')}<span><strong>Portão basculante com motor</strong><small>Ver orçamento de exemplo</small></span>${ic('caret-right')}</a>
 <p class="hint">Os dados ficam neste aparelho. <a href="#perfil">Faça uma cópia em Minha oficina</a> antes de desinstalar ou trocar de aparelho.</p></section></div>`;
}
function list(which){
 const reminders=which==='retornos',clients=which==='clientes';
 const items=reminders?data.quotes.filter(o=>o.reminder).sort((a,b)=>a.reminder.localeCompare(b.reminder)):data.quotes;
 const groups=new Map();
 if(clients)for(const o of items){const k=plain(o.client.trim())+toNumber(o.phone);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}
 return `${title(reminders?'Retornos':clients?'Clientes':'Orçamentos')}<div class="toolbar"><input type="search" aria-label="Buscar" id="search" placeholder="Buscar cliente ou serviço"><a class="primary" href="#novo">${ic('plus')} Novo</a></div>
 ${reminders?'<p class="hint">As datas aparecem na sua oficina. Para receber um aviso fora do aplicativo, adicione o retorno ao calendário na proposta.</p>':''}
 <div id="results">${clients?[...groups.values()].map(group=>`<details class="client"><summary>${esc(group[0].client)} · ${group.length} ${group.length===1?'proposta':'propostas'}</summary><div class="flex">${btn('Novo orçamento','repeat:'+group[0].id,'plus','secondary')}${group[0].phone?`<a target="_blank" rel="noopener" href="${linkWa(group[0].phone)}">WhatsApp</a>`:''}</div>${group.map(o=>rowLink(o)).join('')}</details>`).join(''):items.map(o=>rowLink(o,reminders)).join('')}</div>
 <p class="hint" id="noResults" hidden>Nenhum resultado encontrado.</p>${items.length?'':empty(reminders?'Escolha uma data de retorno ao montar um orçamento.':clients?'Os clientes aparecem quando você salva uma proposta.':'Crie seu primeiro orçamento. ',reminders?'tempo':clients?'cliente':'calculo')}`;
}
function profile(){const s=data.shop;mobileFile=s.logo;
 return `${title('Minha oficina')}<form id="profile" class="panel">${head('Dados da proposta','solda')}
 <div class="logoRow"><img id="logo" src="${s.logo||'/app/simbolo.svg'}" alt="Logo da oficina"><label class="secondary">Escolher logo<input hidden type="file" id="image" accept="image/png,image/jpeg,image/webp"></label>${btn('Remover','removeLogo','','text')}</div>
 ${input('Nome da serralheria','name',s.name,'text','required')}${input('Telefone / WhatsApp','phone',s.phone,'tel')}${input('Cidade e estado','city',s.city)}
 ${input('Validade em dias','days',s.days,'number','min="1" max="365" required')}
 ${input('Garantia','guarantee',s.guarantee,'text','placeholder="Ex. 1 ano na estrutura"')}
 ${textarea('Condições de pagamento e observações','terms',s.terms)}
 <button class="primary">Salvar dados</button></form><section class="panel backups"><h2>Cópia de segurança</h2><p class="hint">Os dados ficam neste dispositivo. Exporte anotações, rascunhos, pedidos, orçamentos, clientes, preços e perfil. Guarde o arquivo em local seguro e importe no app instalado.</p><button class="secondary" data-action="export">Exportar dados</button><label class="secondary">Importar cópia<input hidden type="file" accept=".json,application/json" id="restore"></label></section>`}
function catalog(){
 return `${title('Serviços e preços')}<form id="catalog"><div class="panel">${head('Tabela da oficina','ferramentas')}<p class="hint">Os preços iniciais são exemplos. Ajuste os custos para cada quantidade de referência. As mudanças valem para novos orçamentos.</p>
 ${templates.map(([name,unit,q],i)=>`<details class="service"><summary>${name}<small>${String(q).replace('.',',')} ${unit}</small></summary><div class="two">${input('Material (R$)','m'+i,data.prices[i][0],'money')}${input('Mão de obra (R$)','l'+i,data.prices[i][1],'money')}</div></details>`).join('')}</div>
 <div class="panel">${head('Complementos do portão','portao')}${extraRows.map((r,i)=>input(r[0]+' (R$)','x'+i,data.extras[i],'money')).join('')}</div>
 <button class="primary wide">Salvar preços</button></form>`;
}
function voice(){return `${title('Orçamento por áudio')}<div class="panel voice"><div class="sound">${art('audio')}</div><h2>Fale o serviço</h2><p class="hint">Diga ou digite cada item seguido do preço. Você pode completar os valores depois.</p><p class="costExample">“Para Ana, portão de correr de 4 por 2 metros. Material 1.500 reais, motor 650, mão de obra 850 e margem de 20%.”</p>
 ${btn('Iniciar gravação','mic','microphone','primary')}<p id="micInfo" role="status" class="hint">A transcrição usa o reconhecimento de voz do navegador. Você também pode digitar abaixo.</p>
 ${textarea('Descrição do pedido','brief','', 'placeholder="Ex.: Portão de 4 por 2, material 1500, mão de obra 850."')}
 ${btn('Usar exemplo com preços','fillExample','note-pencil','text')}${btn('Montar orçamento','parse','calculator','primary')}</div>`}
function stopSpeech(){if(speech){let r=speech;speech=null;r.onend=r.onresult=r.onerror=null;try{r.abort()}catch{}}}
function dictate(){
 if(speech){try{speech.stop()}catch{stopSpeech()}return}
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 const info=$('#micInfo'),field=$('[name=brief]'),button=$('[data-action=mic]');
 const fail='Não foi possível usar o microfone. Digite a descrição ou use o ditado do teclado.';
 if(!Engine){info.textContent=fail;field.focus();return}
 let r;try{r=speech=new Engine()}catch{info.textContent=fail;field.focus();return}r.lang='pt-BR';r.interimResults=true;r.continuous=true;
 const start=field.value.trim();
 r.onresult=e=>{field.value=[start,...Array.from(e.results,x=>x[0].transcript)].join(' ').trim();field.dispatchEvent(new Event('input',{bubbles:true}))};
 r.onerror=()=>{info.textContent=fail};
 r.onend=()=>{speech=null;button.innerHTML=ic('microphone')+' Gravar mais';if(info.textContent!==fail)info.textContent='Confira a descrição antes de montar o orçamento.'};
 try{r.start();button.innerHTML=ic('stop-circle')+' Parar gravação';info.textContent='Ouvindo…'}catch{stopSpeech();info.textContent=fail}
}
const row=(kind,label,price,qty=1)=>({kind,label,qty:String(qty),price:String(price)});
function packageRows(o,extras={}){
 if(o.mode==='own')return ownRows(o);
 const i=o.service, t=templates[i],p=data.prices[i],scale=amount(o.qty)/t[2],rs=[];
 const add=(type,l,v)=>rs.push({...row(type,l,round(v)),source:l});
 if(p[0]||i===15)add('mat',i<2?'Metalon galvanizado'+(extras.metal?' chapa '+extras.metal:'')+' e lambril':i===3?'Kit motor e controles':'Materiais • '+t[0],p[0]*scale);
 if(i<2)extraRows.forEach(([l,v,k],j)=>{if([extras.motor!==false,extras.paint!==false,extras.paint!==false,extras.install!==false][j])add(k,l,data.extras[j]*(j===1||j===2?scale:1))});
 add('mo',i<2?'Fabricação, solda e acabamento':t[0],p[1]*scale);
 for(const [type,label] of [['mat','Material'],['mo','Mão de obra']])if(Number.isFinite(extras[type])){for(let j=rs.length-1;j>=0;j--)if(rs[j].kind===type)rs.splice(j,1);add(type,label,extras[type])}
 return rs;
}
function fresh(p={}){
 const id=p.id??0,t=templates[id];
 const q=t[1]==='m²'&&p.w&&p.h?round(p.w*p.h):p.qty||(p.mode==='table'?t[2]:t[1]==='un'?1:'');
 const o={id:0,client:p.client||'',phone:p.phone||'',address:p.address||'',name:'',date:today(),reminder:'',status:0,service:id,qty:String(q),margin:String(p.margin??0),notes:p.notes||'',width:String(p.w||(p.mode==='table'&&!p.qty&&id<2?3:'')),height:String(p.h||(p.mode==='table'&&!p.qty&&id<2?2.2:'')),motor:p.motor!==false,paint:p.paint!==false,install:p.install!==false};
 o.mode=p.mode||'own';o.costs=p.costs||{};
 if(o.mode==='own')for(const k of ['motor','paint','install'])o[k]=!!p[k];
 Object.assign(o,{metal:p.metal,mat:p.mat,mo:p.mo});o.rows=packageRows(o,o);return o;
}
function measure(o){return o.width&&o.height&&templates[o.service][1]==='m²'?`${String(o.width).replace('.',',')} × ${String(o.height).replace('.',',')} m`:`${String(o.qty).replace('.',',')} ${templates[o.service][1]}`}
function itemEditor(r,i){return `<div class="item" data-i="${i}"><small class="priceOrigin">${originText(r)}</small><div class="rowTop"><input aria-label="Descrição do item ${i+1}" data-prop="label" value="${esc(r.label)}" maxlength="120" required>${btn('','del:'+i,'trash','square remove').replace('type="button"','type="button" aria-label="Excluir item '+(i+1)+'"')}</div>
 <div class="priceFields"><label>Grupo<select data-prop="kind">${['Material','Mão de obra','Imprevisto'].map((t,j)=>`<option value="${['mat','mo','extra'][j]}" ${r.kind===['mat','mo','extra'][j]?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>Qtd.<input inputmode="decimal" data-prop="qty" maxlength="9" value="${esc(String(r.qty).replace(/^(\d+)\.(\d{1,2})$/,'$1,$2'))}" required></label>
 <label>Unitário (R$)<input inputmode="decimal" data-prop="price" placeholder="0,00" maxlength="12" value="${esc(String(r.price).replace(/^(\d+)\.(\d{1,2})$/,'$1,$2'))}" required></label></div></div>`}
function totalPanel(o){
 if(pendingPrices(o))return '<p class="notice">Faltam preços. Preencha os campos em branco ou remova os itens que não serão cobrados.</p>';
 const t=totals(o);if(!t)return '<p role="alert">Confira os valores e use uma margem entre 0 e 99,99%.</p>';
 return `<dl><div><dt>Material</dt><dd>${fmt(t.mat)}</dd></div><div><dt>Mão de obra</dt><dd>${fmt(t.mo)}</dd></div>${t.extra?`<div><dt>Imprevistos</dt><dd>${fmt(t.extra)}</dd></div>`:''}<div class="total"><dt>Total</dt><dd>${fmt(t.total)}</dd></div></dl>`;
}
function editor(o){
 const unit=templates[o.service][1];
 return `${title(o.id?'Editar orçamento':'Novo orçamento',o.id?'ver/'+o.id:'inicio')}<form id="editor" class="layout"><button type="button" data-action="summary" class="quickTotal"><span>Total do orçamento<strong id="liveAmount"></strong></span><span>Conferir ${ic('arrow-down')}</span></button>
 <div class="stack">
 ${notice?`<p class="notice">${esc(notice)}</p>`:''}
 ${o.brief?'<details class="panel"><summary>Pedido original · só para a oficina</summary><p class="multiline">'+esc(o.brief)+'</p></details>':''}
 <section class="panel">${head('Cliente','cliente')}${input('Nome do cliente','client',o.client,'text','required placeholder="Nome ou empresa" list="names"')}<datalist id="names">${[...new Set(data.quotes.map(x=>x.client))].map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist>${input('WhatsApp com DDD','phone',o.phone,'tel')}${input('Endereço do serviço','address',o.address)}</section>
 <section class="panel">${head('Serviço',imageFor(o))}${dropdown('Tipo de serviço','service',templates.map(t=>t[0]),o.service)}
 ${o.service===15?input('Descrição do serviço','name',o.name,'text','required'):''}
 ${unit==='m²'?`<div class="two">${input('Largura (m)','width',o.width,'money')}${input('Altura ou fundo (m)','height',o.height,'money')}</div>`:''}
 ${input('Quantidade ('+unit+')','qty',o.qty,'money','required')}
 ${o.service<2?`<div class="checks">${[['motor','Motor'],['paint','Pintura'],['install','Instalação']].map(([k,l])=>`<label><input name="${k}" type="checkbox" ${o[k]?'checked':''}>${l}</label>`).join('')}</div>`:''}
 <p class="hint">A quantidade de cada item multiplica seu preço unitário. Para um valor fechado, deixe a quantidade em 1.</p></section>
 <section class="panel">${head('Itens do orçamento','ferramentas')}<p class="hint">${o.mode==='own'?'Use seus custos. Se um valor já inclui outro item, remova a linha repetida.':'A tabela pode conter preços de exemplo. Confira os valores da sua oficina.'}</p>
 ${btn(o.mode==='own'?'Usar preços da tabela':'Preencher meus preços','prices','calculator','secondary')}
 <div id="items">${o.rows.map(itemEditor).join('')}</div>
 <div class="flex">${btn('Adicionar item','add','plus','secondary')}${btn('Imprevisto','unexpected','warning','secondary')}</div></section></div>
 <aside class="stack"><section class="panel">${head('Valores','calculo')}${input('Margem sobre a venda (%)','margin',o.margin,'money','required')}<p class="hint">A margem é distribuída entre os itens e não aparece para o cliente.</p><div id="calculation" aria-live="polite">${totalPanel(o)}</div><p id="profit" class="hint"></p></section>
 <section class="panel">${textarea('Anotações internas · fora do PDF','internal',o.internal||'')}${textarea('Observações para o cliente','notes',o.notes)}${input('Lembrete de retorno','reminder',o.reminder,'date')}
 <button class="primary" type="submit">${ic('check')} Salvar e conferir</button></section></aside></form>`;
}
const find=id=>data.quotes.find(o=>o.id===Number(id));
const current=()=>find(location.hash.split('/')[1]);
const groups=[['mat','Material'],['mo','Mão de obra'],['extra','Imprevistos']];
function receipt(o){
 const t=totals(o),s=data.shop;
 return `${title('Orçamento '+number(o),'lista')}<div class="layout"><div class="panel paper">
 <div class="letterhead"><img alt="" src="${s.logo||'/app/simbolo.svg'}"><div><strong>${esc(s.name||'Serralheria no Preço Certo')}</strong><small>${esc([s.city,s.phone].filter(Boolean).join(' · '))}</small></div></div>
 <p class="hint">Emitido em ${brDate(o.date)} · Válido até ${brDate(plusDays(o.date,s.days))}</p>
 <h2>${esc(o.client)}</h2><p>${esc([o.phone,o.address].filter(Boolean).join(' · '))}</p>
 <div class="job">${art(imageFor(o))}<span><b>${esc(service(o))}</b><small>${esc(measure(o))}</small></span></div>
 ${groups.map(([type,label])=>o.rows.some(r=>r.kind===type)?`<h3>${label}</h3><dl>${o.rows.map((r,i)=>r.kind===type?`<div><dt>${esc(r.label)}${amount(r.qty)===1?'':' × '+esc(r.qty)}</dt><dd>${fmt(t.prices[i])}</dd></div>`:'').join('')}</dl>`:'').join('')}
 <dl><div class="total"><dt>Total</dt><dd>${fmt(t.total)}</dd></div></dl>
 ${[o.notes,s.guarantee&&'Garantia — '+s.guarantee,s.terms].filter(Boolean).map(str=>`<p class="hint multiline">${esc(str)}</p>`).join('')}</div>
 <aside class="stack">${o.internal?'<section class="panel"><h2>Anotações internas</h2><p class="multiline">'+esc(o.internal)+'</p><small>Não aparecem no PDF.</small></section>':''}<section class="panel">${head('Enviar proposta','cliente')}
 ${btn('Baixar PDF','pdf','file-pdf','primary')}${btn('Enviar no WhatsApp','wa','whatsapp-logo','wa')}
 <p class="hint">No celular, escolha o WhatsApp na tela de compartilhamento. Se o navegador não aceitar arquivos, baixe o PDF e anexe à mensagem.</p>
 <a class="secondary" href="#editar/${o.id}">${ic('pencil-simple')} Editar orçamento</a>${btn('Adicionar imprevisto','unexpected','warning','secondary')}</section>
 <section class="panel">${dropdown('Situação','status',statuses,o.status)}${input('Retorno ao cliente','reminder',o.reminder,'date')}${o.reminder?btn('Adicionar ao calendário','calendar','calendar-plus','secondary'):''}
 ${btn('Duplicar orçamento','duplicate','copy','text')}${btn('Excluir orçamento','delete','trash','text danger')}</section></aside></div>`;
}
function documentFile(o){
 const s=data.shop,t=totals(o),pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
 let y=0;
 const text=(v,x,yy,size=11,bold=false,align='left',color='#172838')=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(color);pdf.text(String(v).replace(/[^\u0020-\u00ff\n]/g,' '),x,yy,{align})};
 function page(){
 pdf.setFillColor('#172838');pdf.rect(0,0,210,31,'F');pdf.setFillColor('#ed6724');pdf.rect(0,31,210,1.3,'F');
 if(s.logo)pdf.addImage(s.logo,'PNG',16,5,21,21);
 const fit=(v,size,bold)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);return Math.min(size,size*(s.logo?102:127)/Math.max(1,pdf.getTextWidth(v)))};
 const shopName=s.name||'Serralheria no Preço Certo',contact=[s.city,s.phone].filter(Boolean).join('  |  ');
 text(shopName,s.logo?41:16,14,fit(shopName,13,true),true,'left','#ffffff');
 text(contact,s.logo?41:16,22,fit(contact,9,false),false,'left','#e1e7ed');
 text('Orçamento '+number(o),194,15,12,true,'right','#ffffff');text(brDate(o.date),194,22,10,false,'right','#fff2e1');
 text('Página '+pdf.getNumberOfPages(),194,286,9,false,'right','#687484');y=45;
 }
 function ensure(h){if(y+h>278){pdf.addPage();page()}}
 function para(v,bold=false,size=11){if(!v)return;pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);const lines=pdf.splitTextToSize(String(v),174);for(const line of lines){ensure(7);text(line,16,y,size,bold);y+=6}y+=2}
 page();para(o.client,true,15);para([o.phone,o.address].filter(Boolean).join('  |  '));para(service(o)+'  ·  '+measure(o),true,12);
 for(const [type,label] of groups){
 if(!o.rows.some(r=>r.kind===type))continue;
 ensure(23);y+=3;pdf.setFillColor('#edf1f4');pdf.roundedRect(15,y-5,180,9,1,1,'F');text(label,18,y+1,11,true);text('Valor',192,y+1,10,true,'right');y+=11;
 o.rows.forEach((r,i)=>{if(r.kind!==type)return;pdf.setFont('helvetica','normal');pdf.setFontSize(10.5);const lines=pdf.splitTextToSize(r.label+(amount(r.qty)!==1?'  (x'+r.qty+')':''),120);ensure(lines.length*6+3);text(fmt(t.prices[i]),192,y,10.5,true,'right');for(const line of lines){text(line,18,y,10.5);y+=5.5}y+=3});
 }
 ensure(25);pdf.setDrawColor('#c8d0db');pdf.line(16,y,194,y);y+=9;text('Total',16,y,15,true);text(fmt(t.total),194,y,16,true,'right');y+=13;
 para('Proposta válida até '+brDate(plusDays(o.date,s.days)),true);para(o.notes);if(s.guarantee)para('Garantia: '+s.guarantee);para(s.terms);
 return new File([pdf.output('arraybuffer')],'Orcamento-'+String(o.id).padStart(4,'0')+'.pdf',{type:'application/pdf'});
}
function download(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function whatsapp(o){
 const msg='Olá, '+o.client+'! Segue o orçamento de '+service(o)+' ('+measure(o)+') no valor de '+fmt(totals(o).total)+'. Válido até '+brDate(plusDays(o.date,data.shop.days))+'. '+data.shop.name;
 const payload={files:[documentFile(o)],text:msg,title:'Orçamento '+number(o)};
 if(navigator.share&&navigator.canShare?.({files:payload.files})){
 try{await navigator.share({files:payload.files});toast('Se concluiu o envio, marque a proposta como enviada.');return}catch(e){if(e.name==='AbortError')return}}
 const url=linkWa(o.phone)+'?text='+encodeURIComponent(msg);
 show('Enviar pelo WhatsApp',`<p>Baixe o PDF, abra a conversa e anexe o arquivo. A mensagem já inclui o total da proposta.</p>${btn('Baixar PDF','pdf','file-pdf','secondary')}<a target="_blank" rel="noopener noreferrer" href="${url}" class="wa">${ic('whatsapp-logo')} Abrir WhatsApp</a>`);
}
function calendar(o){
 const day=o.reminder.replaceAll('-','');
 const safe=s=>s.replace(/[\\,;\r\n]/g,' ');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Serralheria//Retorno//PT','BEGIN:VEVENT','UID:'+day+'-'+o.id+'@serralheria.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+day+'T090000','DTEND:'+day+'T091500','SUMMARY:Retorno - '+safe(o.client),'DESCRIPTION:'+safe(service(o)+' '+o.phone),'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Retorno ao cliente','END:VALARM','END:VEVENT','END:VCALENDAR',''];
 download(new File([lines.join('\r\n')],'Retorno-'+o.id+'.ics',{type:'text/calendar'}));
}
function allowNewDraft(){
 if(!getDraft(0))return true;
 return window.confirm('Existe um rascunho de orçamento novo. Substituir por este? Para manter o anterior, cancele e volte à tela Hoje.');
}
function show(heading,content){dialog.innerHTML=`<div class="sectionTitle"><h2>${heading}</h2>${btn('','close','x','square').replace('type="button"','type="button" aria-label="Fechar"')}</div>${content}`;if(!dialog.open)dialog.showModal()}
function refresh(){
 if(!work||!$('#items'))return;
 $('#calculation').innerHTML=totalPanel(work);const t=pendingPrices(work)?null:totals(work);
 $$('#items .priceOrigin').forEach((el,i)=>{el.textContent=originText(work.rows[i]);el.classList.toggle('missing',!String(work.rows[i].price).trim())});
 $('#liveAmount').textContent=t?fmt(t.total):pendingPrices(work)?'Faltam preços':'Confira os itens';$('#profit').textContent=t?'Custo de '+fmt(t.cost)+' · Lucro de '+fmt(t.profit):'';
}
function rebuild(){const y=window.scrollY;view.innerHTML=editor(work);refresh();window.scrollTo(0,y);watchTotal()}
function cloneData(value){return JSON.parse(JSON.stringify(value))}
function saveQuote(original){
 const o=cloneData(original);
 const backup=JSON.stringify(data);
 if(!o.id){o.id=data.seq++;o.date=today()}
 data.quotes=[cloneData(o),...data.quotes.filter(x=>x.id!==o.id)];
 if(!saveDb()){data=JSON.parse(backup);return}
 if(document.querySelector('#editor')){
 clearDraft(original.id);
 try{if(original.brief===localStorage.getItem(briefKey))localStorage.removeItem(briefKey)}catch{}
 }
 work=null;go('ver/'+o.id);
}
function present(){
 const [route,id]=location.hash.slice(1).split('/');
 switch(route){
 case 'anotacoes':return notebook();
 case 'nota':return editNote(id);
 case 'lista':case 'retornos':case 'clientes':return list(route);
 case 'perfil':return profile();
 case 'catalogo':return catalog();
 case 'audio':return voice();
 case 'novo':case 'editar':case 'exemplo':case 'montar':
 if(route==='editar'&&!find(id))return dashboard();
 if(!(route==='montar'&&work)){const draft=getDraft(route==='editar'?+id:0);if(draft){work=draft;notice='Rascunho recuperado. Confira os dados antes de salvar.';return editor(work)}}
 if(route!=='montar'||!work){
 work=route==='editar'?cloneData(find(id)):fresh(route==='exemplo'?{client:'Márcia Oliveira',metal:18,mode:'table'}:{});
 notice=route==='exemplo'?'Exemplo do quiz. Confira os dados e ajuste os valores antes de salvar.':work.mode==='own'?'Preencha seus custos ou use a tabela da oficina.':'Confira os preços antes de salvar.'}
 return editor(work);
 case 'ver':if(find(id))return receipt(find(id));break;
 }
 return dashboard();
}
let observer;function watchTotal(){observer?.disconnect();const b=$('.quickTotal'),a=$('#editor aside');if(!a||!b||!window.IntersectionObserver)return;observer=new IntersectionObserver(([entry])=>{b.classList.toggle('review',entry.isIntersecting);b.lastElementChild.innerHTML=entry.isIntersecting?'Itens '+ic('arrow-up'):'Conferir '+ic('arrow-down')},{rootMargin:'0px 0px -40% 0px'});observer.observe(a)}function render(){
 if(!inOffice()){installationPage();return}
 $('header').hidden=false;
 if(location.hash!=='#montar')work=null;
 stopSpeech();if(dialog.open)dialog.close();
 const route=location.hash.slice(1).split('/')[0]||'inicio';
 $('nav').innerHTML=[['inicio','Hoje','house'],['lista','Orçamentos','receipt'],['clientes','Clientes','users-three'],['catalogo','Serviços','toolbox']].map(([url,label,i])=>`<a href="#${url}" ${route===url?'aria-current="page"':''}>${ic(i)}${label}</a>`).join('');
 $('#shop').innerHTML=data.shop.logo?'<img src="'+data.shop.logo+'" alt="">':ic('user-circle');
 view.innerHTML=present();view.className=$('.dash')?'home':$('.layout')?'broad':'narrow';refresh();window.scrollTo(0,0);watchTotal();window.refreshOffice?.();
}
function addItem(r){
 work.rows.push(r);$('#items').insertAdjacentHTML('beforeend',itemEditor(r,work.rows.length-1));refresh();
 const last=$('#items').lastElementChild;last.scrollIntoView({block:'center'});last.querySelector('input').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const [action,arg]=el.dataset.action.split(':'),o=current();
 switch(action){
 case 'close':dialog.close();break;
 case 'summary':$(el.classList.contains('review')?'#items':'#editor aside').scrollIntoView({block:'start'});break;case 'mic':dictate();break;
 case 'fillExample':stopSpeech();$('[name=brief]').value='Para Ana, portão de correr de 4 por 2 metros. Material 1.500 reais, motor 650, mão de obra 850 e margem de 20%.';break;
 case 'parse':{
 stopSpeech();const str=$('[name=brief]').value.trim();if(!str)return toast('Descreva o serviço ou use o exemplo.');
 if(!allowNewDraft())return;const p=parseBrief(str);notice=Object.keys(p.costs).length?'Confira os preços reconhecidos e inclua o que faltar. Cada item será somado uma vez.':'Não identifiquei preços. Digite seus custos nos itens abaixo.';
 if(p.id==null){p.id=15;notice='Não reconheci o tipo de serviço. Escolha uma opção ou preencha os itens.'}
 work=fresh(p);work.brief=str;if(p.id===15)work.name='';go('montar');break}
 case 'prices':{
 const next=work.mode==='own'?'table':'own';
 if(next==='table'&&!(amount(work.qty)>0))return toast('Preencha as medidas ou a quantidade antes de usar a tabela.');
 if(work.rows.some(r=>r.source&&r.price!=='' )&&!window.confirm(next==='table'?'Substituir os preços dos itens pela tabela da oficina? Ela pode conter valores de exemplo.':'Voltar aos valores do pedido e limpar os demais preços da tabela?'))break;
 priceMode(work,next);break}
 case 'add':addItem({...row('mat','',''),custom:true});break;
 case 'del':{const [removed]=work.rows.splice(+arg,1);if(removed.source){(work.removed??=[]).push(removed.source);const toggle=removed.source.slice(6);if(work.mode==='own'&&['motor','paint','install'].includes(toggle)&&$('[name='+toggle+']'))$('[name='+toggle+']').checked=work[toggle]=false}}$('#items').innerHTML=work.rows.map(itemEditor).join('');refresh();break;
 case 'unexpected':show('Imprevisto',`<form id="extra">${art('perdas')}${dropdown('Tipo','kind',surprises.map(a=>a[0]),0)}${input('Descrição','description',surprises[0][0],'text','required')}${input('Valor (R$)','value',surprises[0][1],'money','required')}<button class="primary">Adicionar ao orçamento</button></form>`);break;
 case 'repeat':{if(!allowNewDraft())return;const old=find(arg);work=fresh({client:old.client,phone:old.phone,address:old.address});notice='Confira os dados do cliente.';go('montar');break}
 case 'duplicate':if(!allowNewDraft())return;work=cloneData(o);work.id=0;work.status=0;work.reminder='';notice='Cópia da proposta '+number(o);go('montar');break;
 case 'removeLogo':mobileFile='';$('#logo').src='/app/simbolo.svg';$('#image').value='';break;
 case 'pdf':try{const file=documentFile(o);if(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){if(navigator.canShare?.({files:[file]})){navigator.share({files:[file]}).catch(err=>{if(err.name!=='AbortError')download(file)});break}}download(file)}catch{toast('Não foi possível criar o PDF. Recarregue a página e tente novamente.')}break;
 case 'wa':whatsapp(o).catch(()=>toast('Não foi possível compartilhar. Baixe o PDF.'));break;
 case 'calendar':calendar(o);break;
 case 'delete':show('Excluir orçamento?',`<p>O orçamento ${number(o)} de ${esc(o.client)} será removido deste aparelho.</p>${btn('Confirmar exclusão','confirmDelete','trash','primary danger')}`);break;
 case 'confirmDelete':{const old=data.quotes;data.quotes=old.filter(q=>q.id!==o.id);if(saveDb()){clearDraft(o.id);dialog.close();go('lista')}else data.quotes=old;break}
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='search'){
 const term=plain(el.value);let count=0;
 for(const child of $('#results').children){child.hidden=!plain(child.textContent).includes(term);if(!child.hidden)count++}
 $('#noResults').hidden=count>0;return;
 }
 if(!el.closest('#editor'))return;
 if(el.dataset.prop){const r=work.rows[Number(el.closest('[data-i]').dataset.i)];r[el.dataset.prop]=el.value;(r.edits??={})[el.dataset.prop]=el.value}
 else if(el.name&&el.name!=='service')work[el.name]=el.type==='checkbox'?el.checked:el.value;
 refresh();
});
document.addEventListener('change',async e=>{
 const el=e.target,k=el.name;
 if(el.id==='image'){
 const file=el.files[0];if(!file)return;
 logoPending=true;
 try{let pic;
 if(window.createImageBitmap)pic=await createImageBitmap(file);
 else{pic=new Image();pic.src=URL.createObjectURL(file);try{await pic.decode()}finally{URL.revokeObjectURL(pic.src)}}
 if(!el.isConnected)return;const canvas=document.createElement('canvas');canvas.width=canvas.height=240;const ctx=canvas.getContext('2d');const scale=240/Math.max(pic.width,pic.height),w=pic.width*scale,h=pic.height*scale;ctx.fillStyle='white';ctx.fillRect(0,0,240,240);ctx.drawImage(pic,(240-w)/2,(240-h)/2,w,h);pic.close?.();mobileFile=canvas.toDataURL('image/png');$('#logo').src=mobileFile}catch{toast('Escolha uma imagem PNG ou JPEG.')}finally{logoPending=false}return;
 }
 if(el.closest('#extra')&&k==='kind'){const [l,v]=surprises[+el.value];$('#extra [name=description]').value=l;$('#extra [name=value]').value=v;return}
 if(!$('#editor')&&current()&&['status','reminder'].includes(k)){const o=current(),prev=o[k];o[k]=k==='status'?Number(el.value):el.value;if(saveDb()){const y=window.scrollY;view.innerHTML=receipt(o);window.scrollTo(0,y);toast('Alteração salva.')}else{el.value=o[k]=prev}return}
 if(!el.closest('#editor'))return;
 if(k==='client'){const client=data.quotes.find(o=>o.client===el.value);if(client&&!work.phone){for(const f of ['phone','address'])if(!work[f]){$('[name='+f+']').value=work[f]=client[f]}}return}
 if(!['service','width','height','qty','motor','paint','install'].includes(k))return;
 if(k==='service'){const n=fresh({id:Number(el.value),mode:work.mode||'table'});Object.assign(work,{service:n.service,width:n.width,height:n.height,qty:n.qty,name:'',mat:null,mo:null,metal:null,removed:[]})}
 if(k==='width'||k==='height'){if(!(amount(work.width)>0&&amount(work.height)>0))return;work.qty=String(round(amount(work.width)*amount(work.height)))}
 if(k==='qty'&&amount(work.qty)!==round(amount(work.width)*amount(work.height))){work.width='';work.height=''}
 if(!(amount(work.qty)>0)&&k!=='service'&&!['motor','paint','install'].includes(k))return;
 if(work.mode==='own'&&['motor','paint','install'].includes(k)){
 const prev=work.rows.find(r=>r.source==='custo:'+k);
 if(!el.checked&&prev)(work.hiddenCosts??={})[k]=prev;
 if(el.checked&&work.removed)work.removed=work.removed.filter(x=>x!=='custo:'+k);
 }
 const extras=work.rows.filter(r=>!r.source&&(r.kind==='extra'||r.custom));
 work.rows=packageRows(work,work).filter(r=>!work.removed?.includes(r.source)).map(r=>{const edits=(k!=='service'||work.mode==='own')&&(work.rows.find(old=>old.source===r.source)||work.hiddenCosts?.[r.source.slice(6)])?.edits;return edits?{...r,...edits,edits}:r}).concat(extras);
 if(k==='service')rebuild();
 else {$('#items').innerHTML=work.rows.map(itemEditor).join('');for(const field of ['qty','width','height']){const f=$('[name='+field+']');if(f)f.value=work[field].replace('.',',')}refresh()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 if(f.id==='profile'){
 if(logoPending)return toast('Aguarde o carregamento da logo.');
 if(!d.name.trim())return toast('Informe um nome para a oficina.');
 const old=data.shop;data.shop={...d,logo:mobileFile};if(saveDb()){go('inicio');toast('Dados salvos.')}else data.shop=old;return
 }
 if(f.id==='catalog'){
 const prices=templates.map((_,i)=>[amount(d['m'+i]),amount(d['l'+i])]),extras=extraRows.map((_,i)=>amount(d['x'+i]));
 if([...prices.flat(),...extras].some(x=>!Number.isFinite(x)))return toast('Confira os preços. Use números positivos ou zero.');
 const old=[data.prices,data.extras];data.prices=prices;data.extras=extras;if(saveDb()){go('inicio');toast('Tabela de preços salva.')}else [data.prices,data.extras]=old;return
 }
 if(f.id==='extra'){
 if(!(amount(d.value)>0)||!d.description.trim())return toast('Informe a descrição e um valor maior que zero.');
 const r=row('extra',d.description,amount(d.value));dialog.close();
 if($('#editor'))addItem(r);else{const copy=cloneData(current());copy.rows.push(r);copy.status=0;saveQuote(copy)}return
 }
 if(f.id==='editor'){
 const t=totals(work);
 if(work.service===15&&!work.name.trim())return toast('Descreva o serviço.');
 if(pendingPrices(work))return toast('Informe os preços que faltam.');
 if(!work.client.trim()||!work.rows.length||!t||t.total<=0||work.rows.some(r=>!r.label.trim()||!(amount(r.qty)>0))||!(amount(work.qty)>0))return toast('Confira cliente, itens, quantidades, valores e margem.');
 if((work.width||work.height)&&(!(amount(work.width)>0)||!(amount(work.height)>0)))return toast('Preencha as duas medidas ou use apenas a quantidade.');
 if(work.phone&&!/^\d{10,13}$/.test(toNumber(work.phone)))return toast('Informe o WhatsApp com DDD ou deixe o campo vazio.');
 if(work.id)work.status=0;saveQuote(work);
 }
});
