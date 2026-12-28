/* Continuum · Partners: un anillo de placas paradas que gira de a un partner y se detiene. Se carga después de home.js.
   La placa que queda adelante a la derecha se levanta y su cuadro se marca en la franja de abajo.
   Pasar el mouse (o tocar) un cuadro trae su placa adelante. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$;

  /* ---------- Ajustes ---------- */
  var VUELTAS = 2;        /* veces que se repiten los seis partners en el anillo */
  var RADIO = 1.08;       /* del centro del anillo al centro de cada placa, en lados de placa */
  var FRENTE = 57;        /* ángulo donde queda la placa elegida (0 = derecha, 90 = al frente, de canto) */
  var GIRA = 1.1;         /* segundos que tarda en pasar a la siguiente */
  var PAUSA = 1.5;        /* segundos detenido entre un giro y otro */
  var ENTRA = 1.8;        /* segundos de la entrada: el anillo se abre girando */

  var anillo = $('.anillo'), rueda = $('.anillo_rueda'), cuadros = $$('.partner');
  if (!anillo) return;
  var base = $$('.placa', rueda), n = base.length, total = n * VUELTAS, paso = 360 / total;

  /* Cada placa pasa a ser un bloque: dos caras con el logo y tres cantos */
  base.forEach(function (p) {
    var logo = $('.placa_logo', p), caras = [0, 1].map(function () {
      var c = document.createElement('div'); c.className = 'placa_cara'; c.appendChild(logo.cloneNode()); return c;
    });
    p.textContent = '';
    caras.forEach(function (c) { p.appendChild(c); });
    ['is-lado is-fuera', 'is-lado is-dentro', 'is-techo'].forEach(function (k) {
      var c = document.createElement('div'); c.className = 'placa_canto ' + k; p.appendChild(c);
    });
  });
  for (var v = 1; v < VUELTAS; v++) base.forEach(function (p) { rueda.appendChild(p.cloneNode(true)); });
  var placas = $$('.placa', rueda);

  var lugar = 0, desde = 0, destino = 0, inicio = 0, dura = GIRA; /* lugar: qué placa está adelante; crece sin volver a cero */
  var abre = C.quieto ? 1 : 0, nace = 0, ve = false, encima = false, cuadro = 0, espera = 0;
  var suave = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var sale = function (t) { return 1 - Math.pow(1 - t, 3); };

  function pintar() {
    var giro = (1 - abre) * -150;
    placas.forEach(function (p, i) {
      var a = FRENTE + (i - lugar) * paso + giro;
      var lejos = Math.abs(((i - lugar) % total + total * 1.5) % total - total / 2); /* placas de distancia a la elegida */
      var alza = Math.max(0, 1 - lejos) * abre, r = RADIO * (.25 + .75 * abre) + .2 * alza;
      p.style.transform = 'rotateY(' + (-a).toFixed(2) + 'deg) translate3d(calc(var(--p)*' + r.toFixed(3) + '),calc(var(--p)*' + (-.16 * alza + (1 - abre) * .5).toFixed(3) + '),0) scale(' + (.4 + .6 * abre).toFixed(3) + ')';
      p.style.setProperty('--sombra', ((1 - Math.abs(Math.cos(a * Math.PI / 180))) * .22 * (1 - alza * .7)).toFixed(3));
    });
    rueda.style.opacity = Math.min(1, abre * 2.5);
  }
  function marcar() {
    var k = ((Math.round(destino) % n) + n) % n;
    cuadros.forEach(function (c, i) { c.classList.toggle('es-activo', i === k); });
  }
  function dibujar(t) {
    cuadro = 0;
    if (nace) { abre = sale(Math.min(1, (t - nace) / 1000 / ENTRA)); if (abre === 1) nace = 0; }
    if (lugar !== destino) { var q = Math.min(1, Math.max(0, (t - inicio) / 1000 / dura)); lugar = q === 1 ? destino : desde + (destino - desde) * suave(q); }
    pintar();
    if (nace || lugar !== destino) seguir(); else programar();
  }
  function seguir() { if (!cuadro) cuadro = requestAnimationFrame(dibujar); }
  function ir(k) {
    if (k === destino) return;
    clearTimeout(espera);
    desde = lugar; destino = k; inicio = performance.now(); dura = GIRA * Math.min(1.5, .75 + Math.abs(destino - desde) * .25);
    marcar();
    if (C.quieto) { lugar = destino; pintar(); } else seguir();
  }
  function programar() {
    clearTimeout(espera);
    if (ve && !encima && !C.quieto) espera = setTimeout(function () { ir(destino + 1); }, PAUSA * 1000);
  }
  function traer(i) { /* al partner i, por el lado más corto */
    var d = ((i - Math.round(destino)) % n + n) % n;
    ir(destino + (d > n / 2 ? d - n : d));
  }
  cuadros.forEach(function (c, i) {
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { encima = true; clearTimeout(espera); traer(i); } });
    c.addEventListener('pointerleave', function () { if (encima) { encima = false; if (lugar === destino) programar(); } });
    c.addEventListener('click', function () { traer(i); });
  });

  pintar(); rueda.classList.add('es-lista');
  if (C.quieto) marcar();
  /* Solo se mueve mientras se ve */
  new IntersectionObserver(function (es) {
    ve = es[es.length - 1].isIntersecting;
    if (!ve) return clearTimeout(espera);
    if (C.quieto) return;
    if (abre === 0 && !nace) { nace = performance.now(); marcar(); seguir(); } else if (!cuadro) programar();
  }, { threshold: .35 }).observe(anillo);
})();
