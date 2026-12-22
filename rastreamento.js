(() => {
  "use strict";
  // O pixel da UTMify já cuida de PageView, ViewContent e InitiateCheckout.
  // Interações do quiz vão para o dataLayer e, quando disponível, o pixel Meta.
  const pending = [];
  let timer;
  let attempts = 0;
  function flush() {
    if (typeof window.fbq !== "function") {
      if (!timer && attempts++ < 60) timer = setTimeout(() => { timer = null; flush(); }, 500);
      return;
    }
    while (pending.length) {
      const [event, fields] = pending.shift();
      try { window.fbq("trackCustom", event, fields); } catch {}
    }
  }
  window.quizEvent = (event, fields = {}) => {
    try {
      (window.dataLayer ||= []).push({event, ...fields});
      if (pending.length < 100) pending.push([event, fields]);
      flush();
    } catch {} // Uma falha de analytics não pode interromper o quiz.
  };

  // Mantém a atribuição mesmo se o CDN atrasar. Não copia respostas ou dados pessoais.
  window.quizCheckout = (href) => {
    if (!href) return "#oferta";
    const target = new URL(href, location.href);
    for (const [key, value] of new URLSearchParams(location.search)) {
      if (/^(utm_(source|medium|campaign|term|content|id)|src|sck|fbclid|gclid|ttclid|msclkid|wbraid|gbraid)$/i.test(key)
          && value && !target.searchParams.has(key)) target.searchParams.set(key, value);
    }
    return target.href;
  };
  document.addEventListener("click", e => {
    const item = e.target.closest(".faq__item summary");
    if (item) quizEvent("QuizFAQ", {
      item: [...document.querySelectorAll(".faq__item summary")].indexOf(item) + 1,
      action: item.parentElement.open ? "close" : "open"
    });
    if (e.target.closest("#checkout a")) quizEvent("QuizCheckoutClick");
    if (e.target.closest("#checkout button")) quizEvent("QuizCheckoutBack");
  });
})();
