/* Continuum · Fondo del hero: una retícula que se inclina a vista isométrica con el scroll.
   Al cargar se dibuja línea por línea, mientras algunos cuadros al azar se pintan suavemente.
   Terminada la entrada, los cubos se levantan solos, varios a la vez, por toda la pantalla y a distintas alturas, y ahí se quedan, hasta que se mueve el mouse sobre el hero: desde ahí manda el mouse.
   Con el mouse, cada cubo queda a la altura que alcanzó cuando el cursor se fue. En táctil sigue siempre solo.
   Se carga después de home.js. Dibuja en <canvas class="hero_fondo">. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, quieto = C.quieto;
  var hero = $('.hero'), escenario = $('.hero_escenario'), lienzo = $('.hero_fondo');
  var x = lienzo && lienzo.getContext('2d');
  if (!x) return;

  /* ---------- Ajustes ---------- */
  var E = C.entrada;                /* tiempos de la entrada, en home.js */
  var CUADRO = 219;                 /* ancho aproximado de cada cuadro, en px */
  var ALTURA = 1;                   /* cuánto se levanta el cubo (1 = un cuadro) */
  var SUBE = .9, BAJA = .8;        /* segundos que tarda en levantarse entero y en volver al plano */
  var ZOOM = [.2, .45];             /* acercamiento al inclinarse: escritorio y celular */
  var RASTRO = 1.7;                 /* cuánto tardan en apagarse los cuadros por donde pasó el mouse */
  var ASIENTA = .7;                 /* segundos en que una línea recién trazada baja a su tono final */
  var TINTE = .3;                   /* color que conserva un cubo levantado cuando el mouse se va (0 a 1) */
  var PINTA = { cada: .16, dura: .45, baja: .8 }; /* cuadros al azar al formarse la retícula: cada cuánto, cuánto suben y cuánto tardan en apagarse (s) */
  var SOLO = { cada: .6, sube: .5, altura: [.12, 1], sigue: .7 }; /* cubos automáticos: cada cuántos segundos parte uno, cuánto tarda en subir, entre qué alturas queda y con cuánta calma los sigue la luz */
  var NOCHE = [11, 15, 28], GRIS = [142, 154, 180], VERDE = [0, 202, 84], AZUL = [40, 92, 255];

  var limitar = function (v) { return Math.min(1, Math.max(0, v)); };
  var suave = function (a, b, v) { var t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  var azar = function (i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* La luz: el verde va con el cursor y el azul lo sigue con retraso, así el color se difumina al moverse */
  var meta = { x: .5, y: .5, dentro: 0 }, luz = { x: .5, y: .5, dentro: 0 }, cola = { x: .5, y: .5 };
  var tactil = !quieto && matchMedia('(hover: none)').matches; /* sin mouse, la luz pasea sola */
  var W, H, escala = 1, lado, n, movil, alturas, ritmo, brillos, elegido = -1, movido = false;
  var destino = -1, reloj = 0, arriba = [], metas = {}, pintados = {}, proximo = 0, hacia = null; /* piloto automático y cuadros al azar */
  var centroY, columnas, filaMenu, ultimo = -1e4;
  var trazo = quieto || C.avance() > E.inicio ? E.trazo + ASIENTA : 0;

  function medir() {
    var r = escenario.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio || 1);
    W = r.width; H = r.height; movil = W <= 760;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* Cantidad par de cuadros, para que la retícula calce con los rieles verticales de la página */
    escala = C.escala();
    var ancho = Math.min(1312 * escala, W - 48 * escala);
    columnas = Math.max(4, 2 * Math.round(ancho / (CUADRO * escala) / 2)); lado = ancho / columnas;
    /* Una línea horizontal calza justo con el borde inferior del menú */
    var menu = $('.cabecera').offsetHeight - .5;
    filaMenu = -Math.round((H / 2 - menu) / lado); centroY = menu - filaMenu * lado;
    n = Math.ceil(Math.hypot(W / 2, H * .87) / lado + .5) + 1;
    if (!alturas || alturas.length !== 4 * n * n) { alturas = new Float32Array(4 * n * n); ritmo = new Float32Array(4 * n * n); brillos = new Float32Array(4 * n * n); destino = -1; arriba = []; metas = {}; pintados = {}; }
    elegido = -1;
    if (quieto) dibujar(0);
  }

  function tono(v, a, l) {
    return 'rgb(' + NOCHE.map(function (base, k) {
      var c = GRIS[k] + (AZUL[k] - GRIS[k]) * a; c += (VERDE[k] - c) * v;
      return Math.round(base + (c - base) * Math.min(1, l));
    }).join(',') + ')';
  }
  function mancha(px, py, radio, color, fuerza) {
    var g = x.createRadialGradient(px, py, 0, px, py, radio);
    [[0, 1], [.25, .78], [.5, .4], [.75, .11], [1, 0]].forEach(function (d) { g.addColorStop(d[0], 'rgba(' + color + ',' + d[1] * fuerza + ')'); });
    x.fillStyle = g; x.fillRect(px - radio, py - radio, radio * 2, radio * 2);
  }
  function cara(puntos, v, a, l) {
    x.beginPath();
    puntos.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
    x.closePath();
    x.fillStyle = tono(v, a, l); x.fill();
    x.strokeStyle = tono(v, a, l + .16 + .22 * Math.max(v, a)); x.stroke();
  }

  function dibujar(dt) {
    var s = quieto ? 1 : C.avance(), giro = suave(E.giro[0], E.giro[1], s);
    var activo = s >= E.final ? 1 : 0;             /* el color y los cubos esperan a que termine la entrada */
    var solo = activo && !quieto && (tactil || !movido); /* nadie ha movido el mouse: los cubos van solos */
    if (!activo) { movido = false; destino = -1; arriba = []; metas = {}; }
    var ang = giro * Math.PI / 4, co = Math.cos(ang), se = Math.sin(ang);
    var ky = 1 - giro * .423, kz = giro * .816, zoom = 1 + giro * ZOOM[movil ? 1 : 0], cx = W / 2, cy = centroY;
    /* Lleva un punto del plano (a, b, altura) a la pantalla */
    var P = function (a, b, z) { return [cx + (a * co - b * se) * zoom, cy + ((a * se + b * co) * ky - (z || 0) * kz) * zoom]; };
    var px = luz.x * W, py = luz.y * H, ax = cola.x * W, ay = cola.y * H, fuerza = luz.dentro;
    var RV = (movil ? 210 : 440) * escala, RA = (movil ? 300 : 640) * escala, L = n * lado, i, j;

    x.clearRect(0, 0, W, H); x.lineJoin = 'round'; x.lineWidth = escala;

    /* Líneas de la retícula */
    /* Al cargar se trazan a velocidad pareja: primero los márgenes, después la del menú y luego las demás, a destiempo */
    var medioX = W / 2 + 4, medioY = Math.max(cy, H - cy) + 4, T = E.trazo, listas = trazo >= T + ASIENTA;
    var rapidezPx = Math.max(2 * medioX, 2 * medioY) / (.28 * T), tMargen = 2 * medioY / rapidezPx, tMenu = 2 * medioX / rapidezPx;
    var holgura = Math.max(0, .72 * T - tMargen - tMenu);
    x.strokeStyle = 'rgba(' + GRIS + ',.22)'; x.beginPath();
    [0, 1].forEach(function (vertical) {
      var corto = vertical ? medioY : medioX, borde = vertical ? medioX : medioY, A = giro > 0 ? L : corto;
      for (var k = -n; k <= n; k++) {
        var c = k * lado, sentido = 1, avance = 1, brillo = 0;
        if (!giro && Math.abs(c) > borde) continue;
        if (!listas) {
          var margen = vertical && Math.abs(k) === columnas / 2, menu = !vertical && k === filaMenu;
          var parte = margen ? 0 : menu ? tMargen : tMargen + tMenu + holgura * azar(k + 3, vertical * 31 + 7);
          var dura = vertical ? tMargen : tMenu;
          if (!margen && !menu && azar(vertical * 17 + 5, k - 11) > .5) sentido = -1;
          avance = limitar((trazo - parte) / dura);
          brillo = 1 - limitar((trazo - parte - dura) / ASIENTA);
          if (!avance) continue;
        }
        var de = -A * sentido, a2 = de + 2 * A * avance * sentido;
        var p1 = vertical ? P(c, de) : P(de, c), p2 = vertical ? P(c, a2) : P(a2, c);
        if (brillo) { /* recién trazada se ve más clara y después se asienta */
          x.stroke(); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]);
          x.strokeStyle = 'rgba(' + GRIS + ',' + (.22 + .38 * brillo) + ')'; x.stroke();
          x.strokeStyle = 'rgba(' + GRIS + ',.22)'; x.beginPath();
        } else { x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); }
      }
    });
    x.stroke();
    if (fuerza > .01) { /* tiñe las líneas cercanas y deja un halo detrás */
      x.globalCompositeOperation = 'source-atop';
      mancha(ax, ay, RA, AZUL, fuerza); mancha(px, py, RV, VERDE, fuerza);
      x.globalCompositeOperation = 'destination-over';
      mancha(px, py, RV * 1.1, VERDE, .20 * fuerza); mancha(ax, ay, RA * 1.1, AZUL, .34 * fuerza);
      x.globalCompositeOperation = 'source-over';
    }

    /* El cubo bajo el cursor. Si uno ya levantado (tapa o costados) tapa ese punto, gana el de más adelante. */
    var qx = (meta.x * W - cx) / zoom, qy = (meta.y * H - cy) / zoom;
    var cuadroEn = function (z) {
      var b = (qy + z * kz) / ky;
      return (Math.floor((-qx * se + b * co) / lado) + n) * 2 * n + Math.floor((qx * co + b * se) / lado) + n;
    };
    /* Un cuadro al azar entre los que se ven y cumplen la condición */
    var alAzar = function (sirve, borde, lejosDe) {
      var opciones = []; borde = borde || 0;
      for (var f = -n; f < n; f++) for (var g = -n; g < n; g++) {
        var q = P((g + .5) * lado, (f + .5) * lado), id = (f + n) * 2 * n + g + n;
        if (q[0] > -borde && q[0] < W + borde && q[1] > 0 && q[1] < H + borde && sirve(id, q)) opciones.push({ id: id, x: q[0] / W, y: q[1] / H });
      }
      var una = function () { return opciones[Math.floor(Math.random() * opciones.length)]; };
      if (!lejosDe || !lejosDe.length || !opciones.length) return una();
      /* de varios al azar, el que está más lejos de los otros: así se reparten por toda la pantalla */
      var mejor = null, record = -1;
      for (var v = 0; v < 6; v++) {
        var o = una(), d = Math.min.apply(null, lejosDe.map(function (e) { return Math.hypot((o.x - e.x) * W, (o.y - e.y) * H); }));
        if (d > record) { record = d; mejor = o; }
      }
      return mejor;
    };
    elegido = -1;
    if (solo) {
      reloj += dt;
      if (destino < 0 || reloj > SOLO.cada) {
        var menuY = $('.cabecera').offsetHeight;
        reloj = 0;
        var nuevo = alAzar(function (id, q) { return q[1] > menuY && !(id in metas); }, lado, arriba);
        if (nuevo) metas[nuevo.id] = SOLO.altura[0] + (SOLO.altura[1] - SOLO.altura[0]) * Math.random();
        else nuevo = alAzar(function (id, q) { return q[1] > menuY; }, 0, arriba); /* ya subieron todos: la luz sigue paseando por ellos */
        if (nuevo) {
          destino = nuevo.id; hacia = nuevo; pintados[destino] = SOLO.sube; /* se enciende mientras sube */
          arriba.push(nuevo); if (arriba.length > 5) arriba.shift(); /* los últimos, para que el próximo parta lejos */
        }
      }
      var k2 = luz.dentro < .01 ? 1 : 1 - Math.exp(-dt / SOLO.sigue);
      if (hacia) { meta.x += (hacia.x - meta.x) * k2; meta.y += (hacia.y - (ALTURA * lado * kz * zoom / H) * .4 - meta.y) * k2; meta.dentro = .85; }
    } else if (activo && movido && meta.dentro) {
      for (i = alturas.length - 1; i >= 0 && elegido < 0; i--) if (alturas[i] > 0)
        for (j = 0; j <= 12; j++) if (cuadroEn(alturas[i] * lado * j / 12) === i) { elegido = i; break; }
      if (elegido < 0) elegido = cuadroEn(0);
    }
    /* Durante la entrada, el cuadro bajo el mouse se enciende apenas y deja un rastro: invita a jugar */
    var jugando = !activo && trazo >= E.trazo && meta.dentro && !tactil && performance.now() - ultimo < 1500 ? cuadroEn(0) : -1;
    /* Mientras se forma la retícula, algunos cuadros al azar se pintan igual, sin que nadie pase por encima */
    if (!giro && trazo > E.trazo * .2 && trazo < E.trazo * .92 && (proximo -= dt) <= 0) {
      var otro = alAzar(function (id) { return !brillos[id]; });
      if (otro) pintados[otro.id] = PINTA.dura;
      proximo = PINTA.cada * (.6 + .8 * Math.random());
    }
    for (i = 0; i < brillos.length; i++) if (brillos[i] || i === jugando || pintados[i]) {
      var pinta = i in pintados, va = i === jugando || (pinta && (pintados[i] -= dt) > 0) ? 1 : 0;
      brillos[i] += (va - brillos[i]) * (1 - Math.exp(-dt / (va ? (i === jugando ? .14 : .28) : pinta ? PINTA.baja : RASTRO)));
      if (!va && brillos[i] < .004) { brillos[i] = 0; delete pintados[i]; }
    }
    /* Sube solo el elegido; al irse el mouse frena suave y queda donde llegó.
       Cuando van solos, cada uno sube hasta su propia altura y no vuelve al plano. */
    for (i = 0; i < alturas.length; i++) {
      if (i !== elegido && !alturas[i] && !ritmo[i] && !(solo && i === destino)) continue;
      var falta = ALTURA - alturas[i], meta2 = 0;
      if (solo && i in metas) meta2 = Math.min(ALTURA / SOLO.sube, Math.max(0, metas[i] - alturas[i]) * 6);
      else if (i === elegido) meta2 = Math.min(ALTURA / SUBE, falta * 3.5);
      else if (!activo) meta2 = -Math.min(ALTURA / BAJA, alturas[i] * 3.5 + .05);
      ritmo[i] += (meta2 - ritmo[i]) * (1 - Math.exp(-dt / .11));
      if (Math.abs(ritmo[i]) < .002) ritmo[i] = 0;
      alturas[i] = Math.min(ALTURA, Math.max(0, alturas[i] + ritmo[i] * dt));
    }

    /* Cuadros, de atrás hacia adelante para que los cubos se tapen bien */
    for (j = -n; j < n; j++) for (i = -n; i < n; i++) {
      var X0 = i * lado, Y0 = j * lado, m = P(X0 + lado / 2, Y0 + lado / 2), id = (j + n) * 2 * n + i + n;
      if (m[0] < -lado * 1.2 || m[0] > W + lado * 1.2 || m[1] < -lado || m[1] > H + lado * 2.5) continue;
      var r2 = azar(j + 40, i - 17);
      var h = alturas[id];
      var X1 = X0 + lado, Y1 = Y0 + lado, z = h * lado;
      /* La luz se mide al punto del cubo más cercano al cursor, así no pierde color al subir */
      var techo = m[1] - z * kz * zoom, sy = Math.min(m[1], Math.max(techo, py)), say = Math.min(m[1], Math.max(techo, ay));
      var v = fuerza * Math.exp(-(Math.pow(m[0] - px, 2) + Math.pow(sy - py, 2)) / (RV * RV * .30));
      var a = fuerza * Math.exp(-(Math.pow(m[0] - ax, 2) + Math.pow(say - ay, 2)) / (RA * RA * .30));
      var l = .07 + .13 * r2 + .46 * Math.max(v, a * .8) + Math.min(.16, h * .16);
      /* Plano no tiene relleno: solo toma tono cerca del mouse. Levantado es sólido. */
      var vis = Math.max(Math.min(1, h * 12), Math.max(v, a * .8) * (.25 + .5 * r2), brillos[id] * .62);
      if (vis < .015) continue;
      x.globalAlpha = vis;
      v = Math.max(v, brillos[id] * (r2 > .5 ? .8 : .2)); a = Math.max(a, brillos[id] * .8); l += brillos[id] * .3;
      /* Rastro: unos cubos guardan más verde y otros más azul */
      var rastro = TINTE * Math.min(1, h * 4);
      v = Math.max(v, rastro * r2); a = Math.max(a, rastro * (1.3 - r2)); l += rastro * .12;
      var c = P(X1, Y1, z), d = P(X0, Y1, z), b = P(X1, Y0, z);
      if (z * kz > .5) {
        cara([d, c, P(X1, Y1), P(X0, Y1)], v, a, l * .55);
        if (ang > .01) cara([b, c, P(X1, Y1), P(X1, Y0)], v, a, l * .32);
      }
      cara([P(X0, Y0, z), b, c, d], v, a, l);
    }
    x.globalAlpha = 1;
  }

  medir(); addEventListener('resize', medir);
  if (quieto) return;

  /* Solo se dibuja mientras el hero está a la vista */
  var pedido = 0, visible = true, antes = 0, rapidez = 1, lista = false, congelado = false, raton = null;
  addEventListener('pointermove', function () { ultimo = performance.now(); }, { passive: true });
  addEventListener('load', medir);
  function cuadro(ms) {
    var dt = Math.min(.05, (ms - antes) / 1000); antes = ms;
    var paso = function (k) { return 1 - Math.pow(1 - k, dt * 120); }; /* igual de rápido en pantallas de 60 y 120 Hz */
    if (lista && trazo < E.trazo + ASIENTA) trazo += dt;
    if (!lista) { /* el trazo se acelera con el mouse y más aún si ya se está bajando */
      var quiere = C.avance() > E.inicio ? 7 : performance.now() - ultimo < 300 ? 3.2 : 1;
      rapidez += (quiere - rapidez) * paso(.05); trazo += dt * rapidez;
      if (trazo >= E.trazo) { lista = true; document.dispatchEvent(new CustomEvent('reticula-lista')); }
    }
    var brilla = C.avance() >= E.final; /* con mouse o solos, la luz espera a que termine la entrada */
    if (luz.dentro < .01) { luz.x = cola.x = meta.x; luz.y = cola.y = meta.y; } /* se enciende donde está el mouse */
    ['x', 'y'].forEach(function (k) { luz[k] += (meta[k] - luz[k]) * paso(.09); });
    luz.dentro += ((brilla ? meta.dentro : 0) - luz.dentro) * paso(.09);
    cola.x += (luz.x - cola.x) * paso(.045); cola.y += (luz.y - cola.y) * paso(.045);
    /* Mientras el hero se difumina, el dibujo queda quieto: así el desenfoque corre fluido */
    var saliendo = hero.classList.contains('es-saliendo');
    if (!saliendo || !congelado) dibujar(dt);
    congelado = saliendo && lista;
    pedido = visible ? requestAnimationFrame(cuadro) : 0;
  }
  new IntersectionObserver(function (e) {
    visible = e[e.length - 1].isIntersecting;
    if (visible && !pedido) pedido = requestAnimationFrame(cuadro);
  }).observe(hero);
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    /* Al hacer scroll el navegador avisa "movimiento" con el mouse quieto: eso no toma el control */
    var igual = !raton || (raton[0] === e.screenX && raton[1] === e.screenY); raton = [e.screenX, e.screenY];
    if (igual) return;
    var r = escenario.getBoundingClientRect();
    meta.x = (e.clientX - r.left) / r.width; meta.y = (e.clientY - r.top) / r.height; meta.dentro = 1;
    movido = C.avance() >= E.final;
  });
  hero.addEventListener('pointerleave', function () { meta.dentro = 0; });
})();
