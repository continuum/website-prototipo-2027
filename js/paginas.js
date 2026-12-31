/* Continuum · Páginas de contenido: filtros, buscador del glosario y formularios. Se carga después de home.js */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$;

  /* ---------- Filtro: muestra lo que tiene el mismo tema que el botón ---------- */
  var botones = $$('.filtro_boton'), lista = $('[data-lista]');
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      var tema = b.getAttribute('data-filtro');
      botones.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('[data-tema]', lista).forEach(function (e) { e.hidden = !!tema && e.getAttribute('data-tema') !== tema; });
      lista.classList.toggle('es-filtrada', !!tema);
      dispatchEvent(new Event('resize')); /* la página cambió de alto */
    });
  });

  /* ---------- Glosario: busca en el término y en su definición, sin mirar tildes ---------- */
  var glosario = $('[data-glosario]');
  if (glosario) {
    var simple = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    var terminos = $$('.termino', glosario).map(function (e) { return { e: e, texto: simple(e.textContent) }; });
    $('.glosario_busca', glosario).addEventListener('input', function () {
      var q = simple(this.value.trim()), hay = 0;
      terminos.forEach(function (t) { t.e.hidden = !!q && t.texto.indexOf(q) < 0; if (!t.e.hidden) hay++; });
      $$('.glosario_grupo', glosario).forEach(function (g) { g.hidden = !$('.termino:not([hidden])', g); });
      $('.glosario_vacio', glosario).hidden = hay > 0;
    });
  }

  /* ---------- Estudios: hay que elegir al menos una edición ---------- */
  $$('[data-ediciones]').forEach(function (f) {
    var opciones = $$('[name="ediciones"]', f);
    var revisar = function () {
      var hay = opciones.some(function (o) { return o.checked; });
      opciones[0].setCustomValidity(hay ? '' : 'Elige al menos una edición.');
    };
    opciones.forEach(function (o) { o.addEventListener('change', revisar); });
    revisar();
  });

  /* ---------- Formularios ----------
     PROVISORIO: todavía no envían nada. Borrar este bloque al conectar cada formulario */
  $$('[data-sin-envio]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      $('.formulario_aviso', f).innerHTML = 'Este formulario todavía no está conectado. Mientras tanto, escríbenos a <a href="mailto:hola@continuumhq.com">hola@continuumhq.com</a>.';
    });
  });
})();
