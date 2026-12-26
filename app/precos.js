'use strict';
// Só interpretamos números junto a um item de custo. Medidas e especificações ficam fora do preço.
const costLabels=[
 ['mat','Material','mat','materiais|material'],
 ['mo','Mão de obra','mo','mao de obra|mao-de-obra|fabricacao'],
 ['motor','Motor','mat','motor'],
 ['paint','Pintura','mo','pintura'],
 ['install','Instalação','mo','instalacao|montagem'],
 ['freight','Frete','mat','frete|transporte'],
 ['steel','Metalon','mat','metalon(?: galvanizado)?'],
 ['iron','Ferro','mat','ferro'],
 ['panel','Lambril','mat','lambril'],
 ['sheet','Chapa','mat','chapas?'],
 ['paintMat','Tinta','mat','tinta'],
 ['supplies','Consumíveis','mat','consumiveis'],
 ['hardware','Ferragens','mat','ferragens'],
 ['discs','Discos','mat','discos?(?: de corte)?'],
 ['primer','Galvite','mat','galvite'],
 ['fuel','Combustível','mat','gasolina|combustivel'],
 ['extra','Imprevistos','extra','imprevistos?|perdas?']
];
function spokenNumbers(text){
 const units='zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ');
 const map={uma:1,duas:2,catorze:14,cem:100,cento:100};
 units.forEach((w,i)=>map[w]=i);
 'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ').forEach((w,i)=>map[w]=(i+2)*10);
 'duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ').forEach((w,i)=>{map[w]=(i+2)*100;map[w.replace(/os$/,'as')]=map[w]});
 const n='(?:'+Object.keys(map).join('|')+'|\\d+)';
 const group=n+'(?: e '+n+')*';
 const re=new RegExp('\\b(?:(?:'+group+' )?mil(?: (?:e )?'+group+')?|'+group+')\\b','g');
 return text.replace(re,phrase=>{
  if(/^\d+$/.test(phrase))return phrase;
  let sum=0,part=0,prev=Infinity;
  for(const w of phrase.split(' ')){
   if(w==='e')continue;
   if(w==='mil'){sum=(part||1)*1000;part=0;prev=Infinity;continue}
   const v=map[w]??Number(w);
   if(prev<20||prev<=v)return phrase;
   part+=v;prev=v;
  }
  return String(sum+part);
 }).replace(/(\d+)\s*rea(?:l|is) e (\d{1,2})\s*centavos?/g,(_,a,b)=>a+','+b.padStart(2,'0')+' reais')
 .replace(/(\d+) virgula (\d{1,2})\b/g,'$1,$2');
}
function readCosts(text){
 const raw=spokenNumbers(plain(text).replace(/\s+/g,' '));
 const costs={};
 const labels=costLabels.map(c=>c[3]).join('|');
 const nextCost=new RegExp('^\\s*(?:rea(?:l|is)\\s+)?(?:de |em |na |no |para (?:o |a )?)(?:'+labels+')\\b');
 const value='((?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:[.,]\\d{1,2})?)(?!\\d|[.,]\\d)';
 const currency='(?:r\\s*\\$\\s*)?';
 const link='(?:\\s*[:,=\\-]?\\s*(?:(?:no valor de|ficou em|saiu por|custou|custa|por|de|a|e de|foi de|foi|valor de)\\s+)?)';
 const exclude='(?!\\s*(?:\\/|%|x\\s*\\d|por\\s+\\d|m\\b|metros?\\b|mm\\b|cv\\b|hp\\b|polegadas?\\b|unidades?\\b|por cento|de margem))';
 for(const [k,label,kind,pattern] of costLabels){
  const item='\\b(?:'+pattern+')\\b';
  const forward=new RegExp(item+link+currency+value+exclude,'g');
  const reverse=new RegExp(currency+value+'\\s*(?:rea(?:l|is)\\s+)?(?:de |em |na |no |para (?:o |a )?)\\s*'+item,'g');
  const matches=[...raw.matchAll(forward),...raw.matchAll(reverse)].sort((a,b)=>a.index-b.index);
  for(const m of matches){
   const price=amount(m[1]);if(!Number.isFinite(price))continue;
   const tail=raw.slice(m.index+m[0].length);
   if(nextCost.test(tail)&&new RegExp('^'+item).test(m[0]))continue;
   if(k==='sheet'&&price<=30&&!m[0].includes('$')&&!/^\s*rea(?:l|is)\b/.test(tail))continue;
   if(k==='motor'&&price<=3&&!m[0].includes('$')&&!/^\s*rea(?:l|is)\b/.test(tail))continue;
   const unit=tail.match(/^\s*(?:rea(?:l|is)\s*)?(?:por |o |\/\s*)(m²|m2|metro quadrado|metro linear|metro|m\b)/);
   const count=raw.slice(0,m.index).match(/(\d+)\s+(?:barras? de |latas? de |unidades? de )?$/);
   const qty=count&&/^\s*(?:rea(?:l|is)\s*)?cada\b/.test(tail)?Number(count[1]):1;
   costs[k]={label,kind,price,qty,unit:unit?(/²|2|quadrado/.test(unit[1])?'m²':'m'):''};
  }
 }
 return costs;
}
function ownRows(o){
 const costs=o.costs||{},rs=[];
 const add=(id,label,kind,c)=>{
  const perUnit=c?.unit&&templates[o.service][1]===c.unit;
  rs.push({...row(kind,label+(c?.unit?' por '+c.unit:''),c?.price??'',perUnit?o.qty:c?.unit?'':c?.qty||1),source:'custo:'+id,origin:c?'brief':'empty'});
 };
 const entries=Object.entries(costs);
 if(!entries.some(([id,c])=>c.kind==='mat'&&!['motor','freight','fuel','paintMat','supplies','hardware','discs','primer'].includes(id)))add('mat','Material','mat');
 for(const [id,c] of entries){
  if(o.service<2&&['motor','paint','install'].includes(id)&&!o[id])continue;
  add(id,c.label,c.kind,c);
 }
 if(!costs.mo)add('mo','Mão de obra','mo');
 if(o.service<2)for(const [id,label,kind] of costLabels.slice(2,5))if(o[id]&&!costs[id])add(id,label,kind);
 return rs;
}
const pendingPrices=o=>o.rows.some(r=>!String(r.price).trim());
function originText(r){
 if(!String(r.price).trim())return 'Informe o preço';
 if(r.edits?.price!=null||r.custom)return 'Digitado';
 if(r.origin==='brief')return 'Do pedido';
 return r.source?'Da tabela':'Informado';
}
function priceMode(o,mode){
 const prev=o.rows;
 o.mode=mode;o.removed=[];
 o.rows=packageRows(o,o).concat(prev.filter(r=>!r.source));
 rebuild();recordDraft();
}
