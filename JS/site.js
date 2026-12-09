/* Botão fixo do celular: aparece depois da capa e some perto do fechamento. */
(function () {
  var fixo = document.getElementById("fixo");
  if (!fixo) return;
  var capa = document.querySelector(".capa");
  var fecho = document.querySelector(".fecho");
  function atualizar() {
    var passouCapa = capa && capa.getBoundingClientRect().bottom < 0;
    var noFecho = fecho && fecho.getBoundingClientRect().top < window.innerHeight * 0.6;
    fixo.classList.toggle("ativo", !!passouCapa && !noFecho);
  }
  window.addEventListener("scroll", atualizar, { passive: true });
  window.addEventListener("resize", atualizar);
  atualizar();
})();
