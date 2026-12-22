



/* ================= base ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ic = (n, cls = "") => `<i class="ph-bold ph-${n} ${cls}"></i>`;
const icf = (n, cls = "") => `<i class="ph-fill ph-${n} ${cls}"></i>`;
const brl = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brlCurto = (v) => v >= 1000 ? "R$ " + (v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil" : brl(v);
const mil = (b) => (b / 1000).toLocaleString("pt-BR") + " mil";
const CAT = Object.fromEntries(CATALOGO.map((c) => [c.id, c]));
const HEX = { cobre: "#DD7436", gelo: "#0EA5E9", volt: "#E29E00", agua: "#10A58C", roxo: "#7454EE", azul: "#1765FF", rosa: "#E8396A", ok: "#12A862" };
const HEXL = { cobre: "#FDEDE2", gelo: "#E0F5FC", volt: "#FFF4D4", agua: "#DBF5F0", roxo: "#EEEAFF", azul: "#E6EEFF", rosa: "#FDE5EC", ok: "#DFF5E9" };
const CORES_ROSTO = ["#1765FF", "#10A58C", "#7454EE", "#DD7436", "#E8396A", "#0EA5E9", "#E29E00"];

const tela = $("#tela");
const rodape = $("#rodape");
const params = new URLSearchParams(location.search);


const EU = {nome: APP.instalador, empresa: APP.empresa, cidade: APP.cidade};
const iniciais = (n) => n.replace(/^(Dra?\.|Sr\.|Sra\.)\s*/, "").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
const corRosto = (n) => CORES_ROSTO[Math.abs([...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)) % CORES_ROSTO.length];
const primeiroNome = (n) => n.replace(/^(Dra?\.|Sr\.|Sra\.)\s*/, "").split(" ")[0];
const troca = (txt, o) => txt.replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : `{${k}}`));
const nStr = (n) => String(n).padStart(4, "0");


const DEMO = true;
const RIT = DEMO ? 0.55 : 1;
let paraNoEntender = DEMO && params.get("passo") === "1"; 


if (params.get("anim") === "0") document.body.classList.add("sem-anim");

if (window.innerWidth >= 600 && params.get("frame") !== "0" && !DEMO) document.body.classList.add("moldura");


let tempos = [];
const depois = (ms, fn) => { const id = setTimeout(fn, ms * RIT); tempos.push(id); return id; };
const repete = (ms, fn) => { const id = setInterval(fn, ms); tempos.push(id); return id; };
const limpaTempos = () => { tempos.forEach((id) => { clearTimeout(id); clearInterval(id); }); tempos = []; };

function aviso(txt, icone = "check-circle") {
  const el = $("#aviso");
  el.innerHTML = icf(icone) + txt;
  el.classList.add("on");
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => el.classList.remove("on"), 1900);
}


function contaAte(el, de, ate, ms = 420) {
  if (!el) return;
  const t0 = performance.now();
  const passo = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0) / ms));
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = brl(de + (ate - de) * e);
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
  clearTimeout(el._fim);
  el._fim = setTimeout(() => { el.textContent = brl(ate); }, ms + 60); 
  el.classList.remove("pisca-total"); void el.offsetWidth; el.classList.add("pisca-total");
}


function abreGaveta(html) {
  const g = $("#gaveta");
  g.innerHTML = `<div class="g-alca"></div>${html}`;
  $("#veu").classList.add("on");
  g.classList.add("on");
}
function fechaGaveta() { $("#veu").classList.remove("on"); $("#gaveta").classList.remove("on"); }
$("#veu").addEventListener("click", fechaGaveta);


function carrega(txt, sub, ms = 1500) {
  const el = $("#carregando");
  el.innerHTML = `<div class="cg-caixa"><div class="cg-icone">${icf("file-pdf")}</div><b>${txt}</b><span>${sub}</span><span class="cg-barra"><i></i></span></div>`;
  el.classList.add("on");
  return new Promise((r) => setTimeout(() => { el.classList.remove("on"); r(); }, ms));
}


function notifica(titulo, txt, href) {
  const el = $("#notif");
  el.innerHTML = `<img src="icone.svg" alt=""><div><small>${APP.nome} · agora</small><b>${titulo}</b><span>${txt}</span></div>`;
  el.onclick = () => { el.classList.remove("on"); if (href) location.hash = href; };
  el.classList.add("on");
  clearTimeout(notifica.t);
  notifica.t = setTimeout(() => el.classList.remove("on"), 3800 * RIT);
}

/* ================= orçamento ================= */

function fichaDe(o) {
  return { servico: o.servico, porte: o.porte, portão: o.portão, fabricacao: o.fabricacao, instalacao: o.instalacao, vitri: o.vitri, trava: o.trava, pintura: o.pintura };
}

function noPorte(id, porte) {
  const c = CAT[id];
  if (!c || !c.porte || !porte || porte === "3×2,2 m") return id;
  const k = id + "@" + porte;
  if (!CAT[k]) CAT[k] = { ...c, id: k, preco: Math.round((c.preco * (FATOR_PORTE[porte] || 1)) / 10) * 10, det: c.det.replace("3×2,2 m", porte) };
  return k;
}

const S = {
  numero: NOVO.numero,
  cliente: { nome: NOVO.cliente, tel: NOVO.telefone, endereco: NOVO.endereco, bairro: NOVO.bairro },
  ficha: fichaDe(NOVO),
  itens: NOVO.itens.map((x) => [...x]),
  extras: [],
  imprevistos: [],
  status: "rascunho",
  lembrete: true,
};
function resetaHistoria() {
  S.cliente = { nome: NOVO.cliente, tel: NOVO.telefone, endereco: NOVO.endereco, bairro: NOVO.bairro };
  S.ficha = fichaDe(NOVO);
  S.itens = NOVO.itens.map((x) => [...x]); S.extras = []; S.imprevistos = []; S.status = "rascunho";
}

function valorLinha(id, qtd) {
  const c = CAT[id];
  if (c.un === "m") return Math.max(0, qtd - (c.inclusos || 0)) * c.preco;
  return c.preco * qtd;
}
function detLinha(id, qtd) {
  const c = CAT[id];
  if (c.un === "m" && c.inclusos) {
    const a = qtd - c.inclusos;
    return a > 0 ? `${qtd} m · ${c.inclusos} m inclusos + ${a} m × ${brl(c.preco)}` : `${qtd} m · já inclusos`;
  }
  if (c.un === "m") return `${qtd} m × ${brl(c.preco)}`;
  if (qtd > 1) return `${qtd} × ${brl(c.preco)} · ${c.det}`;
  return c.det;
}
function linhasDe(o) { return [...o.itens, ...(o.extras || []), ...(o.imprevistos || []).map((id) => [id, 1, true])]; }
function somas(linhas) {
  let mat = 0, mo = 0;
  linhas.forEach(([id, q]) => { const v = valorLinha(id, q); CAT[id].tipo === "mat" ? (mat += v) : (mo += v); });
  return { mat, mo, total: mat + mo };
}
const totalDe = (o) => somas(linhasDe(o)).total;
function htmlLinha([id, q, imp], nova = false) {
  const c = CAT[id];
  return `<div class="linha c-${imp ? "rosa" : c.cor} ${nova ? "nova" : ""}" data-id="${id}">
    <span class="tile">${ic(c.icone)}</span>
    <span class="txt"><b>${c.nome}${imp ? `<span class="tag-imp">${icf("warning-circle")} imprevisto</span>` : ""}</b><span>${detLinha(id, q)}</span></span>
    <span class="valor num">${brl(valorLinha(id, q))}</span>
  </div>`;
}


const ehPacote = (f) => f.servico === "pintura" || f.servico === "fabricacao";
function itensDaFicha(f) {
  const p = (id) => noPorte(id, f.porte);
  if (ehPacote(f)) {
    const l = [];
    if (f.instalacao) l.push([p("instalacao"), 1]);
    l.push([p(f.fabricacao === "simples" ? "fabricacao-simples" : "fabricacao"), 1]);
    if (f.vitri) l.push([p("pintura"), 1]);
    if (f.trava) l.push(["trava", 1]);
    if (f.vitri) l.push(["estrutura", 1]);
    l.push(["motor", 1]);
    if (f.instalacao) l.push(["consumiveis", 1]);
    if (f.pintura === "risco") l.push(["reforco-pilar", 1]);
    return l;
  }
  const mapa = {
    cobertura: [["cobertura", 1], ["telha", 4]],
    instalacao: [[p("instalacao"), 1], ["consumiveis", 1]],
    trava: [["trava", 1], ["grade", 1]],
  };
  return mapa[f.servico].map((x) => [...x]);
}
const nomeServico = (id) => (SERVICOS.find((s) => s.id === id) || SERVICOS[0]).nome;

/* ================= desenho do serviço (o portão de lado) ================= */

function estrela(cx, cy, r) {
  const a = r * 0.28;
  return `M${cx} ${cy - r}C${cx + a * 0.35} ${cy - a} ${cx + a} ${cy - a * 0.35} ${cx + r} ${cy}C${cx + a} ${cy + a * 0.35} ${cx + a * 0.35} ${cy + a} ${cx} ${cy + r}C${cx - a * 0.35} ${cy + a} ${cx - a} ${cy + a * 0.35} ${cx - r} ${cy}C${cx - a} ${cy - a * 0.35} ${cx - a * 0.35} ${cy - a} ${cx} ${cy - r}Z`;
}
function esquemaSVG(o, anima = false) {
  return `<svg viewBox="0 0 330 200" xmlns="http://www.w3.org/2000/svg" aria-label="Portão basculante 3×2,2 m com motor"><image href="ilustracoes/portao.svg" x="35" y="20" width="260" height="153"/><path d="M66 155V61L249 41V144" fill="none" stroke="#243949" stroke-width="2.5" class="${anima ? 'desenha' : ''}"/><text x="165" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#172b3b">Portão basculante + motor</text><text x="165" y="192" text-anchor="middle" font-size="12" fill="#495d6c">3,00 × 2,20 m · chapa 18 galvanizada</text></svg>`;
}

/* ================= pedaços de tela ================= */
function topoApp() {
  return `<div class="topo">
    <div class="marca"><img src="simbolo.svg" alt=""><span class="nm">Serralheria no <em>Preço</em> Certo</span></div>
    <div class="grow"></div>
    <a class="bolha-ic toque" data-aviso="Nenhuma notificação nova">${ic("bell")}<span class="ponto"></span></a>
    <a class="avatar toque" href="#/perfil">${iniciais(EU.nome)}</a>
  </div>`;
}
function abas(ativa) {
  const a = (id, href, icone, txt) => `<a class="${ativa === id ? "on" : ""}" href="${href}">${ic(icone)}${txt}</a>`;
  return `<nav class="abas">${a("hoje", "#/", "sun", "Hoje")}${a("orc", "#/orcamentos", "receipt", "Orçamentos")}${a("cli", "#/clientes", "users-three", "Clientes")}</nav>`;
}
function cabInterno(titulo, sub, voltar = "#/", direita = "", iconeVolta = "caret-left") {
  return `<div class="cab">
    <a class="bolha-ic toque" href="${voltar}">${ic(iconeVolta)}</a>
    <div class="titulo"><b>${titulo}</b>${sub ? `<span id="cabSub">${sub}</span>` : ""}</div>
    ${direita || `<span class="bolha-ic" style="visibility:hidden"></span>`}
  </div>`;
}
const SELOS = {
  aprovado: ["ok", "seal-check", "Aprovado"],
  enviado: ["azul", "paper-plane-tilt", "Enviado"],
  visto: ["rosa", "eye", "Viu, não respondeu"],
  recusado: ["cinza", "x-circle", "Recusado"],
  rascunho: ["cinza", "note-pencil", "Rascunho"],
};
const selo = (st, curto = false) => { const [c, i, t] = SELOS[st]; return `<span class="selo c-${c}">${icf(i)}${curto && st === "visto" ? "Viu" : t}</span>`; };
const botaoNovo = () => `<a class="fab toque" data-novo>${icf("microphone")}Novo orçamento</a>`;
function gavetaNovo() {
  abreGaveta(`
    <h3 class="g-tit">Novo orçamento</h3>
    <p class="g-sub">Como você quer montar?</p>
    <a class="opcao toque c-azul" href="#/falar" data-fecha><span class="tile">${icf("microphone")}</span><span class="txt"><b>Falando</b><span>Grava um áudio e o app monta sozinho</span></span>${ic("caret-right")}</a>
    <a class="opcao toque c-roxo" href="#/ficha" data-fecha><span class="tile">${icf("note-pencil")}</span><span class="txt"><b>Na mão</b><span>Preenche a ficha e o desenho do serviço</span></span>${ic("caret-right")}</a>`);
}

/* ================= telas ================= */
function telaBemVindo() {
  return {
    html: `
      <div class="bv">
        <img src="logo-completa.svg" alt="${APP.nome}" class="bv-logo">
        <div class="esquema bv-esq"><div class="e-cab"><b>Portão da Dona Márcia</b><span>Fabricação + pintura</span></div>${esquemaSVG(NOVO, true)}</div>
        <h1>Orçamento de serralheria no preço certo</h1>
        <p>Fala o serviço, confere e manda no WhatsApp do cliente. Produto e mão de obra separados, em 1 minuto.</p>
        <div class="bv-passos">
          <span class="c-azul">${icf("microphone")}Fale</span><i>›</i>
          <span class="c-roxo">${icf("list-checks")}Confira</span><i>›</i>
          <span class="c-ok">${icf("whatsapp-logo")}Envie</span>
        </div>
      </div>`,
    rodape: `<div class="rodape-total so-botao"><a class="botao toque" href="#/">Começar agora ${ic("arrow-right")}</a></div>`,
  };
}

function telaInicio() {
  const hora = new Date().getHours();
  const saud = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  const statusVisita = (v) =>
    v.status === "aprovado" ? `<span class="selo c-ok">${icf("seal-check")}Aprovado</span>`
    : v.status === "orcar" ? `<span class="selo c-azul">${ic("microphone")}Orçar</span>`
    : `<span class="selo c-agua">${brl(+v.status).replace(",00", "")}</span>`;
  const vencendo = CLIENTES.filter((c) => c.vence);
  return {
    html: `
      ${topoApp()}
      <div class="ola">
        <small>${APP.hoje} · ${AGENDA.length} serviços hoje</small>
        <h1>${saud}, <span>${EU.nome}</span></h1>
      </div>
      ${abas("hoje")}

      <a class="heroi toque" href="#/falar" style="display:block">
        <svg class="ventos" viewBox="0 0 260 160" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">
          <path d="M10 40 C60 10 110 70 160 40 S240 20 270 40"/><path d="M10 80 C60 50 110 110 160 80 S240 60 270 80"/><path d="M10 120 C60 90 110 150 160 120 S240 100 270 120"/>
        </svg>
        <span class="eti">${icf("sparkle")} Orçamento por áudio</span>
        <h2>Fala o serviço. O orçamento sai pronto.</h2>
        <p>Produto, mão de obra e total separados, em 1 minuto.</p>
        <span class="mic">${icf("microphone")}</span>
        <div class="linha-acoes">
          <span class="pilula-vidro" data-href="#/ficha">${ic("note-pencil")}Montar na mão</span>
        </div>
      </a>

      <div class="numeros">
        <a class="numero toque" href="#/orcamentos"><b class="num">${brlCurto(APP.orcadoMes)}</b><span>orçado em ${APP.mes}</span></a>
        <a class="numero toque" href="#/orcamentos"><b class="num">${APP.aprovadosPct}%</b><span>aprovados</span></a>
        <a class="numero cor c-agua toque" href="#/limpezas"><b class="num">${vencendo.length}</b><span>manutenções pra avisar</span></a>
      </div>

      <section class="secao">
        <div class="secao-cab"><div><h3>Agenda de hoje</h3><small>${AGENDA.length} serviços · ${EU.cidade}</small></div><a href="#/orcamentos">Ver tudo ${ic("caret-right")}</a></div>
        <div class="agenda">
          ${AGENDA.map((v) => `
            <div class="visita">
              <div class="hora num">${v.hora}</div>
              <a class="cartao toque c-${v.cor}" ${v.status === "orcar" ? `href="#/falar"` : `data-aviso="${v.tipo} · ${v.cliente} · ${v.local}"`}>
                <span class="tile">${ic(v.icone)}</span>
                <span class="txt"><b>${v.cliente}</b><span>${v.tipo} · ${v.eq}</span></span>
                ${statusVisita(v)}
              </a>
            </div>`).join("")}
        </div>
      </section>

      <section class="secao">
        <div class="limpeza">
          <div class="l-topo">
            <span class="tile">${ic("drop")}</span>
            <div><b>${vencendo.length} clientes fazem 12 meses de pintura esse mês</b><p>O app já deixou a mensagem pronta. É só mandar e agendar.</p></div>
          </div>
          <div class="l-base">
            <div class="rostos">${vencendo.slice(0, 4).map((c) => `<span style="background:${corRosto(c.nome)}">${iniciais(c.nome)}</span>`).join("")}<span style="background:#0B1F35">+${vencendo.length - 4}</span></div>
            <a class="botao-agua toque" href="#/limpezas">${icf("whatsapp-logo")}Avisar todos</a>
          </div>
        </div>
      </section>
    `,
  };
}

/* ----- falar: grava → entende → monta ----- */
function telaFalar(q) {
  resetaHistoria();
  const fim = q.get("fim") === "1";
  const monta = q.get("monta") === "1";
  return {
    html: `${cabInterno("Orçamento por áudio", "Fala do seu jeito, o app entende", "#/", "", "x")}<div id="fCorpo"></div>`,
    depois: () => (fim ? falarMontar(true) : monta ? falarMontar(false) : falarParado()),
  };
}

function falarParado() {
  $("#fCorpo").innerHTML = `
    <div class="falar-zona">
      <a class="mic-gigante toque" id="fMic"><span class="anel"></span><span class="anel"></span><span class="anel"></span>${icf("microphone")}</a>
      <h2>Toca e fala o serviço</h2>
      <p>Cliente, portão, serviços e a proteção</p>
    </div>
    <div class="dica"><small>${icf("lightbulb")} Fala assim</small>“${FALA}”</div>
    <a class="link-mao toque" href="#/ficha">${ic("note-pencil")}Prefiro montar na mão</a>`;
  $("#fMic").onclick = falarGravando;
}

function falarGravando() {
  const palavras = FALA.split(" ");
  $("#cabSub").textContent = "Gravando…";
  $("#fCorpo").innerHTML = `
    <div class="falar-zona gravando">
      <a class="mic-gigante toque" id="fMic"><span class="anel"></span><span class="anel"></span><span class="anel"></span>${icf("stop")}</a>
      <div class="cronometro num" id="fCron">0:00</div>
      <div class="ondas" id="fOndas">${"<i></i>".repeat(30)}</div>
    </div>
    <div class="fala-viva" id="fViva"><span class="cursor"></span></div>`;
  const barras = $$("#fOndas i");
  repete(110, () => barras.forEach((b, i) => { b.style.height = 6 + Math.random() * (14 + 22 * Math.sin((i / 30) * Math.PI)) + "px"; }));
  let seg = 0;
  repete(500, () => { seg++; $("#fCron").textContent = "0:" + String(seg).padStart(2, "0"); });
  let i = 0;
  const viva = $("#fViva");
  const escreve = () => {
    if (i >= palavras.length) { depois(700, falarEntender); return; }
    viva.innerHTML = palavras.slice(0, ++i).join(" ") + ' <span class="cursor"></span>';
    depois(palavras[i - 1].match(/[.,]$/) ? 360 : 190, escreve);
  };
  depois(400, escreve);
  let parou = false;
  $("#fMic").onclick = () => { if (parou) return; parou = true; limpaTempos(); falarEntender(); };
}

function marcaFala() {
  let txt = FALA;
  MARCAS_FALA.forEach((m, i) => { txt = txt.replace(m.trecho, `<mark class="c-${m.cor}" data-m="${i}">${m.trecho}</mark>`); });
  return txt;
}
function barrinhas(n = 26) {
  return Array.from({ length: n }, (_, i) => `<i style="height:${5 + Math.round(Math.abs(Math.sin(i * 1.7) * 16) + (i % 3) * 2)}px"></i>`).join("");
}

function falarEntender() {
  limpaTempos();
  $("#cabSub").textContent = "Entendendo a fala…";
  $("#fCorpo").innerHTML = `
    <div class="audio-enviado"><span class="play">${icf("play")}</span><span class="barrinhas">${barrinhas()}</span><em class="num">0:13</em></div>
    <div class="texto-fala"><small>Você falou</small>${marcaFala()}</div>
    <div class="passos-ent" id="fPassos">${MARCAS_FALA.map((m) => `<div class="passo-ent"><span class="bol">${ic("check")}</span>${m.rotulo}<span class="pv"></span></div>`).join("")}</div>`;
  const passos = $$("#fPassos .passo-ent");
  MARCAS_FALA.forEach((m, i) => {
    depois(250 + i * 520, () => { passos[i].classList.add("vez"); passos[i].querySelector(".bol").innerHTML = ic("spinner-gap"); });
    depois(250 + i * 520 + 380, () => {
      passos[i].classList.remove("vez"); passos[i].classList.add("on");
      passos[i].querySelector(".bol").innerHTML = ic("check");
      passos[i].querySelector(".pv").textContent = m.valor;
      $(`mark[data-m="${i}"]`).classList.add("on");
    });
  });
  if (!paraNoEntender) depois(250 + MARCAS_FALA.length * 520 + 500, () => falarMontar(false));
}

function falarMontar(instantaneo) {
  limpaTempos();
  $("#cabSub").textContent = instantaneo ? "Orçamento pronto" : "Montando o orçamento…";
  const linhas = NOVO.itens.map((x) => [...x]);
  $("#fCorpo").innerHTML = `
    <div class="audio-enviado"><span class="play">${icf("play")}</span><span class="barrinhas">${barrinhas()}</span><em class="num">0:13</em></div>
    <div class="texto-fala"><small>Você falou</small>${marcaFala()}</div>
    <div class="esquema">
      <div class="e-cab"><b>Entendi assim</b><span>${NOVO.portão} · fabricação, pintura e instalação</span></div>
      ${esquemaSVG(NOVO, !instantaneo)}
    </div>
    <div class="grupo c-cobre"><div class="grupo-cab"><b>${ic("package")}Material</b><span class="num" id="sMat">${brl(0)}</span></div><div class="lista" id="lMat"></div></div>
    <div class="grupo c-azul"><div class="grupo-cab"><b>${ic("wrench")}Mão de obra</b><span class="num" id="sMo">${brl(0)}</span></div><div class="lista" id="lMo"></div></div>`;
  $$("mark").forEach((m) => m.classList.add("on"));
  tela.classList.add("com-rodape");
  rodape.innerHTML = rodapeTotal(`<a class="botao toque" id="fIr" href="#/orcamento" ${instantaneo ? "" : "disabled"}>${ic("check-circle")}Conferir orçamento</a>`);
  let feitas = [];
  const atualiza = (anima) => {
    const s = somas(feitas);
    const ant = somas(feitas.slice(0, -1));
    if (anima) contaAte($("#rTotal"), ant.total, s.total, 380); else $("#rTotal").textContent = brl(s.total);
    $("#sMat").textContent = $("#rMat").textContent = brl(s.mat);
    $("#sMo").textContent = $("#rMo").textContent = brl(s.mo);
  };
  if (instantaneo) {
    feitas = linhas;
    $("#lMat").innerHTML = linhas.filter(([id]) => CAT[id].tipo === "mat").map((l) => htmlLinha(l)).join("");
    $("#lMo").innerHTML = linhas.filter(([id]) => CAT[id].tipo === "mo").map((l) => htmlLinha(l)).join("");
    atualiza(false);
    return;
  }
  linhas.forEach((l, i) => {
    depois(1300 + i * 520, () => {
      const alvo = CAT[l[0]].tipo === "mat" ? $("#lMat") : $("#lMo");
      alvo.insertAdjacentHTML("beforeend", htmlLinha(l, true));
      feitas.push(l);
      atualiza(true);
      rolaAte(alvo.lastElementChild);
    });
  });
  depois(1300 + linhas.length * 520 + 200, () => {
    $("#cabSub").textContent = "Orçamento pronto";
    $("#fIr").removeAttribute("disabled");
  });
}

function rolaAte(el, folga = 150) {
  if (!el) return;
  const r = el.getBoundingClientRect(), rt = tela.getBoundingClientRect();
  if (r.bottom > rt.bottom - folga) tela.scrollTo({ top: tela.scrollTop + (r.bottom - (rt.bottom - folga)) + 8, behavior: "smooth" });
}

function rodapeTotal(botoes) {
  return `<div class="rodape-total">
    <div class="rt-linha">
      <div><small>Total do orçamento</small><div class="total num" id="rTotal">${brl(0)}</div></div>
      <div class="divisao num">Material <b id="rMat">${brl(0)}</b><br>Mão de obra <b id="rMo">${brl(0)}</b></div>
    </div>
    ${botoes}
  </div>`;
}
function poeTotais(linhas, anima = false, de = null) {
  const s = somas(linhas);
  if (anima) contaAte($("#rTotal"), de ?? 0, s.total, 420); else $("#rTotal").textContent = brl(s.total);
  $("#rMat").textContent = brl(s.mat);
  $("#rMo").textContent = brl(s.mo);
  $$("[data-soma-mat]").forEach((e) => (e.textContent = brl(s.mat)));
  $$("[data-soma-mo]").forEach((e) => (e.textContent = brl(s.mo)));
  return s;
}

/* ----- ficha: orçamento na mão ----- */
function telaFicha() {
  resetaHistoria();
  const f = S.ficha;
  const campo = (id, rot, icone, auto, tipo = "text") =>
    `<label class="campo"><span class="c-ic">${ic(icone)}</span><span class="c-txt"><small>${rot}</small><input id="${id}" type="${tipo}" data-auto="${auto}" autocomplete="off" placeholder="Toque pra preencher"></span></label>`;
  return {
    html: `
      ${cabInterno("Orçamento na mão", "Nº " + nStr(S.numero), "#/", `<a class="bolha-ic toque" href="#/falar">${ic("microphone")}</a>`)}
      <div class="ficha">
        <section class="bloco">
          <h4>${icf("user")}Cliente</h4>
          <div class="campos">
            ${campo("fNome", "Nome", "user", NOVO.cliente)}
            ${campo("fTel", "WhatsApp", "whatsapp-logo", NOVO.telefone, "tel")}
            ${campo("fEnd", "Endereço", "map-pin", NOVO.endereco + " · " + NOVO.bairro)}
          </div>
        </section>

        <section class="bloco">
          <h4>${icf("wrench")}Serviço</h4>
          <div class="chips-serv">${SERVICOS.map((s) => `<a class="chip-serv toque c-${s.cor}" data-serv="${s.id}"><span class="tile">${ic(s.icone)}</span>${s.nome}</a>`).join("")}</div>
        </section>

        <section class="bloco">
          <h4>${icf("car-profile")}Medidas do portão</h4>
          <div class="marcas">${PORTES.map((m) => `<a class="toque" data-porte="${m}">${m}</a>`).join("")}</div>
        </section>

        <section class="bloco" id="blocoLocal">
          <h4>${icf("sparkle")}Pacote do serviço</h4>
          <div class="esquema dentro"><div class="e-cab"><b>Desenho do serviço</b><span id="fEsqSub"></span></div><div id="fEsqSvg"></div></div>
          <div class="controles">
            <div class="ctrl-dupla"><small>Fabricação</small><div class="seg"><a class="toque" data-pol="simples">${ic("sparkle")}Simples</a><a class="toque" data-pol="tecnico">${ic("sparkle")}Completo</a></div></div>
            <div class="ctrl-dupla"><small>Pintura</small><div class="seg"><a class="toque" data-pintura="normal">${ic("check-circle")}Pilar firme</a><a class="toque" data-pintura="risco">${ic("eraser")}Pilar oco</a></div></div>
            <div class="linha-tog"><span>${ic("shower")}Frete e instalação</span><a class="tog toque" data-tog="instalacao"><i></i></a></div>
            <div class="linha-tog"><span>${ic("shield-check")}Pintura 1 ano</span><a class="tog toque" data-tog="vitri"><i></i></a></div>
            <div class="linha-tog"><span>${ic("headlights")}Troca de roldana</span><a class="tog toque" data-tog="trava"><i></i></a></div>
          </div>
        </section>

        <section class="bloco sem-fundo">
          <div class="grupo c-cobre" style="margin:0"><div class="grupo-cab"><b>${ic("package")}Material</b><span class="num" data-soma-mat></span></div><div class="lista" id="lMat"></div></div>
          <div class="grupo c-azul" style="margin:16px 0 0"><div class="grupo-cab"><b>${ic("wrench")}Mão de obra</b><span class="num" data-soma-mo></span></div><div class="lista" id="lMo"></div></div>
          <a class="add-item toque" data-additem>${ic("plus-circle")}Adicionar item do catálogo</a>
        </section>
      </div>`,
    rodape: rodapeTotal(`<a class="botao toque" href="#/orcamento" data-irorc>${ic("check-circle")}Ver orçamento</a>`),
    depois: () => fichaAtualiza(null),
  };
}

function fichaAtualiza(antes) {
  const f = S.ficha;
  const pac = ehPacote(f);
  $("#blocoLocal").style.display = pac ? "" : "none";
  $$("[data-serv]").forEach((e) => e.classList.toggle("on", e.dataset.serv === f.servico));
  $$("[data-porte]").forEach((e) => e.classList.toggle("on", e.dataset.porte === f.porte));
  $$("[data-pol]").forEach((e) => e.classList.toggle("on", e.dataset.pol === f.fabricacao));
  $$("[data-pintura]").forEach((e) => e.classList.toggle("on", e.dataset.pintura === f.pintura));
  $$("[data-tog]").forEach((e) => e.classList.toggle("on", !!f[e.dataset.tog]));
  if (pac) {
    $("#fEsqSvg").innerHTML = esquemaSVG(f);
    $("#fEsqSub").textContent = `${f.porte} · ${f.fabricacao === "simples" ? "fabricacao simples" : "fabricacao completo"}`;
  }
  S.itens = itensDaFicha(f);
  const linhas = linhasDe(S);
  const velhos = new Set((antes || []).map(([id, q]) => id + ":" + q));
  const novaL = (l) => !!antes && !velhos.has(l[0] + ":" + l[1]);
  $("#lMat").innerHTML = linhas.filter(([id]) => CAT[id].tipo === "mat").map((l) => htmlLinha(l, novaL(l))).join("");
  $("#lMo").innerHTML = linhas.filter(([id]) => CAT[id].tipo === "mo").map((l) => htmlLinha(l, novaL(l))).join("");
  poeTotais(linhas, !!antes, antes ? somas(antes).total : 0);
}

function fichaMexe(fn) {
  const antes = linhasDe(S);
  fn(S.ficha);
  fichaAtualiza(antes);
}


function digitaSozinho(inp) {
  if (inp.value || inp.dataset.digitando) return;
  inp.dataset.digitando = "1";
  const alvo = inp.dataset.auto;
  let i = 0;
  const t = setInterval(() => {
    inp.value = alvo.slice(0, ++i);
    if (i >= alvo.length) { clearInterval(t); delete inp.dataset.digitando; setTimeout(() => inp.blur(), 150); }
  }, 45);
}

function gavetaCatalogo() {
  const grupo = (tipo, tit, cor) => `<div class="g-grupo c-${cor}"><b>${tit}</b>${CATALOGO.filter((c) => c.tipo === tipo && !IMPREVISTOS.includes(c.id) && !c.id.startsWith("inst-")).map((c) => `
    <a class="g-item toque c-${c.cor}" data-addcat="${c.id}"><span class="tile">${ic(c.icone)}</span><span class="txt"><b>${c.nome}</b><span>${c.det}</span></span><em class="num">${brl(c.preco)}${c.un ? "/m" : ""}</em></a>`).join("")}</div>`;
  abreGaveta(`<h3 class="g-tit">Adicionar item</h3><p class="g-sub">Seus preços, já salvos no app</p><div class="g-rola">${grupo("mat", "Material", "cobre")}${grupo("mo", "Mão de obra", "azul")}</div>`);
}

/* ----- conferir o orçamento ----- */
function dadosOrc(n) {
  if (!n || +n === S.numero) {
    return { numero: S.numero, cliente: S.cliente, f: S.ficha, itens: S.itens, extras: S.extras, imprevistos: S.imprevistos, status: S.status, meu: true };
  }
  const o = ORCAMENTOS.find((x) => x.n === +n);
  if (!o) return null;
  return { numero: o.n, cliente: { nome: o.cliente, tel: o.tel, endereco: o.bairro, bairro: o.bairro }, f: { servico: o.servico, eq: o.eq }, itens: o.itens, extras: [], imprevistos: [], status: o.status, meu: false, servicoNome: o.servico };
}
const eqTexto = (f) => f.eq ? f.eq : `${f.porte}: ${ehPacote(f) ? (f.vitri ? "portão basculante + motor" : "fabricacao") : nomeServico(f.servico).toLowerCase()}`;
const localTexto = (f) => f.eq ? f.servico : `${f.portão || f.porte}${ehPacote(f) ? (f.fabricacao === "simples" ? " · fabricacao simples" : " · fabricacao completo") : ""}${f.trava && ehPacote(f) ? " · roldanas" : ""}`;

function telaOrcamento(q, n) {
  const d = dadosOrc(n);
  if (!d) return telaOrcamentos();
  const f = d.f;
  const servTxt = d.servicoNome || nomeServico(f.servico);
  const linhas = linhasDe(d);
  const pdfHref = d.meu ? "#/pdf" : `#/pdf/${d.numero}`;
  const botoes = d.meu
    ? `<div class="dois-botoes"><a class="botao claro toque mini" href="#/pdf">${icf("file-pdf")}PDF</a><a class="botao wa toque" data-enviar>${icf("whatsapp-logo")}Mandar no WhatsApp</a></div>`
    : d.status === "visto"
      ? `<div class="dois-botoes"><a class="botao claro toque mini" href="${pdfHref}">${icf("file-pdf")}PDF</a><a class="botao wa toque" data-aviso="Mensagem pronta aberta no WhatsApp">${icf("whatsapp-logo")}Chamar de volta</a></div>`
      : `<div class="dois-botoes"><a class="botao claro toque mini" href="${pdfHref}">${icf("file-pdf")}PDF</a><a class="botao toque" data-aviso="Copiado como orçamento novo">${ic("copy")}Usar de modelo</a></div>`;
  return {
    html: `
      ${cabInterno("Confira o orçamento", "Nº " + nStr(d.numero), d.meu ? "#/" : "#/orcamentos", `<a class="bolha-ic toque" href="${pdfHref}">${ic("file-pdf")}</a>`)}
      ${!d.meu || d.status !== "rascunho" ? `<div class="faixa-status">${selo(d.status)}${d.status === "visto" ? "<span>Abriu o PDF ontem e não respondeu</span>" : ""}</div>` : ""}
      <div class="cartao-cli">
        <span class="av-g" style="background:${corRosto(d.cliente.nome)}">${iniciais(d.cliente.nome)}</span>
        <div class="txt"><b>${d.cliente.nome}</b><span>${d.cliente.tel} · ${d.cliente.bairro}</span></div>
        <span class="selo c-azul">${servTxt}</span>
      </div>
      <div class="cartao-eq">
        <span class="eq-tile">${icf("car-profile")}</span>
        <div class="txt"><b>${eqTexto(f)}</b><span>${localTexto(f)}</span></div>
      </div>
      ${d.meu && ehPacote(f) ? `<div class="esquema mini-esq">${esquemaSVG(f)}</div>` : ""}
      ${grupoOrc(linhas, "mat")}
      ${grupoOrc(linhas, "mo")}
      <div class="grupo c-rosa" id="gImp" ${d.imprevistos.length ? "" : `style="display:none"`}><div class="grupo-cab"><b>${icf("warning-circle")}Imprevisto</b></div><div class="lista" id="lImp">${linhas.filter(([, , imp]) => imp).map((l) => htmlLinha(l)).join("")}</div></div>
      ${d.meu ? `<a class="add-imp toque" data-imprevisto>${icf("warning-circle")}Apareceu imprevisto? Adiciona aqui</a>` : ""}
      <div class="notas">
        <span>${ic("shield-check")}${APP.garantia}</span>
        <span>${ic("calendar-check")}${APP.validade}</span>
        <span>${ic("credit-card")}Pix ou cartão</span>
      </div>`,
    rodape: rodapeTotal(botoes),
    depois: () => poeTotais(linhas),
  };
}

function grupoOrc(linhas, tipo) {
  const l = linhas.filter(([id, , imp]) => CAT[id].tipo === tipo && !imp);
  if (!l.length) return "";
  return tipo === "mat"
    ? `<div class="grupo c-cobre"><div class="grupo-cab"><b>${ic("package")}Material</b><span class="num" data-soma-mat></span></div><div class="lista">${l.map((x) => htmlLinha(x)).join("")}</div></div>`
    : `<div class="grupo c-azul"><div class="grupo-cab"><b>${ic("wrench")}Mão de obra</b><span class="num" data-soma-mo></span></div><div class="lista">${l.map((x) => htmlLinha(x)).join("")}</div></div>`;
}

function gavetaImprevisto() {
  abreGaveta(`
    <h3 class="g-tit">Imprevisto no serviço</h3>
    <p class="g-sub">Entra separado no orçamento, o cliente vê o porquê</p>
    ${IMPREVISTOS.map((id) => { const c = CAT[id]; const ja = S.imprevistos.includes(id); return `
      <a class="g-item toque c-${c.cor} ${ja ? "ja" : ""}" data-addimp="${id}"><span class="tile">${ic(c.icone)}</span><span class="txt"><b>${c.nome}</b><span>${c.det}</span></span><em class="num">${ja ? "adicionado" : "+ " + brl(c.preco)}</em></a>`; }).join("")}`);
}

function adicionaImprevisto(id) {
  if (S.imprevistos.includes(id)) { fechaGaveta(); return; }
  const antes = totalDe(S);
  S.imprevistos.push(id);
  fechaGaveta();
  $("#gImp").style.display = "";
  $("#lImp").insertAdjacentHTML("beforeend", htmlLinha([id, 1, true], true));
  poeTotais(linhasDe(S), true, antes);
  setTimeout(() => rolaAte($("#lImp").lastElementChild, 170), 80);
  aviso("Imprevisto adicionado", "warning-circle");
}

async function enviarWhatsapp() {
  await carrega("Gerando o PDF…", `Orcamento-${nStr(S.numero)}.pdf`, DEMO ? 900 : 1500);
  S.status = "enviado";
  location.replace("#/whatsapp");
}

/* ----- PDF ----- */
function telaPdf(q, n) {
  const d = dadosOrc(n) || dadosOrc();
  const f = d.f;
  const linhas = linhasDe(d);
  const s = somas(linhas);
  const lin = ([id, qt, imp]) => `<tr><td><b>${CAT[id].nome}${imp ? " <i>(imprevisto)</i>" : ""}</b><span>${detLinha(id, qt)}</span></td><td class="num">${brl(valorLinha(id, qt))}</td></tr>`;
  return {
    html: `
      ${cabInterno(`Orcamento-${nStr(d.numero)}.pdf`, "2 páginas · PDF", d.meu ? "#/orcamento" : `#/orcamento/${d.numero}`, `<a class="bolha-ic toque" data-aviso="Compartilhar o PDF">${ic("share-network")}</a>`)}
      <div class="pdf-fundo">
        <div class="pdf">
          <div class="pdf-topo">
            <div class="pdf-marca"><img src="simbolo.svg" alt=""><div><b>${EU.empresa}</b><span>${EU.nome} · ${APP.telefone}</span><span>${EU.cidade}</span></div></div>
            <div class="pdf-num"><small>ORÇAMENTO</small><b>Nº ${nStr(d.numero)}</b><span>17/10/2026</span></div>
          </div>
          <div class="pdf-faixa"></div>
          <div class="pdf-2col">
            <div><small>CLIENTE</small><b>${d.cliente.nome}</b><span>${d.cliente.tel}</span><span>${d.cliente.endereco}${d.cliente.endereco !== d.cliente.bairro ? " · " + d.cliente.bairro : ""}</span></div>
            <div><small>SERVIÇO</small><b>${d.servicoNome || nomeServico(f.servico)}</b><span>${eqTexto(f)}</span><span>${localTexto(f)}</span></div>
          </div>
          <table class="pdf-tab">
            <tr class="cab-mat"><th>PRODUTOS</th><th class="num">${brl(s.mat)}</th></tr>
            ${linhas.filter(([id]) => CAT[id].tipo === "mat").map(lin).join("")}
            <tr class="cab-mo"><th>MÃO DE OBRA</th><th class="num">${brl(s.mo)}</th></tr>
            ${linhas.filter(([id]) => CAT[id].tipo === "mo").map(lin).join("")}
          </table>
          <div class="pdf-total"><span>TOTAL</span><b class="num">${brl(s.total)}</b></div>
          <div class="pdf-notas"><span>✓ ${APP.garantia}</span><span>✓ ${APP.validade}</span><span>✓ Pagamento: Pix ou cartão</span></div>
          <div class="pdf-aprova">Pra aprovar, é só responder <b>APROVO</b> no WhatsApp.</div>
        </div>
      </div>`,
    rodape: d.meu ? `<div class="rodape-total so-botao"><a class="botao wa toque" data-enviar>${icf("whatsapp-logo")}Mandar no WhatsApp</a></div>` : "",
  };
}

/* ----- WhatsApp ----- */
function zapCab(nome, sub, volta) {
  return `<div class="zap-cab">
    <a class="toque" href="${volta}">${ic("caret-left")}</a>
    <span class="zap-av" style="background:${corRosto(nome)}">${iniciais(nome)}</span>
    <div class="zap-nome"><b>${nome}</b><span id="zapSub">${sub}</span></div>
    ${ic("video-camera")}${ic("phone")}
  </div>`;
}
const zapBarra = () => `<div class="zap-barra"><span>${ic("plus")}</span><div class="zap-input">Mensagem</div><span>${ic("camera")}</span><span class="zap-mic">${icf("microphone")}</span></div>`;
function zapAdd(html) {
  const chat = $("#zap");
  chat.insertAdjacentHTML("beforeend", html);
  tela.scrollTo({ top: tela.scrollHeight, behavior: "smooth" });
  return chat.lastElementChild;
}

function telaWhatsapp() {
  const total = totalDe(S);
  const nome = S.cliente.nome;
  const msg = troca(MSG.orcamento, { instalador: EU.nome, total: brl(total) }).replace("Márcia", primeiroNome(nome));
  return {
    zap: true,
    html: `${zapCab(nome, "online", "#/orcamento")}<div class="zap-chat" id="zap"><div class="zap-dia">Hoje</div></div>`,
    rodape: zapBarra(),
    depois: () => {
      depois(400, () => zapAdd(`<div class="zap-msg eu">${msg.replace(/Total: (R\$ [\d.,]+)/, "<b>Total: $1</b>")}<em>10:41 <i class="tique">✓✓</i></em></div>`));
      depois(1200, () => zapAdd(`<div class="zap-msg eu doc"><span class="zap-doc"><span class="pdf-ic">PDF</span><span><b>Orcamento-${nStr(S.numero)}.pdf</b><small>2 páginas · PDF · 148 kB</small></span></span><em>10:41 <i class="tique">✓✓</i></em></div>`));
      depois(2200, () => $$(".tique").forEach((t) => t.classList.add("lido")));
      depois(2600, () => { $("#zapSub").textContent = "digitando…"; zapAdd(`<div class="zap-msg ela digitando"><i></i><i></i><i></i></div>`); });
      depois(4200, () => {
        $(".digitando")?.remove(); $("#zapSub").textContent = "online";
        zapAdd(`<div class="zap-msg ela">${MSG.resposta}<em>10:43</em></div>`);
        S.status = "aprovado";
      });
      depois(5000, () => zapAdd(`<div class="zap-aprovado">${icf("seal-check")}Orçamento aprovado · ${brl(total)}</div>`));
      depois(5500, () => notifica(`${primeiroNome(nome)} aprovou o orçamento!`, `${brl(total)} · toca pra agendar`, "#/aprovado"));
      depois(8200, () => { if (location.hash.startsWith("#/whatsapp")) location.replace("#/aprovado"); });
    },
  };
}

/* ----- aprovado + lembrete de manutenção ----- */
function telaAprovado() {
  S.status = "aprovado";
  const total = totalDe(S);
  const nome = S.cliente.nome;
  const msgL = troca(MSG.revisao, { nome: primeiroNome(nome), instalador: EU.nome, empresa: EU.empresa, preco: brl(APP.precoRevisao).replace(",00", "") });
  return {
    html: `
      ${cabInterno("Orçamento aprovado", "Nº " + nStr(S.numero), "#/")}
      <div class="aprov">
        <div class="carimbo-zona">
          <div class="doc-mini">
            <img src="simbolo.svg" alt="">
            <span class="dm-l l1"></span><span class="dm-l l2"></span><span class="dm-l l3"></span><span class="dm-l l4"></span>
            <b class="num">${brl(total)}</b>
          </div>
          <div class="carimbo">${icf("seal-check")}APROVADO</div>
        </div>
        <h2>${primeiroNome(nome)} aprovou!</h2>
        <p>${brl(total)} · ${NOVO.resumo}</p>
        <div class="agendado c-azul"><span class="tile">${icf("calendar-check")}</span><span class="txt"><b>${NOVO.aprovaEm}</b><span>${S.cliente.endereco}</span></span><span class="selo c-ok">Na agenda</span></div>
      </div>
      <section class="lembrete">
        <div class="lb-cab">
          <span class="tile">${ic("drop")}</span>
          <div><b>Lembrete de manutenção</b><span>Em 12 meses o app manda essa mensagem pra ${primeiroNome(nome)}</span></div>
          <a class="tog toque ${S.lembrete ? "on" : ""}" data-lembrete><i></i></a>
        </div>
        <div class="lb-msg"><small>${icf("whatsapp-logo")} abril de 2027</small>${msgL}</div>
      </section>`,
    rodape: `<div class="rodape-total so-botao"><a class="botao toque" href="#/orcamentos">${ic("receipt")}Ver nos orçamentos</a></div>`,
    depois: () => depois(250, () => $(".carimbo")?.classList.add("bate")),
  };
}

/* ----- lista de orçamentos ----- */
let filtroOrc = "todos";
let redesenha = null; 
function telaOrcamentos() {
  const lista = ORCAMENTOS.map((o) => ({ ...o, total: totalDe({ itens: o.itens }) }));
  if (S.status !== "rascunho") lista.unshift({ n: S.numero, dia: "Hoje", hora: "10:41", cliente: S.cliente.nome, eq: eqTexto(S.ficha), servico: nomeServico(S.ficha.servico), status: S.status, cor: "azul", icone: "wrench", total: totalDe(S), meu: true });
  const filtros = [["todos", "Todos"], ["aprovado", "Aprovados"], ["enviado", "Enviados"], ["visto", "Viu, não respondeu"], ["recusado", "Recusados"]];
  const conta = (st) => (st === "todos" ? lista.length : lista.filter((o) => o.status === st).length);
  const vistos = lista.filter((o) => o.status === "visto");
  redesenha = () => {
    const l = filtroOrc === "todos" ? lista : lista.filter((o) => o.status === filtroOrc);
    const dias = [...new Set(l.map((o) => o.dia))];
    $("#orcLista").innerHTML = dias.length ? dias.map((d) => `
      <div class="dia"><small>${d}</small>
        <div class="lista">${l.filter((o) => o.dia === d).map((o) => `
          <a class="orc-linha toque c-${o.cor}" href="${o.meu ? "#/orcamento" : "#/orcamento/" + o.n}">
            <span class="tile">${ic(o.icone)}</span>
            <span class="txt"><b>${o.cliente}</b><span>${o.servico} · ${o.eq} · ${o.hora}</span></span>
            <span class="dir"><b class="num">${brl(o.total)}</b>${selo(o.status, true)}</span>
          </a>`).join("")}</div>
      </div>`).join("") : `<div class="vazio">${ic("receipt")}Nenhum orçamento aqui</div>`;
    $$("[data-filtro]").forEach((e) => e.classList.toggle("on", e.dataset.filtro === filtroOrc));
  };
  return {
    html: `
      ${topoApp()}
      <div class="ola"><small>${APP.mes[0].toUpperCase() + APP.mes.slice(1)} · ${lista.length + 33} orçamentos</small><h1>Orçamentos</h1></div>
      ${abas("orc")}
      <div class="numeros">
        <div class="numero"><b class="num">${brlCurto(APP.orcadoMes)}</b><span>orçado no mês</span></div>
        <div class="numero"><b class="num">${APP.aprovadosPct}%</b><span>aprovados</span></div>
        <a class="numero cor c-rosa toque" data-filtro="visto"><b class="num">${vistos.length}</b><span>viram e não responderam</span></a>
      </div>
      <div class="filtros">${filtros.map(([id, t]) => `<a class="toque" data-filtro="${id}">${t} <em>${conta(id)}</em></a>`).join("")}</div>
      <div id="orcLista" class="orc-lista"></div>`,
    rodape: botaoNovo(),
    depois: () => redesenha(),
  };
}

/* ----- clientes ----- */
let filtroCli = "todos";
function telaClientes() {
  const vence = CLIENTES.filter((c) => c.vence).length;
  redesenha = () => {
    const l = CLIENTES.map((c, i) => ({ ...c, i })).filter((c) => filtroCli === "todos" || c.vence);
    $("#cliLista").innerHTML = `<div class="lista">${l.map((c) => `
      <a class="cli-linha toque" href="#/cliente/${c.i}">
        <span class="av" style="background:${corRosto(c.nome)}">${iniciais(c.nome)}</span>
        <span class="txt"><b>${c.nome}</b><span>${c.eq} · ${c.bairro}</span></span>
        ${c.vence ? `<span class="selo c-agua">${ic("drop")}${c.proxima}</span>` : `<span class="prox">manutenção<br>${c.proxima}</span>`}
      </a>`).join("")}</div>`;
    $$("[data-fcli]").forEach((e) => e.classList.toggle("on", e.dataset.fcli === filtroCli));
  };
  return {
    html: `
      ${topoApp()}
      <div class="ola"><small>${CLIENTES.length + 27} clientes · ${vence} com manutenção vencendo</small><h1>Clientes</h1></div>
      ${abas("cli")}
      <label class="busca">${ic("magnifying-glass")}<input placeholder="Buscar cliente ou bairro"></label>
      <a class="faixa-limpeza toque" href="#/limpezas"><span class="tile">${icf("whatsapp-logo")}</span><span class="txt"><b>Avisar os ${vence} da manutenção</b><span>Mensagem pronta, vai pra todos de uma vez</span></span>${ic("caret-right")}</a>
      <div class="filtros"><a class="toque" data-fcli="todos">Todos <em>${CLIENTES.length}</em></a><a class="toque" data-fcli="vence">${ic("drop")}Manutenção vencendo <em>${vence}</em></a></div>
      <div id="cliLista" class="cli-lista"></div>`,
    rodape: botaoNovo(),
    depois: () => redesenha(),
  };
}

function telaCliente(q, i) {
  const c = CLIENTES[+i];
  if (!c) return telaClientes();
  const hist = ORCAMENTOS.filter((o) => o.cliente === c.nome);
  const [servUlt, quando] = c.ultimo.split(" · ");
  const corUlt = servUlt.startsWith("Faróis") ? "volt" : servUlt.startsWith("Cobertura") ? "roxo" : servUlt.includes("intura") ? "gelo" : "azul";
  const icUlt = servUlt.startsWith("Faróis") ? "headlights" : servUlt.startsWith("Cobertura") ? "shield" : servUlt.includes("intura") ? "shield-check" : "sparkle";
  return {
    html: `
      ${cabInterno("Cliente", "", "#/clientes", `<a class="bolha-ic toque" data-aviso="Editar cliente">${ic("pencil-simple")}</a>`)}
      <div class="cli-topo">
        <span class="av-xg" style="background:${corRosto(c.nome)}">${iniciais(c.nome)}</span>
        <h2>${c.nome}</h2><p>${c.bairro} · ${EU.cidade}</p>
        <div class="cli-acoes">
          <a class="toque c-ok" href="#/limpeza/${i}">${icf("whatsapp-logo")}<span>WhatsApp</span></a>
          <a class="toque c-azul" data-aviso="Ligando…">${icf("phone")}<span>Ligar</span></a>
          <a class="toque c-roxo" href="#/falar">${icf("microphone")}<span>Orçar</span></a>
        </div>
      </div>
      <div class="bloco-c">
        <h4>Serviço</h4>
        <div class="cartao-eq solto"><span class="eq-tile">${icf("car-profile")}</span><div class="txt"><b>${c.eq}</b><span>Último serviço: ${c.ultimo}</span></div></div>
      </div>
      <div class="bloco-c">
        <div class="prox-limp ${c.vence ? "vence" : ""}">
          <span class="tile">${ic("drop")}</span>
          <div class="txt"><b>Próxima manutenção: ${c.proxima}</b><span>${c.vence ? "12 meses depois da pintura" : "O app avisa quando chegar a hora"}</span></div>
          ${c.vence ? `<a class="botao-agua toque" href="#/limpeza/${i}">${icf("whatsapp-logo")}Avisar</a>` : ""}
        </div>
      </div>
      <div class="bloco-c">
        <h4>Histórico</h4>
        <div class="lista">
          ${hist.map((o) => `<a class="orc-linha toque c-${o.cor}" href="#/orcamento/${o.n}"><span class="tile">${ic(o.icone)}</span><span class="txt"><b>${o.servico}</b><span>${o.dia} · Nº ${nStr(o.n)}</span></span><span class="dir"><b class="num">${brl(totalDe({ itens: o.itens }))}</b>${selo(o.status, true)}</span></a>`).join("")}
          ${hist.length ? "" : `<div class="orc-linha c-${corUlt}"><span class="tile">${ic(icUlt)}</span><span class="txt"><b>${servUlt}</b><span>${quando}</span></span><span class="dir">${selo("aprovado", true)}</span></div>`}
        </div>
      </div>`,
  };
}

/* ----- manutenções da pintura do mês (o extra) ----- */
function telaLimpezas() {
  const lista = CLIENTES.map((c, i) => ({ ...c, i })).filter((c) => c.vence);
  const exemplo = troca(MSG.revisao, { nome: "<mark>Sérgio</mark>", instalador: EU.nome, empresa: EU.empresa, preco: brl(APP.precoRevisao).replace(",00", "") });
  return {
    html: `
      ${cabInterno("Manutenções do mês", `${lista.length} clientes na hora da manutenção`, "#/")}
      <div class="limp-intro">
        <span class="tile">${ic("arrows-clockwise")}</span>
        <p>12 meses depois da pintura, o app avisa quem você atendeu. <b>Quem responde vira serviço de novo.</b></p>
      </div>
      <div class="lb-msg solta"><small>${icf("whatsapp-logo")} Mensagem pronta · o nome troca sozinho</small>${exemplo}</div>
      <div class="secao-cab" style="margin-top:22px"><div><h3>Vão receber</h3></div><a data-aviso="Todos marcados">${ic("check-square")}Todos</a></div>
      <div class="lista limp-lista">${lista.map((c) => `
        <div class="cli-linha" data-limp>
          <span class="check">${ic("check")}</span>
          <span class="av" style="background:${corRosto(c.nome)}">${iniciais(c.nome)}</span>
          <span class="txt"><b>${c.nome}</b><span>${c.eq}</span></span>
          <span class="st">${c.proxima}</span>
        </div>`).join("")}</div>`,
    rodape: `<div class="rodape-total so-botao"><a class="botao wa toque" id="limpIr">${icf("whatsapp-logo")}Mandar pra ${lista.length} clientes</a></div>`,
    depois: () => {
      $("#limpIr").onclick = (e) => {
        if ($("#limpIr").dataset.feito) return;
        e.preventDefault();
        const linhas = $$("[data-limp]");
        const b = $("#limpIr");
        b.setAttribute("disabled", "");
        linhas.forEach((l, k) => depois(250 + k * 330, () => {
          b.innerHTML = `${ic("spinner-gap", "gira")}Enviando ${k + 1} de ${linhas.length}…`;
          const st = l.querySelector(".st");
          st.innerHTML = `${icf("check-circle")}enviado`; st.classList.add("ok");
          l.classList.add("feito");
          rolaAte(l, 120);
        }));
        depois(250 + linhas.length * 330 + 300, () => {
          b.removeAttribute("disabled");
          b.classList.remove("wa");
          b.dataset.feito = "1";
          b.innerHTML = `${icf("seal-check")}${linhas.length} lembretes enviados`;
          b.setAttribute("href", "#/");
          aviso("Quem responder entra na agenda", "calendar-check");
        });
      };
    },
  };
}


function telaZapLimpeza(q, i) {
  const c = CLIENTES[+i] || CLIENTES[0];
  const msg = troca(MSG.revisao, { nome: primeiroNome(c.nome), instalador: EU.nome, empresa: EU.empresa, preco: brl(APP.precoRevisao).replace(",00", "") });
  return {
    zap: true,
    html: `${zapCab(c.nome, "visto por último hoje às 09:12", `#/cliente/${i}`)}<div class="zap-chat" id="zap"><div class="zap-dia">Hoje</div></div>`,
    rodape: zapBarra(),
    depois: () => {
      depois(400, () => zapAdd(`<div class="zap-msg eu">${msg}<em>11:02 <i class="tique">✓✓</i></em></div>`));
      depois(1600, () => $$(".tique").forEach((t) => t.classList.add("lido")));
      depois(2000, () => { $("#zapSub").textContent = "digitando…"; zapAdd(`<div class="zap-msg ela digitando"><i></i><i></i><i></i></div>`); });
      depois(3400, () => { $(".digitando")?.remove(); $("#zapSub").textContent = "online"; zapAdd(`<div class="zap-msg ela">Opa, verdade! Pode ser sábado de manhã? 😊<em>11:04</em></div>`); });
      depois(4000, () => zapAdd(`<div class="zap-aprovado">${icf("calendar-check")}Manutenção agendada · ${brl(APP.precoRevisao)}</div>`));
    },
  };
}

/* ----- perfil e tabela de preços ----- */
function telaPerfil() {
  const itens = [
    ["currency-circle-dollar", "Tabela de preços", "#/precos", `${CATALOGO.length} itens`],
    ["chat-teardrop-text", "Mensagens prontas", "", "4"],
    ["drop", "Lembrete de manutenção", "", "12 meses"],
    ["shield-check", "Garantia da pintura", "", "1 ano"],
    ["calendar-check", "Validade do orçamento", "", "7 dias"],
    ["image", "Logo no PDF", "", ""],
  ];
  return {
    html: `
      ${cabInterno("Meu perfil", "", "#/")}
      <div class="cli-topo">
        <span class="av-xg" style="background:linear-gradient(140deg,#FFB37A,#E8396A)">${iniciais(EU.nome)}</span>
        <h2>${EU.nome}</h2><p>${EU.empresa} · ${EU.cidade}</p>
      </div>
      <div class="lista menu">${itens.map(([i, t, h, e]) => `<a class="menu-linha toque" ${h ? `href="${h}"` : `data-aviso="${t}"`}><span class="mi">${ic(i)}</span><span class="grow">${t}</span>${e ? `<em>${e}</em>` : ""}${ic("caret-right")}</a>`).join("")}</div>
      <div class="lista menu" style="margin-top:12px"><a class="menu-linha toque" data-aviso="Isso é só uma demonstração"><span class="mi">${ic("sign-out")}</span><span class="grow">Sair</span></a></div>`,
  };
}

function telaPrecos() {
  const grupo = (tipo, tit, cor) => `<div class="grupo c-${cor}"><div class="grupo-cab"><b>${ic(tipo === "mat" ? "package" : "wrench")}${tit}</b></div><div class="lista">${CATALOGO.filter((c) => c.tipo === tipo).map((c) => `
    <a class="linha toque c-${c.cor}" data-aviso="Toca e segura pra mudar o preço"><span class="tile">${ic(c.icone)}</span><span class="txt"><b>${c.nome}</b><span>${c.det}</span></span><span class="valor num">${brl(c.preco)}${c.un ? "<small>/m</small>" : ""}</span></a>`).join("")}</div></div>`;
  return {
    html: `
      ${cabInterno("Tabela de preços", "O app usa esses valores em todo orçamento", "#/perfil")}
      ${grupo("mat", "Material", "cobre")}${grupo("mo", "Mão de obra", "azul")}`,
  };
}

/* ================= rotas ================= */
const ROTAS = [
  [/^\/bem-vindo$/, telaBemVindo],
  [/^\/$/, telaInicio],
  [/^\/falar$/, telaFalar],
  [/^\/ficha$/, telaFicha],
  [/^\/orcamento$/, telaOrcamento],
  [/^\/orcamento\/(\d+)$/, telaOrcamento],
  [/^\/pdf$/, telaPdf],
  [/^\/pdf\/(\d+)$/, telaPdf],
  [/^\/whatsapp$/, telaWhatsapp],
  [/^\/aprovado$/, telaAprovado],
  [/^\/orcamentos$/, telaOrcamentos],
  [/^\/clientes$/, telaClientes],
  [/^\/cliente\/(\d+)$/, telaCliente],
  [/^\/limpezas$/, telaLimpezas],
  [/^\/limpeza\/(\d+)$/, telaZapLimpeza],
  [/^\/perfil$/, telaPerfil],
  [/^\/precos$/, telaPrecos],
];

function abre() {
  const h = location.hash.replace(/^#/, "") || "/";
  const [caminho, qs] = h.split("?");
  let fn = null, arg = null;
  for (const [re, f] of ROTAS) { const m = caminho.match(re); if (m) { fn = f; arg = m[1]; break; } }
  if (!fn) { history.replaceState(null, "", "#/"); return abre(); }
  limpaTempos();
  fechaGaveta();
  $("#aviso").classList.remove("on");
  if (!h.startsWith("/aprovado")) $("#notif").classList.remove("on");
  redesenha = null;
  const q = new URLSearchParams(qs || "");
  const r = fn(q, arg);
  tela.className = "tela";
  void tela.offsetWidth;
  tela.innerHTML = r.html;
  rodape.innerHTML = r.rodape || "";
  if (r.rodape) tela.classList.add("com-rodape");
  if (r.zap) tela.classList.add("zap-tela");
  document.body.classList.toggle("sbar-zap", !!r.zap);
  tela.classList.add("entra-tela");
  tela.scrollTop = 0;
  if (r.depois) r.depois();
  const rolar = q.get("rolar");
  if (rolar) setTimeout(() => { tela.scrollTop = +rolar; }, 60);
}

/* ================= cliques ================= */
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.closest("[disabled]")) { e.preventDefault(); e.stopPropagation(); return; }
  const h = t.closest("[data-href]");
  if (h) { e.preventDefault(); e.stopPropagation(); location.hash = h.dataset.href; return; }
  if (t.closest("[data-fecha]")) fechaGaveta();
  const a = t.closest("[data-aviso]");
  if (a) { e.preventDefault(); aviso(a.dataset.aviso, "info"); return; }
  if (t.closest("[data-novo]")) { e.preventDefault(); gavetaNovo(); return; }
  if (t.closest("[data-imprevisto]")) { e.preventDefault(); gavetaImprevisto(); return; }
  const imp = t.closest("[data-addimp]");
  if (imp) { e.preventDefault(); adicionaImprevisto(imp.dataset.addimp); return; }
  if (t.closest("[data-enviar]")) { e.preventDefault(); enviarWhatsapp(); return; }
  const lb = t.closest("[data-lembrete]");
  if (lb) { S.lembrete = !S.lembrete; lb.classList.toggle("on", S.lembrete); aviso(S.lembrete ? "Lembrete ligado" : "Lembrete desligado", "bell-ringing"); return; }
  const fo = t.closest("[data-filtro]");
  if (fo) { filtroOrc = fo.dataset.filtro; redesenha && redesenha(); return; }
  const fc = t.closest("[data-fcli]");
  if (fc) { filtroCli = fc.dataset.fcli; redesenha && redesenha(); return; }
  
  const sv = t.closest("[data-serv]");
  if (sv) { fichaMexe((f) => { f.servico = sv.dataset.serv; if (f.servico === "fabricacao") f.vitri = false; if (f.servico === "pintura") f.vitri = true; }); return; }
  const po = t.closest("[data-porte]");
  if (po) { fichaMexe((f) => (f.porte = po.dataset.porte)); return; }
  const pl = t.closest("[data-pol]");
  if (pl) { fichaMexe((f) => (f.fabricacao = pl.dataset.pol)); return; }
  const pi = t.closest("[data-pintura]");
  if (pi) { fichaMexe((f) => (f.pintura = pi.dataset.pintura)); return; }
  const tg = t.closest("[data-tog]");
  if (tg) { e.preventDefault(); fichaMexe((f) => (f[tg.dataset.tog] = !f[tg.dataset.tog])); return; }
  if (t.closest("[data-additem]")) { gavetaCatalogo(); return; }
  const ac = t.closest("[data-addcat]");
  if (ac) {
    const id = ac.dataset.addcat;
    const antes = linhasDe(S);
    const ja = S.extras.find((x) => x[0] === id);
    if (ja) ja[1] += 1; else S.extras.push([id, CAT[id].un ? (CAT[id].inclusos || 0) + 1 : 1]);
    fechaGaveta();
    fichaAtualiza(antes);
    aviso(CAT[id].nome + " adicionado");
    return;
  }
  if (t.closest("[data-irorc]")) {
    
    const v = (id, pad) => ($("#" + id)?.value || "").trim() || pad;
    S.cliente.nome = v("fNome", NOVO.cliente);
    S.cliente.tel = v("fTel", NOVO.telefone);
    const end = v("fEnd", NOVO.endereco + " · " + NOVO.bairro).split(" · ");
    S.cliente.endereco = end.slice(0, 2).join(" · ");
    S.cliente.bairro = end[2] || NOVO.bairro;
  }
}, true);


document.addEventListener("focusin", (e) => { if (e.target.matches("input[data-auto]")) digitaSozinho(e.target); });

/* ================= modo demonstração (pro quiz) =================
   ?demo=1            sozinho em loop (~18 s): Início → toca no mic → grava → monta até R$ 3.880,00
                      → gera o PDF → WhatsApp → "Aprovado!" → aprovado → volta pro Início
   ?demo=1&passo=1    só "Fale": toca no mic e a fala vai aparecendo escrita
   ?demo=1&passo=2    só "Confira": os itens entram um por um até o total
   ?demo=1&passo=3    só "Envie": gera o PDF, WhatsApp e a cliente aprovando
   &imprevisto=1      (opcional) mostra o pilar oco antes de enviar (R$ 4.140,00)
   Sem moldura, sem som, ninguém consegue tocar, e cada volta começa do zero. Feito pra 390×844. */
async function rodaDemo() {
  const passo = +params.get("passo") || 0;
  const comImp = params.get("imprevisto") === "1";
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const ate = async (fn, max = 25000) => { const t0 = Date.now(); while (!fn() && Date.now() - t0 < max) await espera(100); };
  let volta = 0;
  const vai = async (h) => { volta++; location.replace(h + (h.includes("?") ? "&" : "?") + "v" + volta); await espera(120); }; 
  const tocaMic = async () => { const m = $(".heroi .mic, #fMic"); m?.classList.add("tocado"); await espera(260); m?.classList.remove("tocado"); };
  const enviar = async () => {
    if (comImp) {
      await vai("#/orcamento"); await espera(800);
      gavetaImprevisto(); await espera(1000);
      adicionaImprevisto(NOVO.imprevisto); await espera(1400);
    }
    await enviarWhatsapp();
    await ate(() => location.hash.startsWith("#/aprovado"), 12000);
  };
  for (;;) {
    resetaHistoria();
    if (!passo) {
      await vai("#/"); await espera(1200);
      await tocaMic();
      await vai("#/falar"); await espera(130);
      falarGravando();
      await ate(() => $("#fIr") && !$("#fIr").hasAttribute("disabled"));
      await espera(700);
      await enviar();
      await espera(2000);
    } else if (passo === 1) {
      await vai("#/falar"); await espera(800);
      await tocaMic();
      falarGravando();
      await ate(() => $("#fPassos"));          
      await ate(() => $$("#fPassos .passo-ent.on").length === MARCAS_FALA.length, 6000);
      await espera(1200);
    } else if (passo === 2) {
      await vai("#/falar?monta=1");
      await ate(() => $("#fIr") && !$("#fIr").hasAttribute("disabled"));
      await espera(1800);
    } else {
      await vai("#/orcamento"); await espera(800);
      await enviar();
      await espera(2000);
    }
  }
}

window.addEventListener("hashchange", abre);
if (DEMO) {
  document.body.classList.add("demo");
  history.replaceState(null, "", "#/?v0");
} else if (!location.hash) history.replaceState(null, "", "#/bem-vindo");
abre();
if (params.get("abertura") === "0" || DEMO) $("#abertura").classList.add("ja", "some");
else setTimeout(() => $("#abertura").classList.add("some"), 1000);
if (DEMO) setTimeout(rodaDemo, 600);
