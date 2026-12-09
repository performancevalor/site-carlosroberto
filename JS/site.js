/* Carlos Jr Thevez: topo que some ao descer, menu lateral, entrada suave das seções,
   vídeos que tocam só quando aparecem e botão fixo do celular. */
(function () {
  "use strict";
  var reduzir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- topo: transparente na capa, sólido depois; some ao descer e volta só ao subir de verdade ---- */
  var topo = document.getElementById("topo");
  var lastY = window.scrollY, dir = 0, ancora = lastY, aberto = false;
  function aoRolar() {
    var y = Math.max(0, window.scrollY);
    topo.classList.toggle("solido", y > 40);
    if (y <= 10) { topo.classList.remove("some"); dir = 0; ancora = y; lastY = y; return; }
    var d = y - lastY;
    if (d === 0) return;
    var nova = d > 0 ? 1 : -1;
    if (nova !== dir) { dir = nova; ancora = lastY; }   // mede desde a última virada de sentido
    if (!aberto) {
      if (dir === 1 && y > 140 && y - ancora > 8) topo.classList.add("some");
      if (dir === -1 && ancora - y > 50) topo.classList.remove("some");
    }
    lastY = y;
  }

  /* ---- menu lateral ---- */
  var gaveta = document.getElementById("gaveta");
  var btn = document.getElementById("abrir-menu");
  function menu(abrir) {
    aberto = abrir;
    gaveta.classList.toggle("aberta", abrir);
    gaveta.setAttribute("aria-hidden", abrir ? "false" : "true");
    btn.setAttribute("aria-expanded", abrir ? "true" : "false");
    document.body.classList.toggle("menu-aberto", abrir);
    if (abrir) topo.classList.remove("some");
  }
  btn.addEventListener("click", function () { menu(true); });
  gaveta.addEventListener("click", function (e) { if (e.target.closest("[data-fechar]")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && aberto) menu(false); });

  /* ---- botão fixo (celular): depois da capa, some perto do fechamento ---- */
  var fixo = document.getElementById("fixo");
  var hero = document.querySelector(".hero");
  var fecho = document.querySelector(".fecho");
  function aoRolarFixo() {
    var passou = hero && hero.getBoundingClientRect().bottom < 0;
    var noFecho = fecho && fecho.getBoundingClientRect().top < window.innerHeight * 0.55;
    fixo.classList.toggle("ativo", !!passou && !noFecho);
  }

  var agendado = false;
  function tick() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () { agendado = false; aoRolar(); aoRolarFixo(); });
  }
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick);
  aoRolar(); aoRolarFixo();

  /* ---- entrada suave das seções ---- */
  var itens = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduzir) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    itens.forEach(function (n) { io.observe(n); });
  } else {
    itens.forEach(function (n) { n.classList.add("in"); });
  }

  /* ---- vídeos: tocam só quando estão na tela; com movimento reduzido ficam parados no pôster ---- */
  var videos = document.querySelectorAll("video");
  if (reduzir) {
    videos.forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
  } else if ("IntersectionObserver" in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { vo.observe(v); });
  }

  /* ---- setas do carrossel de vídeos (computador) ---- */
  var trilho = document.getElementById("trilho-video");
  document.querySelectorAll("[data-seta]").forEach(function (b) {
    b.addEventListener("click", function () {
      var passo = (trilho.firstElementChild ? trilho.firstElementChild.offsetWidth + 14 : 300) * 2;
      trilho.scrollBy({ left: passo * Number(b.getAttribute("data-seta")), behavior: "smooth" });
    });
  });
})();
