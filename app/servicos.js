'use strict';
// Os valores iniciais são exemplos editáveis. A base de área do portão da demonstração é 6,60 m².
const templates=[
 ['Portão basculante','m²',6.6,1320,980,'portao',/basculante|portao(?! de correr| deslizante| automatico)/],
 ['Portão de correr','m²',6.6,1350,900,'estrutura',/portao de correr|deslizante/],
 ['Porta de enrolar','m²',6,1680,840,'portao',/enrolar|enrolamento/],
 ['Automação de portão','un',1,650,390,'ferramentas',/automacao|automatiza|instalar motor|portao automatico/],
 ['Grade de janela','m²',1,170,250,'portao',/grade|grades/],
 ['Porta de grade','m²',2,560,440,'portao',/porta de grade/],
 ['Guarda-corpo','m',1,240,160,'portao',/guarda[ -]?corpo/],
 ['Corrimão','m',1,150,110,'ferramentas',/corrimao/],
 ['Cobertura metálica','m²',10,1800,900,'ferramentas',/cobertura|telhado/],
 ['Cobertura de policarbonato','m²',10,2200,1100,'ferramentas',/policarbonato/],
 ['Escada metálica','un',1,1750,1250,'solda',/escada/],
 ['Solda e conserto','un',1,45,180,'solda',/solda|reparo|conserto/],
 ['Troca de roldana','un',1,80,160,'ferramentas',/roldana/],
 ['Pintura de portão','m²',6.6,220,320,'portao',/pintura|pintar/],
 ['Revisão de portão e motor','un',1,0,180,'ferramentas',/revisao|manutencao/],
 ['Serviço personalizado','un',1,0,0,'calculo',/personalizado/]
];
const extraRows=[['Kit motor 1/3 HP e controles',650,'mat'],['Discos, solda, galvite e tinta',220,'mat'],['Preparo e pintura',320,'mo'],['Frete e instalação',390,'mo']];
const surprises=[['Reforço de pilar e ponto elétrico',260],['Ponto elétrico para o motor',150],['Retirada de portão antigo',220],['Nivelamento de trilho ou piso',200],['Outro imprevisto',0]];
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
const fmt=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const plusDays=(day,count)=>{const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+Number(count));return dateKey(d)};
const brDate=d=>d?d.split('-').reverse().join('/'):'';
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function amount(value){
 const s=String(value).trim().replace(/\s|R\$/gi,'');
 if(!s)return 0;
 if(!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(s)&&!/^\d+\.\d{1,2}$/.test(s))return NaN;
 const n=Number(/^\d+\.\d{1,2}$/.test(s)?s:s.replaceAll('.','').replace(',','.'));
 return n<=99999999?n:NaN;
}
function parseBrief(text){
 let s=plain(text);
 const words={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90};
 s=s.replace(/\b[a-z]+\b/g,w=>Object.prototype.hasOwnProperty.call(words,w)?words[w]:w).replace(/(\d+) metros? e mei[oa]\b/g,'$1,50').replace(/(\d+)\s*(?:metros?|m)?\s+(?:e|virgula)\s+(\d{1,2})\b/g,'$1,$2').replace(/(\d+)\s*m\s*(\d{2})\b/g,'$1,$2');
 const base=s.split(/\b(?:com|sem)\b/)[0];
 const order=[9,5,14,12,2,3,6,7,10,8,4,1,0,11,13,15];
 const task=/\b(?:pintura|pintar|solda|reparo|conserto)\b/.exec(base);
 const gate=base.indexOf('portao');
 const id=task && gate>=0 && task.index<gate ? (/pint/.test(task[0])?13:11) :
  /basculante/.test(base)&&!/revisao|manutencao|roldana/.test(base)?0:order.find(i=>templates[i][6].test(base))??order.find(i=>templates[i][6].test(s));
 s=s.replace(/(\d+) e mei[oa]\b/g,'$1,50');
 const dims=s.match(/(\d+(?:[.,]\d+)?)\s*(?:metros?|m)?\s*(?:x|×|por)\s*(\d+(?:[.,]\d+)?)/);
 const one=s.match(/(\d+(?:[.,]\d+)?)\s*(?:metros?\b|m²|m2|m\b|unidades?)/);
 const margin=spokenNumbers(plain(text)).match(/(?:margem|lucro)(?: de)?\s*(\d+(?:[.,]\d+)?)/)||spokenNumbers(plain(text)).match(/(\d+(?:[.,]\d+)?)\s*(?:%|por cento)\s*(?:de )?(?:margem|lucro)/);
 const client=text.match(/(?:cliente|para|pra)\s+(?:(?:a|o|dona|senhor|senhora|sr\.?|sra\.?)\s+)*([\p{L}]+(?:\s+(?!(?:de|com|sem|para|portão|portao|grade|um|uma|dois|três|corrimão|cobertura|guarda|no|na|margem)\b)[\p{L}]+){0,2})/iu);
 const costs=readCosts(text);
 const withItem=(item,pattern)=>!!costs[item]||pattern.test(s);
 return {id,client:client?.[1]||'',w:dims?amount(dims[1]):0,h:dims?amount(dims[2]):0,qty:one?amount(one[1]):0,margin:margin?amount(margin[1]):null,costs,motor:withItem('motor',/motor|automatiz/)&&!/sem (?:o )?motor/.test(s),paint:withItem('paint',/pintura|pintad|pintar/)&&!/sem pintura|sem pintar/.test(s),install:withItem('install',/instalacao|instalad|instalar|montagem/)&&!/sem instalacao|sem instalar/.test(s),metal:s.match(/chapa\s*(\d{1,2})\b/)?.[1]};
}
function totals(o){
 const raw=o.rows.map(r=>round(amount(r.qty)*amount(r.price)));
 const cost=round(raw.reduce((a,b)=>a+b,0)),margin=amount(o.margin);
 if(!isFinite(cost)||!isFinite(margin)||margin>=100||raw.some(n=>n<0))return null;
 const total=round(cost/(1-margin/100));
 const prices=raw.map(n=>round(n/(1-margin/100)));
 if(cost>0){const i=raw.indexOf(Math.max(...raw));prices[i]=round(prices[i]+total-prices.reduce((a,b)=>a+b,0))}
 const sum=t=>round(o.rows.reduce((v,r,i)=>v+(r.kind===t?prices[i]:0),0));
 return {cost,total,profit:round(total-cost),prices,mat:sum('mat'),mo:sum('mo'),extra:sum('extra')};
}
