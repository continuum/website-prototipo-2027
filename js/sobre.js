/* Continuum · Sobre Continuum: la historia por momentos.
   Se carga después de servicio.js, que dibuja la portada y los cuadros del equipo. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$;

  /* ---------- Historia: un slider que pasa de lado, con flechas, índice, arrastre o teclado; no toma el scroll ---------- */
  (function () {
    var seccion = $('.historia'); if (!seccion) return;
    var lista = $('.momentos', seccion), momentos = $$('.momento', seccion), pasos = $$('.historia_paso', seccion), flechas = $$('[data-momento]', seccion), linea = $('.historia_linea', seccion);
    var n = momentos.length - 1, va = 0, libre = 0, toque = null;
    function ver(i) {
      va = Math.min(n, Math.max(0, i));
      momentos.forEach(function (m, k) {
        m.style.setProperty('--d', Math.max(-1, Math.min(1, k - va)));
        m.classList.toggle('es-activo', k === va); m.inert = k !== va;
      });
      pasos.forEach(function (b, k) { b.classList.toggle('es-activo', k === va); if (k === va) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      flechas.forEach(function (b) { b.disabled = +b.dataset.momento < 0 ? va === 0 : va === n; });
      linea.style.scale = (va + 1) / (n + 1) + ' 1';
    }
    ver(0); seccion.classList.add('es-slider');
    function pasar(i) { seccion.classList.add('es-listo'); void seccion.offsetWidth; ver(i); }
    /* las fotos se piden cuando la sección está por llegar */
    new IntersectionObserver(function (e, vigia) {
      if (!e[e.length - 1].isIntersecting) return;
      vigia.disconnect(); $$('.momento_foto', seccion).forEach(function (f) { f.loading = 'eager'; });
    }, { rootMargin: '100% 0px' }).observe(seccion);
    flechas.forEach(function (b) { b.addEventListener('click', function () { pasar(va + +b.dataset.momento); }); });
    pasos.forEach(function (b, i) {
      b.addEventListener('click', function () {
        pasar(i);
        /* si el slider no cabe a la vista, la página baja hasta dejar los hitos bajo el menú */
        if (seccion.getBoundingClientRect().bottom <= innerHeight + 2) return;
        var y = scrollY + seccion.getBoundingClientRect().top - $('.cabecera').offsetHeight + 1;
        if (y <= scrollY + 2) return;
        if (C.quieto) C.saltar(y); else C.ir(y, .9);
      });
    });
    seccion.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') pasar(va + 1); else if (e.key === 'ArrowLeft') pasar(va - 1);
    });
    /* arrastrar con el mouse o el dedo */
    lista.addEventListener('dragstart', function (e) { e.preventDefault(); });
    lista.addEventListener('pointerdown', function (e) { toque = { x: e.clientX, y: e.clientY }; });
    addEventListener('pointerup', function (e) {
      if (!toque) return;
      var dx = e.clientX - toque.x, dy = e.clientY - toque.y; toque = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) pasar(va + (dx < 0 ? 1 : -1));
    });
    addEventListener('pointercancel', function () { toque = null; });
    /* dos dedos hacia el lado en el trackpad: un gesto, un momento */
    lista.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      var ms = performance.now(), quieta = ms > libre; libre = Math.max(libre, ms + 180);
      if (quieta && Math.abs(e.deltaX) > 4) { libre = ms + 900; pasar(va + (e.deltaX > 0 ? 1 : -1)); }
    }, { passive: false });
  })();

  /* ---------- Video corporativo: el link abre el YouTube en un modal. Sin JS lleva a YouTube ---------- */
  (function () {
    var link = $('[data-video]'), modal = $('.video'); if (!link || !modal || !modal.showModal) return;
    var marco = $('.video_marco', modal);
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.title = 'Video corporativo de Continuum'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?autoplay=1&rel=0&playsinline=1';
      marco.replaceChildren(f); modal.showModal();
    });
    $('.video_cerrar', modal).addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); }); /* clic fuera del video */
    modal.addEventListener('close', function () { marco.replaceChildren(); });
  })();

  /* ---------- Globo: la foto se proyecta sobre una esfera y gira unos grados, de ida y vuelta ----------
     Sin WebGL o con movimiento reducido queda la foto quieta, que está debajo */
  (function () {
    var lienzo = $('[data-globo]'); if (!lienzo || C.quieto) return;
    var foto = lienzo.previousElementSibling, momento = lienzo.closest('.momento');
    var GIRO = .2, VUELTA = 16;                                     /* cuánto gira a cada lado, en radianes, y segundos de ida y vuelta */
    var CENTRO = [.6038, .5], RADIO = .2805;                        /* dónde está la esfera en la foto, en partes de su ancho y su alto; el radio, del ancho */
    var g = null, uGiro, pedido = 0, visible = false;
    function armar() {
      if (g) return true;
      g = lienzo.getContext('webgl', { premultipliedAlpha: false }); if (!g) return false;
      lienzo.width = Math.min(1800, foto.naturalWidth); lienzo.height = Math.round(lienzo.width * foto.naturalHeight / foto.naturalWidth);
      var prog = g.createProgram();
      [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x+1.,1.-p.y)/2.;gl_Position=vec4(p,0.,1.);}'],
       [g.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform sampler2D foto;uniform vec2 c;uniform float r,razon,giro;' +
        'void main(){vec2 d=vec2(u.x-c.x,(u.y-c.y)/razon)/r;float q=dot(d,d);vec4 base=texture2D(foto,u);' +
        'if(q>=1.){gl_FragColor=base;return;}float z=sqrt(1.-q),x=d.x*cos(giro)-z*sin(giro),n=d.x*sin(giro)+z*cos(giro);' +
        'if(n<.0)x=sign(x)*sqrt(1.-d.y*d.y);vec2 v=vec2(c.x+x*r,u.y);' +
        'gl_FragColor=mix(base,texture2D(foto,v),smoothstep(1.,.86,q));}']].forEach(function (s) {
        var o = g.createShader(s[0]); g.shaderSource(o, s[1]); g.compileShader(o); g.attachShader(prog, o);
      });
      g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) return false;
      g.useProgram(prog); g.viewport(0, 0, lienzo.width, lienzo.height);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      var p = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, foto);
      [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); });
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.uniform2f(g.getUniformLocation(prog, 'c'), CENTRO[0], CENTRO[1]); g.uniform1f(g.getUniformLocation(prog, 'r'), RADIO);
      g.uniform1f(g.getUniformLocation(prog, 'razon'), foto.naturalWidth / foto.naturalHeight); uGiro = g.getUniformLocation(prog, 'giro');
      return true;
    }
    function cuadro(ms) {
      g.uniform1f(uGiro, GIRO * Math.sin(ms / 1000 / VUELTA * Math.PI * 2)); g.drawArrays(g.TRIANGLES, 0, 3);
      pedido = visible ? requestAnimationFrame(cuadro) : 0;
    }
    function partir() {
      if (!visible || pedido || !foto.naturalWidth) return;
      try { if (!armar()) { lienzo.remove(); return; } } catch (e) { lienzo.remove(); return; } /* abierta como archivo suelto, queda la foto */
      pedido = requestAnimationFrame(cuadro);
    }
    foto.addEventListener('load', partir);
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; partir(); }).observe(momento);
  })();
})();
