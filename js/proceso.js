/* Continuum · Cómo trabajamos: un tablero isométrico, como el del hero, donde cada etapa se construye en su turno.
   Al llegar a la sección solo está la retícula, que se inclina. Cada gesto de scroll arma una etapa (porPasos, en home.js):
   se ilumina el puente de retícula hasta el cuadrado siguiente, luego el cuadrado, que sube como cubo de líneas, se pinta,
   recibe su ícono en la tapa y recién entonces aparece el texto. Lo construido no se deshace: al volver, una luz recorre el camino
   hasta la etapa elegida. Solo esa queda en color; las demás se ven opacas y monocromáticas.
   Después de la última etapa hay un paso más: el tablero se endereza y se ve completo, de frente y con el nombre de cada etapa.
   Ahí, el tablero gira en 3D hacia el mouse.
   El recorrido avanza con el scroll, y un clic en un cubo ya construido lleva a su etapa; la barra de pasos muestra dónde va. El zoom es solo del visitante: pellizco con dos dedos.
   Se carga después de home.js. Dibuja en <canvas class="proceso_fondo">; los íconos salen de los SVG de cada etapa. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, seccion = $('.proceso'), lienzo = $('.proceso_fondo');
  var x = lienzo && lienzo.getContext('2d');
  if (!x || C.quieto) return; /* sin movimiento, las etapas quedan como lista */

  /* ---------- Ajustes ---------- */
  var SITIO = [[0, 0], [2, 0], [4, 0], [4, 2], [2, 2], [0, 2], [0, 4], [2, 4]]; /* cuadro del tablero donde va cada etapa: siempre a dos del anterior */
  var ALTO = 1;                     /* altura de los cubos (1 = un cuadro) */
  var DURA = 1.1;                   /* segundos que tarda en armarse una etapa */
  var VIAJE = .55;                  /* segundos que tarda la luz en ir a una etapa vecina ya construida */
  /* Momentos de cada parte dentro de esa duración (0 a 1) */
  var PUENTE = [0, .26], CUADRO = [.22, .4], SUBE = [.38, .64], PINTA = [.6, .8], TAPA = [.74, .88], SELLO = [.82, .97], TEXTO = .85;
  var FRENTE = .9;                  /* segundos que tarda el tablero en enderezarse al final */
  var INCLINA = [26, 22];           /* de frente, grados que gira el tablero hacia el mouse: hacia los lados y en vertical */
  var ENCOGE = .09;                 /* cuánto se achica al girar, para no chocar con el menú */
  var GESTO = .75;                  /* segundos mínimos entre una etapa y la siguiente al hacer scroll */
  var COLA = .75;                   /* pausa después del último paso, en pasos; va con el alto de .proceso_recorrido en efectos.css */
  var ZOOM = 2.6;                   /* máximo acercamiento con los dedos; al cambiar de etapa vuelve a lo normal */
  var GRIS = [142, 154, 180], NOCHE = [11, 15, 28], VERDE = [0, 202, 84], AZUL = [58, 104, 255], BLANCO = [255, 255, 255];
  var MONO = [104, 116, 146], TENUE = .34; /* color y luz de las etapas que no están seleccionadas */

  var escena = $('.proceso_escena'), pista = $('.proceso_recorrido');
  var etapas = C.$$('.etapa', seccion), pasos = C.$$('.proceso_paso', seccion), n = etapas.length;
  var limitar = function (v) { return Math.min(1, Math.max(0, v)); };
  var suave = function (a, b, v) { var t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  var parte = function (m, t) { return suave(m[0], m[1], t); };
  var mezcla = function (a, b, t) { return a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }); };
  var rgba = function (c, a) { return 'rgba(' + c.join(',') + ',' + a + ')'; };

  var cubos = etapas.map(function (e, i) {
    return {
      a: SITIO[i][0], b: SITIO[i][1], color: mezcla(VERDE, AZUL, i / (n - 1)), nombre: $('.etapa_nombre', e).textContent,
      icono: C.$$('.etapa_icono path', e).map(function (p) { return new Path2D(p.getAttribute('d')); })
    };
  });
  var orden = cubos.map(function (_, i) { return i; }).sort(function (p, q) { return cubos[p].a + cubos[p].b - cubos[q].a - cubos[q].b; });
  var letra = getComputedStyle($('.etapa_nombre', seccion)).fontFamily;
  var W, H, lado, cx, cy, escala, marco = { centro: 0, cuadro: 0 }, activa = -2, texto = -2, destino = 0, llegada = 0;
  var frente = 0, mx = 0, my = 0; /* cuánto se ha enderezado (0 a 1) y centro del tablero en pantalla */
  var obra = 0;    /* cuánto va construido, en etapas: 2.5 = dos armadas y la tercera a medias. Nunca baja */
  var cursor = -1; /* dónde está la luz: 0 en la primera etapa, 1.5 entre la segunda y la tercera… */
  var alcance = -1; /* la etapa más lejana a la que se ha llegado */
  var ojo = { z: 1, x: 0, y: 0 }, meta = { z: 1, x: 0, y: 0 }; /* zoom del visitante: el actual y al que va */
  var mira = [0, 0], ladeo = [0, 0]; /* de frente: dónde está el mouse (-1 a 1 desde el centro) y la inclinación actual */
  var raton = null, apunta = -1; /* dónde está el mouse, en la pantalla, y el cubo que tiene debajo (-1: ninguno) */
  seccion.classList.add('es-escena');

  function medir() {
    var dpr = Math.min(2, devicePixelRatio || 1);
    W = escena.offsetWidth; H = escena.offsetHeight; escala = C.escala();
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var movil = W <= 760;
    lado = movil ? Math.min(W / 7.8, H / 10) : W <= 1100 ? Math.min(W / 8.6, H / 9) : Math.min(W / 13.5, H / 7.8);
    cx = W / 2; cy = H * (movil ? .5 : W <= 1100 ? .46 : .55);
    /* La vista de frente calza con las líneas verticales de la página: entre ellas cabe un número impar de cuadros
       (el tablero usa los cinco del centro), el menor que deje el tablero entero a la vista */
    var riel = $('.rieles').getBoundingClientRect(), mitad = W > 1100 ? Math.min(H * .41, H * .515 - 84 * escala) : H * .26, q = 5;
    while (q < 15 && (riel.width - 1) / q * 2.5 > mitad) q += 2;
    marco = { cuadro: (riel.width - 1) / q, centro: riel.left + riel.width / 2 - escena.getBoundingClientRect().left };
  }

  /* Posición del scroll en etapas: 0 es la primera, con la sección recién fijada; 1 la segunda… y n el tablero de frente */
  function paso() { return pista.offsetHeight / (n + COLA); }
  function lugar() { return (H - pista.getBoundingClientRect().top - 2) / paso(); }
  function activar(i) {
    if (i === activa) return;
    activa = i; alcance = Math.max(alcance, i); alejar();
    pasos.forEach(function (b, k) {
      b.classList.toggle('es-vista', k <= alcance); b.classList.toggle('es-tenue', k !== i && i < n);
    });
  }
  /* El texto de la etapa: -1 mientras su cubo se está armando */
  function mostrar(i) {
    if (i === texto) return;
    texto = i;
    etapas.forEach(function (e, k) { e.classList.toggle('es-activa', k === i); e.classList.toggle('es-pasada', k < activa); });
  }
  /* Lo que necesita porPasos. vuelta: se viene de abajo y se muestra la primera etapa, con todo ya construido */
  var guia = {
    nombre: 'proceso', altura: altura, vuelta: false, zona: escena, ultimo: n, cola: COLA, lugar: lugar, ir: irA, respiro: GESTO * 1000, margen: .01,
    destino: function () { return destino; }, ocupado: function () { return performance.now() < llegada; },
    primero: function () { destino = 0; llegada = performance.now() + 200; C.saltar(altura(0)); }
  };
  function altura(i) { return pista.getBoundingClientRect().top + scrollY - H + 2 + i * paso(); }
  function irA(i) {
    guia.vuelta = false; guia.queda = -1;
    destino = Math.min(n, Math.max(0, i)); llegada = performance.now() + GESTO * 1000 + 100;
    var y = altura(destino);
    if (C.ir) C.ir(y, GESTO); else scrollTo({ top: y, behavior: 'smooth' });
  }

  /* El cubo construido que está en ese punto de la pantalla, o -1. Mira primero los de adelante */
  function cuboEn(px, py) {
    var r = lienzo.getBoundingClientRect(), k, i;
    px -= r.left; py -= r.top;
    for (k = n - 1; k >= 0; k--) {
      i = orden[k];
      if (obra > i + .6 && cubos[i].caras && cubos[i].caras.some(function (q) { return adentro(q, px, py); })) return i;
    }
    return -1;
  }
  function adentro(q, px, py) {
    for (var s = false, k = 0, j = q.length - 1; k < q.length; j = k++) {
      if ((q[k][1] > py) !== (q[j][1] > py) && px < (q[j][0] - q[k][0]) * (py - q[k][1]) / (q[j][1] - q[k][1]) + q[k][0]) s = !s;
    }
    return s;
  }

  function dibujar(dt) {
    var entra = limitar(2 - pista.getBoundingClientRect().top / H), giro = suave(.3, .95, entra), hacia = function (t) { return 1 - Math.exp(-dt / t); };
    if (guia.vuelta) destino = 0;
    else if (guia.queda >= 0) destino = guia.queda;
    else if (performance.now() > llegada) destino = Math.min(n, Math.max(0, Math.round(lugar())));
    activar(entra < .97 ? -1 : destino);

    /* La luz va hacia la etapa activa. Por lo ya construido solo viaja; al pasar de ahí, construye. Si quedó lejos, se apura */
    var va = activa < 0 ? (obra ? 0 : -1) : Math.min(n - 1, activa), falta = va - cursor, d = Math.abs(falta);
    var construye = falta > 0 && cursor > obra - 1.001, tranco = dt / (construye ? DURA : VIAJE) * Math.max(1, construye ? d * d : d * 1.6);
    cursor += Math.max(-tranco, Math.min(tranco, falta));
    if (!construye && falta > 0) cursor = Math.min(cursor, Math.max(obra - 1, -1));
    obra = Math.max(obra, cursor + 1);
    if (!construye && obra % 1) obra = Math.min(Math.ceil(obra), obra + dt / DURA); /* si se devuelve a mitad de camino, el cubo igual se termina */
    mostrar(activa >= 0 && activa < n && Math.abs(cursor - activa) <= 1 - TEXTO ? activa : -1);
    var tiempo = function (i) { var t = limitar(obra - i); return i || !t ? t : CUADRO[0] + (1 - CUADRO[0]) * t; }; /* la primera no tiene puente */

    /* El cierre: con la última etapa lista, se endereza y todas quedan encendidas por igual */
    var recto = activa === n && obra > n - .05 && cursor > n - 1.2 ? 1 : 0;
    frente += Math.max(-dt / FRENTE, Math.min(dt / FRENTE, recto - frente));
    var f = suave(0, 1, frente), ancho = W > 1100, talla = marco.cuadro / lado;
    mx = cx + (marco.centro - cx) * f; my = cy + (H * (ancho ? .515 : .53) - cy) * f;
    escena.classList.toggle('es-frente', ancho && !!recto); /* en escritorio el título deja su lugar al tablero */

    var h1 = hacia(meta.z === 1 ? .28 : .06);
    ojo.z += (meta.z - ojo.z) * h1; ojo.x += (meta.x - ojo.x) * h1; ojo.y += (meta.y - ojo.y) * h1;
    escena.classList.toggle('es-cerca', meta.z > 1.15);
    var L = lado * ojo.z * (1 + (talla - 1) * f), ox = mx + ojo.x, oy = my + ojo.y;
    var incl = giro * (1 - f), ang = incl * Math.PI / 4, co = Math.cos(ang), se = Math.sin(ang), ky = 1 - incl * .423, kz = incl * .816;
    /* De frente, el tablero gira hacia el mouse, en cualquier dirección, sobre el centro de los cubos. Empieza plano y calzado con
       las líneas de la página: solo cuenta lo que el mouse se mueva con el tablero ya enderezado */
    if (frente < 1) mira = [0, 0];
    ladeo = ladeo.map(function (v, k) { return v + (mira[k] - v) * hacia(.18); });
    var rad = Math.PI / 180 * f, gx = ladeo[0] * INCLINA[0] * rad, gy = ladeo[1] * INCLINA[1] * rad;
    var cgx = Math.cos(gx), sgx = Math.sin(gx), cgy = Math.cos(gy), sgy = Math.sin(gy);
    L *= 1 - ENCOGE * f * Math.hypot(ladeo[0], ladeo[1]);
    /* Lleva un punto del tablero (a, b, altura), en cuadros, a la pantalla */
    var P = function (a, b, z) {
      a = (a - 2.5) * L; b = (b - 2.5) * L; z = (z || 0) * L;
      var px = a * co - b * se, py = (a * se + b * co) * ky - z * kz, pz = (z - ALTO * L / 2) * f;
      return [ox + px * cgx - pz * sgx, oy + py * cgy - (px * sgx + pz * cgx) * sgy];
    };
    var entre = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    var camino = function (puntos, cierra) {
      x.beginPath(); puntos.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
      if (cierra) x.closePath();
    };
    /* Línea encendida: un trazo fino con resplandor */
    var encender = function (puntos, color, a) {
      camino(puntos);
      x.lineWidth = 6 * escala; x.strokeStyle = rgba(color, a * .22); x.stroke();
      x.lineWidth = 1.6 * escala; x.strokeStyle = rgba(mezcla(color, BLANCO, .25), a); x.stroke();
      x.lineWidth = escala;
    };

    apunta = raton ? cuboEn(raton[0], raton[1]) : -1;
    if (apunta === activa) apunta = -1; /* la etapa en que ya se está no lleva a ninguna parte */
    escena.classList.toggle('es-apuntada', apunta >= 0);

    x.clearRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round'; x.lineWidth = escala;

    /* Retícula, que se desvanece hacia los bordes */
    x.strokeStyle = rgba(GRIS, .26); x.beginPath();
    for (var k = -10; k <= 15; k++) {
      var p1 = P(k, -10), p2 = P(k, 15), p3 = P(-10, k), p4 = P(15, k);
      x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.moveTo(p3[0], p3[1]); x.lineTo(p4[0], p4[1]);
    }
    x.stroke();
    x.globalCompositeOperation = 'destination-in';
    var radio = W <= 760 ? H * .4 : Math.min(W * .52, H * .8), v = x.createRadialGradient(mx, my, radio * .25, mx, my, radio);
    v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = giro;

    /* Puentes: el cuadrado de retícula que hay entre una etapa y la siguiente se enciende como una alfombra */
    cubos.forEach(function (c, i) {
      var t = i ? parte(PUENTE, tiempo(i)) : 0;
      if (!t) return;
      var de = cubos[i - 1], da = (c.a - de.a) / 2, db = (c.b - de.b) / 2, color = mezcla(de.color, c.color, .5);
      /* esquinas del borde de salida (s1, s2) y del de llegada (f1, f2) */
      var a0 = de.a + (da > 0 ? 1 : 0), b0 = de.b + (db > 0 ? 1 : 0), la = da ? 0 : 1, lb = db ? 0 : 1;
      var s1 = P(a0, b0), s2 = P(a0 + la, b0 + lb), f1 = P(a0 + da, b0 + db), f2 = P(a0 + la + da, b0 + lb + db);
      var e1 = entre(s1, f1, t), e2 = entre(s2, f2, t), ti = tiempo(i);
      /* en color mientras se construye, cuando pasa la luz y en la vista de frente */
      var foco = Math.max(f, ti < 1 ? 1 - suave(.7, 1, ti) : limitar(1.4 - Math.abs(cursor - i + .5) * 2.8)), viva = .32 + .68 * foco;
      color = mezcla(MONO, color, foco);
      camino([s1, e1, e2, s2], true); x.fillStyle = rgba(color, .26 * viva); x.fill();
      encender([s1, e1], color, .95 * viva); encender([s2, e2], color, .95 * viva); encender([e1, e2], color, .95 * viva);
    });

    /* La luz que viaja por lo ya construido */
    var parcial = cursor - Math.floor(cursor);
    if (cursor > 0 && parcial > .02 && parcial < .98 && obra >= Math.ceil(cursor) + 1) {
      var q0 = cubos[Math.floor(cursor)], q1 = cubos[Math.ceil(cursor)], tono = mezcla(q0.color, q1.color, parcial);
      var lz = P(q0.a + .5 + (q1.a - q0.a) * parcial, q0.b + .5 + (q1.b - q0.b) * parcial), rz = L * .55;
      var gz = x.createRadialGradient(lz[0], lz[1], 0, lz[0], lz[1], rz);
      gz.addColorStop(0, 'rgba(255,255,255,.9)'); gz.addColorStop(.18, rgba(mezcla(tono, BLANCO, .3), .7)); gz.addColorStop(1, rgba(tono, 0));
      x.fillStyle = gz; x.fillRect(lz[0] - rz, lz[1] - rz, rz * 2, rz * 2);
    }

    /* Cubos, de atrás hacia adelante. Antes de su turno no hay nada: solo la retícula */
    orden.forEach(function (i) {
      var c = cubos[i], t = tiempo(i), marca = parte(CUADRO, t);
      if (!marca) return;
      /* foco: 1 en la etapa seleccionada (o la que se construye), 0 en las demás; de frente, todas */
      var foco = Math.max(f, t < 1 ? 1 - suave(.85, 1, t) : 0, suave(0, 1, 1 - Math.abs(cursor - i)), .6 * (c.sobre = (c.sobre || 0) + ((apunta === i ? 1 : 0) - (c.sobre || 0)) * hacia(.09))), color = mezcla(MONO, c.color, foco);
      var h = ALTO * parte(SUBE, t), luz = Math.min(1, TENUE + (1 - TENUE) * foco);
      var A = c.a, B = c.b, piso = [P(A, B), P(A + 1, B), P(A + 1, B + 1), P(A, B + 1)], tapa = [P(A, B, h), P(A + 1, B, h), P(A + 1, B + 1, h), P(A, B + 1, h)];
      c.caras = [tapa].concat([0, 1, 2, 3].map(function (e) { var s = (e + 1) % 4; return [tapa[s], tapa[e], piso[e], piso[s]]; }));
      var medio = P(A + .5, B + .5, h), pinta = parte(PINTA, t), cubre = parte(TAPA, t), sello = parte(SELLO, t);

      /* Halo en el piso */
      var m = P(A + .5, B + .5), R = L * 1.7, halo = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], R);
      halo.addColorStop(0, rgba(color, .32 * foco * marca)); halo.addColorStop(1, rgba(color, 0));
      x.fillStyle = halo; x.fillRect(m[0] - R, m[1] - R, R * 2, R * 2);

      /* 1. El cuadrado se enciende: la luz lo recorre por los dos lados a la vez */
      if (cubre < 1) {
        var j = 0, ini = 0, llega = i ? cubos[i - 1] : { a: A, b: B - 1 }, vecino = [llega.a - A, llega.b - B];
        ini = vecino[0] < 0 ? 0 : vecino[0] > 0 ? 2 : vecino[1] < 0 ? 1 : 3; /* esquina por la que llega el puente */
        var g = function (d) { return piso[(ini + d + 8) % 4]; }, u1 = Math.min(1, marca * 2), u2 = Math.max(0, marca * 2 - 1);
        var ida = [g(0), entre(g(0), g(1), u1)], vuelta = [g(0), entre(g(0), g(-1), u1)];
        if (u2) { ida.push(entre(g(1), g(2), u2)); vuelta.push(entre(g(-1), g(-2), u2)); }
        encender(ida, color, 1 - cubre); encender(vuelta, color, 1 - cubre);
        x.fillStyle = rgba(color, .2 * marca * (1 - cubre)); camino(piso, true); x.fill();
        /* 2. Sube como cubo de líneas */
        if (h) {
          for (j = 0; j < 4; j++) encender([piso[j], tapa[j]], color, .9 * (1 - cubre));
          encender(tapa.concat([tapa[0]]), color, 1 - cubre);
        }
      }

      /* 3. Se pinta: los costados de abajo hacia arriba y después la tapa */
      var borde = rgba(mezcla(color, BLANCO, .45), .3 + .6 * luz);
      if (pinta) {
        /* solo los costados que miran hacia el visitante; cada uno con su luz */
        [.36, .3, .5, .42].forEach(function (tinte, e) {
          var s = (e + 1) % 4, q = [tapa[s], tapa[e], piso[e], piso[s]], area = 0;
          q.forEach(function (p, k) { var w = q[(k + 1) % 4]; area += p[0] * w[1] - w[0] * p[1]; });
          if (area < 1) return;
          var ys = q.map(function (p) { return p[1]; }), gr = x.createLinearGradient(0, Math.min.apply(0, ys), 0, Math.max.apply(0, ys));
          gr.addColorStop(0, rgba(mezcla(NOCHE, color, tinte * (.35 + .95 * luz)), 1)); gr.addColorStop(1, rgba(mezcla(NOCHE, color, tinte * .3), 1));
          camino([entre(q[3], q[0], pinta), entre(q[2], q[1], pinta), q[2], q[3]], true); x.fillStyle = gr; x.fill(); x.strokeStyle = borde; x.stroke();
        });
      }
      if (cubre) {
        x.globalAlpha = giro * cubre;
        var brillo = x.createRadialGradient(medio[0], medio[1], 0, medio[0], medio[1], L * .8);
        brillo.addColorStop(0, rgba(mezcla(NOCHE, color, .3 + .7 * luz), 1)); brillo.addColorStop(1, rgba(mezcla(NOCHE, color, .2 + .38 * luz), 1));
        camino(tapa, true); x.fillStyle = brillo; x.fill();
        if (c.sobre > .01) { x.fillStyle = 'rgba(255,255,255,' + .16 * c.sobre + ')'; x.fill(); } /* bajo el mouse */
        x.strokeStyle = borde; x.stroke();
      }
      /* 4. El ícono cae sobre la tapa y queda estampado, con un destello */
      if (sello) {
        var golpe = suave(.6, 1, sello) * (1 - suave(SELLO[1] - .02, 1, t));
        if (golpe) { x.globalAlpha = giro * golpe * .4; x.fillStyle = '#fff'; camino(tapa, true); x.fill(); }
        var z = h + (1 - sello) * .7, lee = suave(.55, 1, frente); /* de frente, el ícono sube y deja espacio al nombre */
        var mide = .6 - .14 * lee, u = mide / 24, ia = A + (1 - mide) / 2, ib = B + .2 - .03 * lee, o = P(ia, ib, z), ea = P(ia + 1, ib, z), eb = P(ia, ib + 1, z);
        x.globalAlpha = giro * sello;
        x.save();
        x.transform((ea[0] - o[0]) * u, (ea[1] - o[1]) * u, (eb[0] - o[0]) * u, (eb[1] - o[1]) * u, o[0], o[1]);
        x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,255,255,' + (.35 + .6 * luz) + ')';
        c.icono.forEach(function (p) { x.stroke(p); });
        x.restore();
        if (lee) {
          var cuerpo = Math.max(9 * escala, L * .09), pie = P(A + .5, B + .8, z);
          x.font = '600 ' + cuerpo + 'px ' + letra; x.textAlign = 'center'; x.textBaseline = 'middle';
          var cabe = Math.min(1, L * .9 / x.measureText('Evoluciona').width); /* el más largo manda, para que todos midan igual */
          if (cabe < 1) x.font = '600 ' + cuerpo * cabe + 'px ' + letra;
          x.globalAlpha = giro * lee; x.fillStyle = '#fff'; x.fillText(c.nombre, pie[0], pie[1]);
        }
      }
      x.globalAlpha = giro;
    });
    x.globalAlpha = 1;
  }

  /* ---------- Mouse: mueve el 3D del tablero de frente e ilumina el cubo que tiene debajo ---------- */
  escena.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    raton = [e.clientX, e.clientY];
    var r = lienzo.getBoundingClientRect(), h = ((e.clientX - r.left) / W * 2 - 1) * 1.3, v = ((e.clientY - r.top) / H * 2 - 1) * 1.3;
    var largo = Math.max(1, Math.hypot(h, v));
    mira = [h / largo, v / largo];
  });
  escena.addEventListener('pointerleave', function () { mira = [0, 0]; raton = null; });
  /* Un clic (o un toque) en un cubo ya construido lleva a su etapa */
  escena.addEventListener('click', function (e) {
    var i = cuboEn(e.clientX, e.clientY);
    if (i >= 0 && i !== activa) irA(i);
  });

  /* ---------- Zoom del visitante: pellizco en pantalla táctil o en trackpad ---------- */
  function alejar() { meta.z = 1; meta.x = meta.y = 0; }
  /* Acerca alrededor del punto (px, py) de la pantalla; dx, dy: lo que se arrastró */
  function acercar(z, px, py, dx, dy) {
    var r = lienzo.getBoundingClientRect(), fx = px - r.left - mx, fy = py - r.top - my, antes = meta.z;
    meta.z = Math.min(ZOOM, Math.max(1, z));
    if (meta.z < 1.02) return alejar();
    var tope = (meta.z - 1) * lado * 4, poner = function (f, o, d) { return Math.min(tope, Math.max(-tope, f - (f - o) * meta.z / antes + d)); };
    meta.x = poner(fx, meta.x, dx || 0); meta.y = poner(fy, meta.y, dy || 0);
  }
  var pinza = null;
  function leer(e) {
    var p = e.touches[0], q = e.touches[1];
    return { d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY) || 1, x: (p.clientX + q.clientX) / 2, y: (p.clientY + q.clientY) / 2 };
  }
  escena.addEventListener('touchstart', function (e) { pinza = e.touches.length === 2 ? leer(e) : null; }, { passive: true });
  escena.addEventListener('touchmove', function (e) {
    if (!pinza || e.touches.length !== 2) return;
    if (e.cancelable) e.preventDefault();
    var p = leer(e);
    acercar(meta.z * p.d / pinza.d, p.x, p.y, p.x - pinza.x, p.y - pinza.y);
    pinza = p;
  }, { passive: false });
  ['touchend', 'touchcancel'].forEach(function (t) { escena.addEventListener(t, function () { pinza = null; }, { passive: true }); });
  /* trackpad: el navegador avisa el pellizco como rueda con ctrl; Safari, con eventos gesture */
  escena.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault(); acercar(meta.z * Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) * .012), e.clientX, e.clientY);
  }, { passive: false });
  var base = 1;
  escena.addEventListener('gesturestart', function (e) { e.preventDefault(); base = meta.z; });
  escena.addEventListener('gesturechange', function (e) { e.preventDefault(); if (!pinza) acercar(base * e.scale, e.clientX, e.clientY); });

  /* Solo se dibuja mientras la sección está a la vista */
  var pedido = 0, visible = false, antes = 0;
  function cuadro(ms) {
    var dt = Math.min(.05, Math.max(0, (ms - antes) / 1000)); antes = ms;
    dibujar(dt);
    pedido = visible ? requestAnimationFrame(cuadro) : 0;
  }
  medir();
  C.porPasos(guia);
  activar(-1); mostrar(-1); addEventListener('resize', medir); addEventListener('load', medir);
  new IntersectionObserver(function (e) {
    var antesVisible = visible; visible = e[e.length - 1].isIntersecting;
    /* llegando desde abajo, o si ya se vio el recorrido, está todo construido, con la luz en la primera etapa */
    if (visible && !antesVisible && (lugar() > n || C.visto('proceso'))) { obra = alcance = n; cursor = frente = 0; activa = -2; guia.vuelta = lugar() > n; }
    if (visible && !pedido) pedido = requestAnimationFrame(cuadro);
  }).observe(escena);
})();
