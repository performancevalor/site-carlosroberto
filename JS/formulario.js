/* Formulário dinâmico do Carlos Jr Thevez: cada resposta decide as próximas perguntas e,
   no fim, monta a mensagem do WhatsApp. Sem servidor: as respostas ficam só no aparelho. */
(function () {
  "use strict";

  var WHATS = "5511966881000"; // (11) 96688-1000, WhatsApp de vendas do Carlos
  var CHAVE = "cjt-formulario-v1";
  var TIPOS_URL = { casa: "Casa", sobrado: "Sobrado", apartamento: "Apartamento", terreno: "Terreno", litoral: "Imóvel no litoral" };
  var MORAR = ["Casa", "Sobrado", "Apartamento"];
  var NAO_SEI = "Ainda não sei, quero sugestões";

  /* ---------- A árvore de perguntas (troque ou acrescente opções aqui) ---------- */
  var PASSOS = [
    { id: "tipo", tipo: "unica", pergunta: "O que você está procurando?",
      opcoes: ["Casa", "Sobrado", "Apartamento", "Terreno", "Imóvel no litoral", "Ainda não sei, quero ajuda"] },

    { id: "detalhe", tipo: "unica", quando: function (r) { return MORAR.indexOf(r.tipo) > -1; },
      pergunta: "Quantos dormitórios?", colunas: 2,
      opcoes: ["1 dormitório", "2 dormitórios", "3 dormitórios", "4 ou mais dormitórios", "Tanto faz"] },
    { id: "detalhe", tipo: "unica", quando: function (r) { return r.tipo === "Terreno"; },
      pergunta: "O que você pretende fazer com o terreno?",
      opcoes: ["Construir minha casa", "Investir", "Ainda não sei"] },
    { id: "detalhe", tipo: "unica", quando: function (r) { return r.tipo === "Imóvel no litoral"; },
      pergunta: "Qual será o uso do imóvel?",
      opcoes: ["Lazer da família", "Renda com aluguel", "Morar no litoral", "Ainda não sei"] },

    { id: "pagamento", tipo: "unica", pergunta: "Como você pretende pagar?",
      opcoes: ["À vista", "Financiado", "Ainda não sei, quero orientação"] },
    { id: "entrada", tipo: "unica", quando: function (r) { return r.pagamento === "Financiado"; },
      pergunta: "Você já tem uma entrada separada?", colunas: 2, opcoes: ["Sim", "Ainda não"] },
    { id: "entrada_valor", tipo: "texto", quando: function (r) { return r.pagamento === "Financiado" && r.entrada === "Sim"; },
      pergunta: "Qual valor aproximado de entrada?", apoio: "Pode ser uma estimativa.",
      placeholder: "Ex.: R$ 40 mil", pular: "Prefiro conversar sobre isso no WhatsApp" },
    { id: "fgts", tipo: "unica", quando: function (r) { return r.pagamento === "Financiado"; },
      pergunta: "Você pretende usar o FGTS?", opcoes: ["Sim", "Não", "Não sei"] },

    { id: "permuta", tipo: "unica", pergunta: "Você tem algo para dar na troca (permuta)?",
      apoio: "Pode ser imóvel, terreno, carro ou outro bem.", opcoes: ["Sim", "Não", "Talvez, quero avaliar"] },
    { id: "permuta_itens", tipo: "chips", quando: function (r) { return r.permuta === "Sim" || r.permuta === "Talvez, quero avaliar"; },
      pergunta: "O que você teria para a troca?", apoio: "Toque em quantos quiser.",
      sugestoes: function () { return ["Imóvel", "Terreno", "Carro", "Moto", "Outro bem"]; },
      placeholder: "Conte mais, se quiser", rotuloCampo: "Quer detalhar? (opcional)" },

    { id: "valor", tipo: "unica", pergunta: "Qual faixa de valor você tem em mente?",
      opcoes: ["Até R$ 300 mil", "De R$ 300 mil a R$ 500 mil", "De R$ 500 mil a R$ 1 milhão", "Acima de R$ 1 milhão", "Prefiro conversar sobre isso"] },

    { id: "regiao", tipo: "chips", pergunta: "Quais regiões você está procurando?", exclusivo: NAO_SEI,
      apoio: function (r) { return r.tipo === "Imóvel no litoral" ? "Digite a cidade ou praia que você prefere." : "Toque nas sugestões ou digite o que preferir."; },
      sugestoes: function (r) { return r.tipo === "Imóvel no litoral" ? [] : ["Tatuapé", "Anália Franco", "Carrão", "Vila Formosa", "Itaquera"]; },
      placeholder: "Ex.: Penha, Mooca, Itanhaém", rotuloCampo: "Outra região? Digite aqui" },

    { id: "prazo", tipo: "unica", pergunta: "Para quando você quer comprar?",
      opcoes: ["O quanto antes, ainda esta semana", "Ainda este mês", "Em até 3 meses", "Entre 3 e 6 meses", "Daqui a mais de 6 meses", "Estou só pesquisando"] },

    { id: "nome", tipo: "texto", obrigatorio: true, autocompletar: "name",
      pergunta: "Para finalizar, qual é o seu nome?", apoio: "É assim que o Carlos vai te chamar na conversa.",
      placeholder: "Seu nome" }
  ];

  /* ---------- estado ---------- */
  var estado = { r: {}, i: 0 };
  var tela = document.getElementById("tela");
  var barra = document.getElementById("barra");
  var contagem = document.getElementById("contagem");
  var voltarBtn = document.getElementById("voltar");

  function carregar() {
    try {
      var s = JSON.parse(localStorage.getItem(CHAVE) || "null");
      if (s && s.r && typeof s.i === "number") estado = s;
    } catch (e) {}
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {} }
  function limpar() { try { localStorage.removeItem(CHAVE); } catch (e) {} }

  function visiveis() {
    return PASSOS.filter(function (p) { return !p.quando || p.quando(estado.r); });
  }
  function passoDe(id) {
    return visiveis().filter(function (p) { return p.id === id; })[0];
  }
  function valido(p, v) {
    if (p.tipo === "unica") return p.opcoes.indexOf(v) > -1;
    return typeof v === "string";
  }
  // valor de uma resposta só vale se o passo dela está visível e o valor ainda é uma opção atual
  function pega(id) {
    var p = passoDe(id);
    var v = estado.r[id];
    return p && valido(p, v) ? v : null;
  }

  /* ---------- helpers de tela ---------- */
  function el(tag, attrs, filhos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "texto") n.textContent = attrs[k];
      else if (k === "onclick") n.addEventListener("click", attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }
  function pergunta(texto, apoio) {
    var h = el("h1", { "class": "pergunta", tabindex: "-1", texto: texto });
    return [h, apoio ? el("p", { "class": "apoio", texto: apoio }) : null];
  }
  function mostrar(nos, foco) {
    tela.textContent = "";
    nos.forEach(function (n) { if (n) tela.appendChild(n); });
    tela.classList.remove("passo"); void tela.offsetWidth; tela.classList.add("passo");
    if (foco) foco.focus({ preventScroll: false });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function avancar() { estado.i += 1; salvar(); desenhar(); }
  function recuar() { if (estado.i > 0) { estado.i -= 1; salvar(); desenhar(); } }

  /* ---------- tipos de passo ---------- */
  var FOTOS = { "Casa": "MIDIA/tipo-casa.jpg", "Sobrado": "MIDIA/tipo-sobrado.jpg", "Apartamento": "MIDIA/tipo-apartamento.jpg",
    "Terreno": "MIDIA/tipo-terreno.jpg", "Imóvel no litoral": "MIDIA/tipo-litoral.jpg" };

  function telaUnica(p) {
    var cab = pergunta(p.pergunta, p.apoio);
    var comFoto = p.id === "tipo";
    var lista = el("div", { "class": "opcoes" + (comFoto ? " fotos" : p.colunas === 2 ? " duas" : "") });
    p.opcoes.forEach(function (o) {
      var foto = comFoto && FOTOS[o];
      var b = el("button", {
        type: "button", "class": "opcao" + (foto ? " foto" : "") + (comFoto && !foto ? " largo" : ""),
        "aria-pressed": estado.r[p.id] === o ? "true" : "false",
        onclick: function () {
          if (p.id === "tipo" && estado.r.tipo !== o) delete estado.r.detalhe;
          estado.r[p.id] = o;
          Array.prototype.forEach.call(lista.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
          setTimeout(avancar, 220);
        }
      }, foto ? [el("img", { src: foto, alt: "", loading: "lazy" }), el("span", { texto: o === "Imóvel no litoral" ? "Litoral" : o })] : []);
      if (!foto) b.textContent = o;
      lista.appendChild(b);
    });
    mostrar(cab.concat([lista]), cab[0]);
  }

  function telaTexto(p) {
    var cab = pergunta(p.pergunta, p.apoio);
    var campo = el("input", { type: "text", "class": "campo", placeholder: p.placeholder || "", maxlength: "120",
      autocomplete: p.autocompletar || "off", "aria-label": p.pergunta });
    campo.value = typeof estado.r[p.id] === "string" ? estado.r[p.id] : "";
    var ok = el("button", { type: "button", "class": "botao", texto: "Continuar" });
    function confere() { ok.disabled = !campo.value.trim(); }
    function seguir() {
      if (!campo.value.trim()) return;
      estado.r[p.id] = campo.value.trim();
      avancar();
    }
    campo.addEventListener("input", confere);
    campo.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); seguir(); } });
    ok.addEventListener("click", seguir);
    confere();
    var acoes = el("div", { "class": "acoes-form" }, [ok]);
    var nos = cab.concat([campo, acoes]);
    if (p.pular) {
      nos.push(el("button", { type: "button", "class": "link pular", texto: p.pular, onclick: function () { estado.r[p.id] = ""; avancar(); } }));
    }
    mostrar(nos, campo);
  }

  function telaChips(p) {
    var sugestoes = p.sugestoes(estado.r);
    var kc = p.id + "_chips", kt = p.id + "_texto";
    var sel = Array.isArray(estado.r[kc]) ? estado.r[kc].slice() : [];
    var texto = typeof estado.r[kt] === "string" ? estado.r[kt] : "";
    var apoio = typeof p.apoio === "function" ? p.apoio(estado.r) : p.apoio;
    var cab = pergunta(p.pergunta, apoio);
    var chips = el("div", { "class": "opcoes multi" });
    var ok = el("button", { type: "button", "class": "botao", texto: "Continuar" });
    var campo = el("input", { type: "text", "class": "campo", maxlength: "160", "aria-label": p.pergunta, placeholder: p.placeholder || "" });
    campo.value = texto;
    var todos = sugestoes.concat(p.exclusivo ? [p.exclusivo] : []);

    function confere() { ok.disabled = !(sel.length || campo.value.trim()); }
    function desenharChips() {
      chips.textContent = "";
      todos.forEach(function (c) {
        chips.appendChild(el("button", { type: "button", "class": "opcao multi", texto: c,
          "aria-pressed": sel.indexOf(c) > -1 ? "true" : "false",
          onclick: function () {
            var i = sel.indexOf(c);
            if (i > -1) sel.splice(i, 1);
            else if (c === p.exclusivo) sel = [c];
            else sel = sel.filter(function (x) { return x !== p.exclusivo; }).concat([c]);
            desenharChips(); confere();
          } }));
      });
    }
    function seguir() {
      if (ok.disabled) return;
      estado.r[kc] = sel;
      estado.r[kt] = campo.value.trim();
      avancar();
    }
    campo.addEventListener("input", confere);
    campo.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); seguir(); } });
    ok.addEventListener("click", seguir);
    desenharChips(); confere();
    var rotulo = el("p", { "class": "rotulo-campo", texto: p.rotuloCampo || "Outra opção? Digite aqui" });
    var nos = cab.concat(todos.length ? [chips] : []).concat([rotulo, campo, el("div", { "class": "acoes-form" }, [ok])]);
    mostrar(nos, cab[0]);
  }

  /* ---------- resumo e mensagem ---------- */
  function chipsTexto(id) {
    if (!passoDe(id)) return "";
    var partes = (estado.r[id + "_chips"] || []).slice();
    if (estado.r[id + "_texto"]) partes.push(estado.r[id + "_texto"]);
    return partes.join(", ");
  }
  function linhas() {
    var L = [];
    var proc = pega("tipo") || "";
    var d = pega("detalhe");
    if (d) proc += " · " + d;
    L.push(["Procuro", proc]);

    var pag = pega("pagamento");
    if (pag) {
      var partes = [pag];
      var ent = pega("entrada");
      if (ent === "Sim") {
        var v = pega("entrada_valor");
        partes.push("já tem entrada separada" + (v ? " (" + v + ")" : ""));
      } else if (ent === "Ainda não") partes.push("ainda sem entrada separada");
      var f = pega("fgts");
      if (f === "Sim") partes.push("vai usar FGTS");
      else if (f === "Não") partes.push("não vai usar FGTS");
      else if (f === "Não sei") partes.push("FGTS: ainda não sabe");
      L.push(["Pagamento", partes.join(" · ")]);
    }

    var pe = pega("permuta");
    if (pe === "Não") L.push(["Permuta", "Sem permuta"]);
    else if (pe) {
      var it = chipsTexto("permuta_itens");
      L.push(["Permuta", (pe === "Sim" ? "Tem algo para a troca" : "Quer avaliar uma troca") + (it ? ": " + it : "")]);
    }
    var val = pega("valor");
    if (val) L.push(["Faixa de valor", val]);
    var reg = chipsTexto("regiao");
    if (reg) L.push(["Regiões", reg]);
    var pz = pega("prazo");
    if (pz) L.push(["Prazo", pz]);
    return L;
  }
  var EMOJI = { "Procuro": "\uD83C\uDFE0", "Pagamento": "\uD83D\uDCB3", "Permuta": "\uD83D\uDD04",
    "Faixa de valor": "\uD83D\uDCB0", "Regiões": "\uD83D\uDCCD", "Prazo": "\u23F0", "Nome": "\uD83D\uDC64" };
  function mensagem(nome) {
    var linha = "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
    var t = "Olá, Carlos! \uD83D\uDC4B\n" +
      "Meu nome é *" + nome + "* e vim pelo seu site. Gostaria de ajuda para encontrar o meu imóvel.\n\n" +
      linha + "\n\uD83D\uDCCB *MINHA FICHA*\n" + linha + "\n\n";
    linhas().forEach(function (l) {
      t += (EMOJI[l[0]] || "\u25AA\uFE0F") + " *" + l[0] + "*\n" + l[1] + "\n\n";
    });
    return t + linha + "\n\u2705 Aguardo o seu retorno. Obrigado!";
  }

  function telaResumo() {
    var nome = pega("nome") || "";
    var cab = pergunta("Confira e envie para o Carlos", "Ele recebe tudo organizado no WhatsApp e responde assim que puder.");
    var ul = el("ul", { "class": "resumo" });
    linhas().concat([["Nome", nome]]).forEach(function (l) {
      ul.appendChild(el("li", {}, [el("b", { texto: l[0] }), el("span", { texto: l[1] })]));
    });
    var enviar = el("a", { "class": "botao", target: "_blank", rel: "noopener",
      href: "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(mensagem(nome)), texto: "Enviar no WhatsApp" });
    var refazer = el("button", { type: "button", "class": "link", texto: "Recomeçar do início",
      onclick: function () { estado = { r: {}, i: 0 }; limpar(); desenhar(); } });
    mostrar(cab.concat([ul, el("div", { "class": "acoes-form" }, [enviar]),
      el("p", { "class": "nota", texto: "Se quiser, mande fotos ou documentos depois, direto na conversa." }), refazer]), cab[0]);
  }

  /* ---------- laço principal ---------- */
  function desenhar() {
    var v = visiveis();
    if (estado.i < 0) estado.i = 0;
    if (estado.i >= v.length) {
      barra.style.width = "100%";
      contagem.textContent = "Resumo";
      voltarBtn.hidden = false;
      return telaResumo();
    }
    var p = v[estado.i];
    barra.style.width = Math.round((estado.i / v.length) * 100) + "%";
    contagem.textContent = "Pergunta " + (estado.i + 1) + " de " + v.length;
    voltarBtn.hidden = estado.i === 0;
    if (p.tipo === "unica") telaUnica(p);
    else if (p.tipo === "texto") telaTexto(p);
    else telaChips(p);
  }

  voltarBtn.addEventListener("click", recuar);

  // vídeo do painel lateral: só no computador (no celular fica a imagem)
  var vl = document.querySelector(".lateral-video");
  if (vl && window.matchMedia("(min-width: 900px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    vl.src = vl.getAttribute("data-src");
    var pp = vl.play(); if (pp && pp.catch) pp.catch(function () {});
  }

  /* ---------- início: ?tipo=casa já preenche o tipo e pula a primeira pergunta ---------- */
  carregar();
  var param = new URLSearchParams(location.search).get("tipo");
  if (param && TIPOS_URL[param]) {
    estado.r.tipo = TIPOS_URL[param];
    delete estado.r.detalhe;
    estado.i = 1;
    salvar();
  }
  desenhar();
})();
