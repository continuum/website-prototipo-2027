/* Continuum · Efectos de movimiento: scroll suave, y textos que se rellenan.
   Se carga después de home.js. Lenis es opcional: si no está, el scroll es el normal. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$, quieto = C.quieto, alto = C.alto;
  var limitar = function (v) { return Math.min(1, Math.max(0, v)); };

  /* ---------- Scroll suave y anclas ---------- */
  var lenis = null;
  if (!quieto && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11 });
    (function cuadro(t) { lenis.raf(t); requestAnimationFrame(cuadro); })(performance.now());
  }
  C.ir = function (y, duracion, curva) { if (lenis) lenis.scrollTo(y, curva ? { duration: duracion, easing: curva } : { duration: duracion }); else scrollTo({ top: y, behavior: 'smooth' }); };
  C.saltar = function (y) { if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo({ top: y, behavior: 'instant' }); }; /* sin recorrido */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var inicio = a.hasAttribute('data-inicio'), id = a.getAttribute('href').slice(1);
    var destino = inicio ? null : id && document.getElementById(id);
    if (!inicio && !destino) return;
    if (a.classList.contains('saltar')) return;
    e.preventDefault();
    var y = inicio ? 0 : destino.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(destino).scrollMarginTop) || 0);
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo(0, y);
  });

  if (quieto) return;

  /* ---------- Medusa del cierre y de la historia: el video se pide al acercarse, reemplaza a la foto cuando ya se mueve y se pausa fuera de pantalla ---------- */
  var ahorro = navigator.connection && navigator.connection.saveData;
  if (!ahorro) $$('video[data-src]').forEach(function (video) {
    new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) { video.pause(); return; }
      if (!video.src) video.src = video.dataset.src;
      var p = video.play(); if (p) p.catch(function () {}); /* si el navegador no lo deja partir, queda la foto */
    }, { rootMargin: '50% 0px' }).observe(video);
    video.addEventListener('playing', function () { video.parentNode.classList.add('es-animado'); }, { once: true });
  });

  /* Parte un texto en letras sueltas. El lector de pantalla sigue oyendo la frase completa. */
  function partir(el) {
    var letras = [], nodos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var frase = document.createElement('span');
    frase.className = 'solo-lector';
    frase.textContent = el.textContent.replace(/\.(?=\S)/g, '. ').replace(/\s+/g, ' ').trim();
    while (w.nextNode()) nodos.push(w.currentNode);
    nodos.forEach(function (nodo) {
      var f = document.createDocumentFragment();
      nodo.data.split(/([^\S\u00a0]+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; }
        var p = document.createElement('span');
        p.className = 'palabra'; p.setAttribute('aria-hidden', 'true');
        Array.from(t).forEach(function (c) {
          var l = document.createElement('span'); l.className = 'letra'; l.textContent = c; p.appendChild(l); letras.push(l);
        });
        f.appendChild(p);
      });
      nodo.replaceWith(f);
    });
    el.prepend(frase);
    return letras;
  }
  /* Enciende las letras hasta el avance que diga la función (0 a 1), hacia adelante y hacia atrás */
  function rellenar(letras, avance) {
    var antes = 0;
    C.alScroll(function () {
      var hasta = Math.round(limitar(avance()) * letras.length);
      if (hasta === antes) return;
      for (var i = Math.min(antes, hasta); i < Math.max(antes, hasta); i++) letras[i].classList.toggle('es-encendida', i < hasta);
      antes = hasta;
    });
  }

  /* Títulos de sección: se rellenan a medida que suben por la pantalla */
  $$('[data-iluminar]').forEach(function (el) {
    rellenar(partir(el), function () { return (alto() * 0.9 - el.getBoundingClientRect().top) / (alto() * 0.38); });
  });
  if (!$('.hero')) return; /* lo que sigue es la entrada de la Home */

  /* Menú: primero el logo y después las opciones, a su propio ritmo. Si se baja antes, entra de inmediato. */
  var E = C.entrada, seccion = $('.hero'), cabecera = $('.cabecera'), rieles = $('.rieles');
  setTimeout(function () { cabecera.classList.add('es-logo'); }, E.logo * 1000);
  setTimeout(function () { cabecera.classList.add('es-opciones'); }, E.opciones * 1000);

  var invade = $('.banda.is-invade');
  var sola = false; /* true mientras la animación avanza por su cuenta */

  /* Hero: la retícula se dibuja sola (hero.js). Con el scroll entra el texto y se rellena; al terminar, el botón. */
  C.alScroll(function () {
    var s = C.avance(), empezo = s > E.inicio;
    if (empezo && !sola) cabecera.classList.add('es-logo', 'es-opciones');
    seccion.classList.toggle('es-iniciado', empezo);
    seccion.classList.toggle('es-completo', s >= E.final);
    /* Clientes entra con su título: el hero se encoge y se difumina en media pantalla de scroll */
    var sale = limitar((alto() - invade.getBoundingClientRect().top) / (alto() * .5));
    seccion.classList.toggle('es-saliendo', sale > 0);
    seccion.classList.toggle('es-fuera', sale >= 1);
    seccion.style.setProperty('--sale', sale.toFixed(3));
  });

  /* La animación parte sola: avanza el scroll por dentro, mientras el hero está fijo en pantalla.
     Apenas alguien usa la rueda, el dedo, el teclado o un enlace, se detiene ahí y el control queda en el scroll. */
  var META = C.piso, tocado = scrollY > 4 || C.recortada(), lista = false;
  /* Con la entrada completa y el scroll en reposo, se quita su tramo sin que se note: no se puede volver a la retícula vacía */
  var dedo = false, revisa = 0;
  function quitarTramo() {
    var antes = seccion.offsetHeight, y = scrollY;
    C.recortar();
    y = Math.max(0, y - (antes - seccion.offsetHeight));
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
    scrollTo({ top: y, behavior: 'instant' });
  }
  function revisar() {
    clearTimeout(revisa);
    if (C.recortada() || !C.armada()) return;
    revisa = setTimeout(function () {
      if (sola || dedo || (lenis && lenis.isScrolling)) return revisar();
      quitarTramo();
    }, 180);
  }
  addEventListener('scroll', revisar, { passive: true });
  addEventListener('touchstart', function () { dedo = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (t) { addEventListener(t, function (e) { dedo = e.touches.length > 0; revisar(); }, { passive: true }); });

  function soltar() { tocado = true; sola = false; }
  function partirSola() {
    if (tocado || scrollY > 4) return;
    var antes = performance.now(), t = 0, puesto = scrollY;
    sola = true;
    requestAnimationFrame(function cuadro(ms) {
      if (!sola) return;
      if (Math.abs(scrollY - puesto) > 3) { soltar(); return; } /* alguien movió la barra de scroll */
      t = Math.min(1, t + Math.min(.05, Math.max(0, ms - antes) / 1000) / E.recorrido); antes = ms;
      scrollTo({ top: alto() * META * (.5 - Math.cos(Math.PI * t) / 2), behavior: 'instant' });
      puesto = scrollY;
      if (t < 1) requestAnimationFrame(cuadro); else { sola = false; if (!C.recortada()) quitarTramo(); esperar(); }
    });
  }
  ['wheel', 'touchmove'].forEach(function (t) { addEventListener(t, soltar, { passive: true }); });
  addEventListener('keydown', function (e) { if (/^(Arrow|Page|Home|End|Tab|Enter| )/.test(e.key)) soltar(); });
  addEventListener('pointerdown', function (e) { if (e.target === document.documentElement || e.target.closest('a,button')) soltar(); });

  /* Flecha: con la entrada completa (o de vuelta arriba) y sin actividad, invita a seguir bajando */
  var flecha = $('.hero_flecha'), reloj = 0;
  function esperar() {
    clearTimeout(reloj);
    var s = C.avance();
    if (!lista || sola || (s > E.inicio && s < E.final) || s > META + .02) { flecha.classList.remove('es-visible'); return; }
    if (s <= E.inicio && !tocado) return; /* está por partir sola */
    reloj = setTimeout(function () { flecha.classList.add('es-visible'); }, E.espera * 1000);
  }
  function terminar() {
    if (lista) return;
    lista = true; rieles.classList.add('es-visible');
    setTimeout(partirSola, E.pausa * 1000); esperar();
  }
  document.addEventListener('reticula-lista', terminar);
  setTimeout(terminar, E.trazo * 2000); /* por si el fondo no pudiera dibujarse */
  ['scroll', 'pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (t) { addEventListener(t, esperar, { passive: true }); });
  flecha.addEventListener('click', function () {
    var arriba = C.avance() < E.final;
    var y = arriba ? alto() * META : invade.getBoundingClientRect().top + scrollY - cabecera.offsetHeight;
    if (lenis) lenis.scrollTo(y, { duration: arriba ? 3.2 : 1.6 }); else scrollTo({ top: y, behavior: 'smooth' });
  });

  var hero = [], primera = $('.hero_titulo');
  $$('[data-rellenar]').forEach(function (el) { hero = hero.concat(partir(el)); });
  var base = $('.palabra', primera).children.length / hero.length;
  rellenar(hero, function () { return base + (1 - base) * limitar((C.avance() - E.texto[0]) / (E.texto[1] - E.texto[0])); });
})();
