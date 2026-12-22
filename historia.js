/* História ilustrativa: Eduardo, ES Serralheria e Dona Márcia. */

(function () {
  const V = "?v=5652";
  // a 1ª cena carrega primeiro; as outras vêm com prioridade baixa (celular no 4G)
  const cena = (n) => `<div class="ht__cena ht__c${n}"><img src="img/historia/c${n}.webp${V}" alt="" decoding="async" fetchpriority="${n === 1 ? "high" : "low"}"></div>`;
  const ONDA = (lado) => `<span class="ht__onda ht__onda--${lado}">${Array.from({ length: 5 }, (_, i) => `<i style="--d:${i * 0.1}s;--h:${[45, 80, 100, 70, 40][i]}%"></i>`).join("")}</span>`;

  const HTML = `
    <div class="ht">
      ${[1, 2, 3, 4, 5].map(cena).join("")}

      <div class="ht__balao">Quanto fica um portão basculante fechado na garagem, já pintado e com o motor instalado?</div>

      <div class="ht__mic">${ONDA("e")}<b><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></b>${ONDA("d")}</div>
      <p class="ht__grav"><i></i>Gravando áudio <b>0:07</b></p>
      <div class="ht__orc">
        <p class="ht__orc-top"><img src="img/icone.svg?v=2" alt="">Orçamento</p>
        <div class="ht__orc-body"><span>Garagem: Portão Basculante 3×2,2 m + Motor</span><small>TOTAL</small><b>R$ 3.880,00</b></div>
      </div>

      <div class="ht__noti">
        <img src="img/icone.svg?v=2" alt="">
        <span><small>SERRALHERIA NO PREÇO CERTO · agora</small><b>Orçamento chegou 📄</b><em>Garagem: Portão Basculante 3×2,2 m + Motor · R$ 3.880,00</em></span>
      </div>
      <div class="ht__zap">Deu pra ver certinho o material e o motor! Fechado, quanto é de entrada?<em>✓✓</em></div>

      <div class="ht__status"><i class="ht__spin"></i><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg></div>
      <div class="ht__selo"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg>Orçamento aprovado em 1 minuto</div>
    </div>`;

  // [ms, classes que entram, classes que saem]
  const ROTEIRO = [
    [0, "f1", ""],
    [500, "balao", ""],
    [3000, "f2", "f1 balao"],
    [3400, "mic", ""],
    [4700, "orc", ""],
    [6700, "f3", "f2 mic orc"],
    [7000, "noti", ""],
    [8700, "zap", ""],
    [10400, "f4", "f3 noti zap"],
    [10700, "load", ""],
    [12100, "check", "load"],
    [12700, "f5", "f4 check"],
    [13100, "selo", ""],
    [15700, "fim", ""],
  ];
  const CICLO = 16200;

  window.mountHistoria = function (host) {
    if (!host) return () => {};
    host.innerHTML = HTML;
    const ht = host.querySelector(".ht");
    const set = (add, rem) => {
      rem.split(" ").filter(Boolean).forEach((c) => ht.classList.remove(c));
      add.split(" ").filter(Boolean).forEach((c) => ht.classList.add(c));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { set("f2 orc", ""); return () => {}; }
    const timers = [];
    let rodando = false;
    const ciclo = () => {
      ht.className = "ht";
      ROTEIRO.forEach(([ms, add, rem]) => timers.push(setTimeout(() => set(add, rem), ms)));
      timers.push(setTimeout(ciclo, CICLO));
    };
    const parar = () => { timers.forEach(clearTimeout); timers.length = 0; rodando = false; };
    // só roda quando aparece na tela (e para quando sai)
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !rodando) { rodando = true; ciclo(); }
      else if (!e.isIntersecting && rodando) parar();
    }, { threshold: 0.2 }) : null;
    if (io) io.observe(ht); else { rodando = true; ciclo(); }
    return () => { parar(); if (io) io.disconnect(); };
  };
})();
