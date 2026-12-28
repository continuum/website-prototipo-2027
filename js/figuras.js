/* Continuum · Figuras: cubos iguales, del tamaño de la retícula y calzados en ella, que se reordenan para formar
   cada servicio de Qué hacemos. Se carga después de home.js. Dibuja en los <canvas class="figura">.
   Cada cubo es [a, b, z, tono]: a crece hacia la derecha, b hacia la izquierda y z hacia arriba, en cuadros enteros de 0 a 6. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$;

  /* ---------- Ajustes ---------- */
  var CAMBIO = .8;        /* segundos que tarda un cubo en llegar a su lugar */
  var DESFASE = .35;      /* segundos entre que parte el primero y el último */
  var W = [255, 255, 255], G = [205, 214, 222], T = [35, 42, 66], V = [0, 202, 84], L = [140, 232, 178], A = [46, 92, 240]; /* blanco, gris, tinta, verde, verde claro, azul */

  /* ---------- Para armar figuras ---------- */
  function columna(a, b, alto, tono, punta) { var f = []; for (var z = 0; z < alto; z++) f.push([a, b, z, z === alto - 1 && punta || tono]); return f; }
  function caja(a0, a1, b0, b1, z0, z1, tono) { var f = []; for (var a = a0; a <= a1; a++) for (var b = b0; b <= b1; b++) for (var z = z0; z <= z1; z++) f.push([a, b, z, tono]); return f; }
  function unir() { return Array.prototype.concat.apply([], arguments); }

  /* Estrategia: un camino que sube hasta la meta, entre otras opciones */
  var estrategia = unir([[0, 4, 0, W], [1, 5, 0, W], [0, 2, 0, W], [6, 3, 0, W], [5, 2, 0, W], [4, 0, 0, W], [5, 1, 0, W], [2, 6, 0, W]],
    columna(5, 5, 1, L), columna(4, 5, 1, L), columna(4, 4, 2, L), columna(3, 4, 2, L), columna(3, 3, 3, V), columna(2, 3, 3, V), columna(2, 2, 5, V, A));
  /* Diseño: una pantalla, con su cabecera, su imagen, sus tarjetas y su botón */
  var diseno = unir(caja(1, 5, 0, 0, 0, 0, T), caja(1, 5, 1, 2, 0, 0, A), caja(1, 2, 3, 4, 0, 0, L), caja(3, 3, 3, 4, 0, 0, W), caja(4, 5, 3, 4, 0, 0, G), caja(1, 3, 5, 5, 0, 0, W), caja(4, 5, 5, 5, 0, 0, V), [[4, 1, 1, W], [5, 5, 1, V], [1, 3, 1, L]]);
  /* Desarrollo: el signo del código, de pie sobre su base */
  var desarrollo = unir(caja(0, 6, 3, 4, 0, 0, T), [[2, 3, 5, V], [1, 3, 4, V], [0, 3, 3, V], [1, 3, 2, V], [2, 3, 1, V], [3, 3, 2, W], [3, 3, 3, W], [3, 3, 4, W], [4, 3, 5, A], [5, 3, 4, A], [6, 3, 3, A], [5, 3, 2, A], [4, 3, 1, A]]);
  /* Integraciones: un centro conectado con lo que lo rodea */
  var integracion = unir(caja(2, 4, 2, 4, 0, 1, V), [[3, 3, 2, L], [1, 3, 0, T], [5, 3, 0, T], [3, 1, 0, T], [3, 5, 0, T]], columna(0, 3, 2, W), columna(6, 3, 2, A), columna(3, 0, 2, A), columna(3, 6, 2, W));
  /* Inteligencia artificial: un procesador con sus patas y datos que salen del centro */
  var ia = unir(caja(1, 5, 1, 1, 0, 0, T), caja(1, 5, 5, 5, 0, 0, T), caja(1, 1, 2, 4, 0, 0, T), caja(5, 5, 2, 4, 0, 0, T), caja(2, 4, 2, 4, 1, 1, V), [[3, 3, 2, L], [3, 3, 3, A]]);
  [1, 3, 5].forEach(function (k) { ia.push([k, 0, 0, G], [k, 6, 0, G], [0, k, 0, G], [6, k, 0, G]); });
  /* Pagos: una tarjeta y monedas que se apilan */
  var pagos = unir(caja(0, 6, 0, 0, 0, 0, A), caja(0, 6, 1, 1, 0, 0, T), caja(0, 0, 2, 3, 0, 0, A), [[1, 2, 0, L]], caja(1, 1, 3, 3, 0, 0, A), caja(2, 6, 2, 3, 0, 0, A), columna(1, 6, 4, V, L), columna(3, 6, 3, V, L), columna(5, 6, 2, V, L));
  /* Evolución: cada etapa parte más arriba que la anterior */
  var evolucion = [];
  [1, 2, 3, 4, 5].forEach(function (h, i) { evolucion = unir(evolucion, columna(2, 5 - i, h, i < 3 ? V : A, i ? 0 : L), columna(4, 5 - i, Math.ceil(h / 2), W)); });
  /* Staffing: un equipo al que se suma alguien más */
  var staffing = [];
  [1, 3, 5].forEach(function (a) { [1, 3, 5].forEach(function (b) { if (a !== 5 || b !== 3) staffing.push([a, b, 0, W], [a, b, 1, a + b === 4 ? A : T]); }); });
  staffing.push([6, 3, 0, V], [6, 3, 1, L]);
  var SERVICIOS = [estrategia, diseno, desarrollo, integracion, ia, pagos, evolucion, staffing];

  /* ---------- El dibujo ---------- */
  var mezcla = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var rgba = function (c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; };
  var SOMBRA = [16, 24, 62], pareja = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var CO = Math.SQRT1_2, KY = .577, KZ = .816; /* vista isométrica */

  /* o: cabe(w, h) tamaño de un cuadro; centro(w, h) dónde queda el tablero; linea color de la retícula; sombra intensidad */
  function Figura(lienzo, o) {
    var x = lienzo.getContext('2d'), cubos = [], w = 0, h = 0, lado = 0, centro = [0, 0], inicio = -1e6, pedido = 0, figura = null;
    var dibujados = [], grupo = -1, tinte = null, previo = 0; /* para el mouse: cubos en pantalla, de atrás hacia adelante, y el grupo resaltado */

    function medir() {
      var dpr = Math.min(2, devicePixelRatio || 1);
      w = lienzo.offsetWidth; h = lienzo.offsetHeight;
      if (!w || !h) return;
      lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      lado = o.cabe(w, h); centro = o.centro(w, h);
      dibujar(performance.now());
    }
    /* Lleva cada cubo a su lugar en la figura nueva; los que sobran se guardan dentro de otro y vuelven cuando hacen falta */
    function poner(f) {
      if (f === figura) return;
      figura = f;
      for (var i = 0, n = Math.max(f.length, cubos.length); i < n; i++) {
        var q = f[i % f.length], c = cubos[i] || (cubos[i] = { es: [q[0], q[1], 0, 0], tono: q[3] });
        c.de = c.es.slice(); c.va = [q[0], q[1], q[2], i < f.length ? 1 : 0]; c.tonoDe = c.tono; c.tonoVa = q[3]; c.grupo = i < f.length ? q[4] : undefined;
        c.espera = DESFASE * Math.min(1, (q[0] + q[1]) / 24 + q[2] / 8);
      }
      inicio = performance.now() - (C.quieto ? 1e5 : 0);
      if (C.quieto) dibujar(performance.now()); else if (!pedido) pedido = requestAnimationFrame(cuadro);
    }
    function cuadro(ms) { /* solo se dibuja mientras hay cubos en movimiento */
      var falta = false, k = 1 - Math.exp(-Math.min(.05, Math.max(0, (ms - previo) / 1000)) / .09); previo = ms;
      cubos.forEach(function (c) {
        var meta = grupo >= 0 && c.grupo === grupo ? 1 : 0, luz = c.luz || 0;
        if (meta) c.tinte = tinte;
        c.luz = Math.abs(meta - luz) < .01 ? meta : luz + (meta - luz) * k;
        if (c.luz !== meta) falta = true;
      });
      dibujar(ms);
      pedido = falta || ms - inicio < (CAMBIO + DESFASE) * 1000 + 50 ? requestAnimationFrame(cuadro) : 0;
    }

    /* Un cubo puede llevar un quinto valor, su grupo. en(px, py): el grupo del cubo que está en ese punto de la pantalla, o -1.
       resaltar(g, tono): tiñe los cubos de ese grupo; con -1, ninguno */
    function en(px, py) {
      var r = lienzo.getBoundingClientRect(); px -= r.left; py -= r.top;
      for (var i = dibujados.length - 1; i >= 0; i--) {
        var q = dibujados[i].borde, s = false;
        for (var k = 0, j = q.length - 1; k < q.length; j = k++) {
          if ((q[k][1] > py) !== (q[j][1] > py) && px < (q[j][0] - q[k][0]) * (py - q[k][1]) / (q[j][1] - q[k][1]) + q[k][0]) s = !s;
        }
        if (s) return dibujados[i].grupo === undefined ? -1 : dibujados[i].grupo;
      }
      return -1;
    }
    function resaltar(g, tono) {
      if (g === grupo) return;
      grupo = g; tinte = tono || tinte;
      if (!pedido) { previo = performance.now(); pedido = requestAnimationFrame(cuadro); }
    }

    function P(a, b, z) { a = (a - 3.5) * lado; b = (b - 3.5) * lado; return [centro[0] + (a - b) * CO, centro[1] + (a + b) * CO * KY - z * lado * KZ]; }
    function forma(p) { x.beginPath(); p.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); }
    function dibujar(ms) {
      if (!w) return;
      var t = (ms - inicio) / 1000;
      x.clearRect(0, 0, w, h); x.lineJoin = 'round'; x.lineWidth = 1;

      /* Retícula, que se desvanece hacia los bordes */
      x.strokeStyle = o.linea; x.beginPath();
      for (var k = -7; k <= 14; k++) { var p1 = P(k, -7, 0), p2 = P(k, 14, 0), p3 = P(-7, k, 0), p4 = P(14, k, 0); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.moveTo(p3[0], p3[1]); x.lineTo(p4[0], p4[1]); }
      x.stroke();
      x.globalCompositeOperation = 'destination-in';
      var r = Math.min(w, h * 1.3) * .56, v = x.createRadialGradient(centro[0], centro[1], r * .35, centro[0], centro[1], r);
      v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';

      /* Dónde va cada cubo en este instante */
      var hay = [];
      cubos.forEach(function (c) {
        var u = Math.min(1, Math.max(0, (t - c.espera) / CAMBIO)), e = pareja(u);
        for (var k = 0; k < 4; k++) c.es[k] = c.de[k] + (c.va[k] - c.de[k]) * e;
        c.tono = mezcla(c.tonoDe, c.tonoVa, e);
        var s = c.es[3], m = (1 - s) / 2, a = c.es[0] + m, b = c.es[1] + m, z = c.es[2] + Math.sin(Math.PI * u) * .5;
        if (s > .02) hay.push({ a0: a, a1: a + s, b0: b, b1: b + s, z0: z, z1: z + s, tono: c.luz ? mezcla(c.tono, c.tinte, .6 * c.luz) : c.tono, grupo: c.grupo, orden: a + b + z });
      });

      /* Sombra en el piso: una sola mancha para todos */
      x.beginPath();
      hay.forEach(function (c) {
        var s0 = c.z0 * .4, s1 = c.z1 * .4;
        [P(c.a0 - s0, c.b0 + s0 * .4, 0), P(c.a1 - s0, c.b0 + s0 * .4, 0), P(c.a1 - s0, c.b1 + s0 * .4, 0), P(c.a1 - s1, c.b1 + s1 * .4, 0), P(c.a0 - s1, c.b1 + s1 * .4, 0), P(c.a0 - s1, c.b0 + s1 * .4, 0)]
          .forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
        x.closePath();
      });
      x.fillStyle = rgba(SOMBRA, o.sombra); x.fill();

      /* De atrás hacia adelante: un cubo va antes que otro si queda detrás, a un lado o debajo */
      hay.sort(function (p, q) { return p.orden - q.orden; });
      var listo = [], salida = [], m = .012;
      var antes = function (p, q) { return p.a1 <= q.a0 + m || p.b1 <= q.b0 + m || p.z1 <= q.z0 + m; };
      function visitar(i) {
        if (listo[i]) return;
        listo[i] = 1;
        for (var j = 0; j < hay.length; j++) if (!listo[j] && antes(hay[j], hay[i]) && !antes(hay[i], hay[j])) visitar(j);
        salida.push(hay[i]);
      }
      for (var i = 0; i < hay.length; i++) visitar(i);
      salida.forEach(function (c) {
        var claro = c.tono[0] + c.tono[1] + c.tono[2] > 600, fondo = claro ? [120, 136, 176] : SOMBRA;
        var t1 = P(c.a0, c.b0, c.z1), t2 = P(c.a1, c.b0, c.z1), t3 = P(c.a1, c.b1, c.z1), t4 = P(c.a0, c.b1, c.z1), p2 = P(c.a1, c.b0, c.z0), p3 = P(c.a1, c.b1, c.z0), p4 = P(c.a0, c.b1, c.z0);
        c.borde = [t1, t2, p2, p3, p4, t4];
        x.strokeStyle = claro ? 'rgba(35,42,66,.18)' : 'rgba(255,255,255,.3)';
        [[[t4, t3, p3, p4], claro ? .17 : .2], [[t3, t2, p2, p3], claro ? .32 : .42], [[t1, t2, t3, t4], 0]].forEach(function (f) {
          forma(f[0]); x.fillStyle = rgba(mezcla(c.tono, fondo, f[1]), 1); x.fill(); x.stroke();
        });
      });
      dibujados = salida;
    }
    medir(); addEventListener('load', medir);
    new ResizeObserver(medir).observe(lienzo.parentNode);
    return { poner: poner, en: en, resaltar: resaltar };
  }

  /* Para otras páginas (servicio.js) */
  C.Figura = Figura; C.piezas = { columna: columna, caja: caja, unir: unir, W: W, G: G, T: T, V: V, L: L, A: A };

  /* ---------- Qué hacemos: al abrir un servicio, los cubos forman su figura ---------- */
  (function () {
    var tabla = $('.servicios'), filas = $$('.servicio'), lienzo = $('.servicios_escena .figura');
    if (!tabla || !lienzo) return;
    var figura = Figura(lienzo, {
      cabe: function (w, h) { return Math.min(w / 10.4, h / 9.4); },
      centro: function (w, h) { return [w / 2, h * .62]; }, linea: 'rgba(35,42,66,.17)', sombra: .1
    });
    var activo = 0, espera, candidato = -1; /* candidato: el servicio bajo el mouse que está por abrirse */
    function abrir(i) {
      clearTimeout(espera); candidato = -1;
      if (i === activo) return;
      activo = i; figura.poner(SERVICIOS[i]);
      filas.forEach(function (g, k) { g.classList.toggle('es-activo', k === i); });
    }
    /* La sección fija: cada gesto de scroll pasa al servicio siguiente. lugar(): 0 es el primero y 7 el último */
    var pista = $('.servicios_recorrido'), ultimo = filas.length - 1, COLA = .4, GESTO = .7; /* pausa al final, en pasos; segundos por paso */
    var destino = 0, llegada = 0, freno = null, raton = { x: 0, y: 0 };
    /* manda el scroll: el mouse quieto sobre la lista no lo contradice */
    function soltar() { clearTimeout(espera); candidato = -1; freno = { x: raton.x, y: raton.y }; }
    function fija() { return !C.quieto && getComputedStyle(tabla).position === 'sticky'; }
    function tranco() { return (pista.offsetHeight - tabla.offsetHeight) / (ultimo + COLA); }
    function lugar() { return fija() ? (-pista.getBoundingClientRect().top - 2) / tranco() : -1; }
    function altura(i) { return pista.getBoundingClientRect().top + scrollY + 2 + i * tranco(); }
    function irA(i) {
      guia.vuelta = false; guia.queda = -1;
      destino = Math.min(ultimo, Math.max(0, i)); llegada = performance.now() + GESTO * 1000 + 100;
      C.ir(altura(destino), GESTO);
    }
    /* Lo que necesita porPasos. vuelta: se viene de abajo y se muestra el primer servicio */
    var guia = {
      nombre: 'servicios', altura: altura, vuelta: false, asoma: .4, zona: tabla, ultimo: ultimo, cola: COLA, lugar: lugar, ir: irA, respiro: GESTO * 1000, margen: .01,
      destino: function () { return destino; }, ocupado: function () { return performance.now() < llegada; },
      primero: function () {
        destino = 0; llegada = performance.now() + 200;
        soltar(); abrir(0); C.saltar(altura(0));
      }
    };
    C.alScroll(function () {
      if (!fija()) return;
      if (guia.vuelta) destino = 0;
      else if (guia.queda >= 0) destino = guia.queda;
      else if (performance.now() > llegada) destino = Math.min(ultimo, Math.max(0, Math.round(lugar())));
      if (destino === activo) return;
      soltar();
      if (tabla.classList.contains('es-visible')) abrir(destino); else activo = -1;
    });
    if (!C.quieto) C.porPasos(guia);

    /* Elegir uno con el mouse, un toque o el teclado: el scroll se pone en ese paso, para seguir desde ahí */
    function elegir(i) {
      if (i === activo) return;
      if (lugar() > -.02 && lugar() < ultimo + COLA) { guia.vuelta = false; guia.queda = -1; destino = i; llegada = performance.now() + 200; abrir(i); C.saltar(altura(i)); }
      else abrir(i);
    }
    /* Sin la sección fija, al cerrarse uno de más arriba la lista sube: si el elegido va a quedar tapado, la página lo acompaña */
    function acompanar(i) {
      var escena = lienzo.parentNode, pegada = getComputedStyle(escena).position === 'sticky';
      var tope = pegada ? parseFloat(getComputedStyle(escena).top) + escena.offsetHeight : 88;
      var queda = filas[i].getBoundingClientRect().top - (activo < i ? $('.servicio_pliegue', filas[activo]).offsetHeight : 0);
      if (queda < tope) C.ir(scrollY + queda - tope, .4);
    }
    addEventListener('pointermove', function (e) { raton.x = e.clientX; raton.y = e.clientY; }, { passive: true });
    filas.forEach(function (f, i) {
      /* Mouse: se abre al pasar, con una espera mínima para no abrir los que solo se cruzan. Después de un paso
         de scroll hay que mover el mouse de verdad (24 px) para que vuelva a mandar */
      f.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || guia.vuelta || i === activo || i === candidato) return;
        if (freno && Math.hypot(e.clientX - freno.x, e.clientY - freno.y) < 24) return;
        freno = null; clearTimeout(espera);
        candidato = i; espera = setTimeout(elegir, 60, i);
      });
      f.addEventListener('pointerleave', function () { if (candidato === i) { clearTimeout(espera); candidato = -1; } });
      f.addEventListener('focus', function () { if (f.matches(':focus-visible')) elegir(i); });
      /* Pantalla táctil: el primer toque abre y el segundo entra al servicio */
      f.addEventListener('click', function (e) { if (i !== activo) { e.preventDefault(); if (!fija()) acompanar(i); elegir(i); } });
    });
    new IntersectionObserver(function (e, vigia) {
      if (!e[e.length - 1].isIntersecting) return;
      vigia.disconnect(); tabla.classList.add('es-visible');
      /* la figura espera a que la línea horizontal cruce */
      setTimeout(function () { if (activo < 0) abrir(destino); else figura.poner(SERVICIOS[activo]); }, C.quieto ? 0 : 700);
    }, { rootMargin: '0px 0px -20% 0px' }).observe($('.servicios_escena'));
  })();

})();
