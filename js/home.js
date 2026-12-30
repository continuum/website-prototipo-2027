/* Continuum · Home — comportamiento propio de la maqueta: menú, métricas, casos y proceso.
   En Webflow: Page Settings > Before </body>. Sin dependencias. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alto = function () { return window.innerHeight || 800; };
  /* Cuánto creció la página en pantallas grandes (1 = tamaño normal) */
  var escala = function () { return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; };

  /* Al entrar o recargar se parte siempre desde arriba, para que se vea la animación inicial: el navegador
     recordaría el scroll y se la saltaría. Con "atrás", o con un enlace a una sección, se respeta el lugar. */
  var viaje = (performance.getEntriesByType('navigation')[0] || {}).type;
  if (viaje !== 'back_forward' && !location.hash) {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    addEventListener('pagehide', function () { history.scrollRestoration = 'auto'; });
  }

  /* Una sola escucha de scroll/resize para toda la página */
  var tareas = [], pedido = 0;
  function correr() { pedido = 0; tareas.forEach(function (f) { f(); }); }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(correr); }
  function alScroll(f) { tareas.push(f); f(); }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  /* Entrada del hero. La usan efectos.js y hero.js */
  var entrada = {
    /* Al cargar, en segundos */
    trazo: 3,           /* lo que tarda en dibujarse la retícula; mover el mouse la acelera */
    logo: 2.6,          /* aparece el logo; el menú lleva su propio reloj, sin mirar el mouse */
    opciones: 3.2,      /* aparecen las opciones del menú, una tras otra */
    pausa: 1.3,         /* con la retícula lista, espera antes de que la animación parta sola */
    recorrido: 6,       /* lo que dura la animación si nadie toca el scroll */
    espera: 1,          /* al terminar, tiempo sin actividad para que aparezca la flecha */
    /* Con el scroll, en pantallas */
    inicio: .03,        /* aparece el texto y la retícula empieza a girar */
    texto: [.08, .80],  /* se rellena el texto */
    giro: [.06, .86],   /* la retícula se inclina a isométrica */
    final: .84,         /* aparece el botón y los cubos responden al mouse */
  };
  /* La entrada ocurre una sola vez por carga. Al completarse queda armada (nunca retrocede) y efectos.js quita su tramo
     de scroll: el tope de la página pasa a ser el hero ya armado. Todo lo del hero mira avance(), no scrollY. */
  var PISO = entrada.final + .06, hecho = false, recorte = 0;
  function avance() {
    var s = scrollY / alto() + recorte;
    if (s >= PISO - .005) hecho = true;
    return hecho ? Math.max(PISO, s) : s;
  }
  function armada() { avance(); return hecho; }
  function recortar() { hecho = true; recorte = PISO; document.documentElement.classList.add('es-armada'); }
  function recortada() { return recorte > 0; }
  if (viaje === 'back_forward' && !quieto) recortar(); /* al volver con "atrás" ya se vio */
  window.Continuum = { piso: PISO, avance: avance, armada: armada, recortar: recortar, recortada: recortada, $: $, $$: $$, quieto: quieto, alto: alto, escala: escala, alScroll: alScroll, entrada: entrada };

  /* PROVISORIO: los enlaces "#" aún no tienen página; así no saltan al inicio.
     Borrar este bloque al migrar, cuando tengan destino real. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a && !a.hasAttribute('data-inicio')) e.preventDefault();
  });

  /* ---------- Cabecera ---------- */
  var cabecera = $('.cabecera'), rieles = $('.rieles'), clientes = $('.clientes') || $('.entrada') || $('.seccion'); /* en las páginas internas, la primera sección clara */
  alScroll(function () {
    cabecera.classList.toggle('es-fija', scrollY > 4 || recorte > 0);
    var p = Math.min(1, Math.max(0, (alto() - clientes.getBoundingClientRect().top) / (alto() * 0.55)));
    rieles.style.opacity = (0.28 + p * 0.72).toFixed(3);
  });

  /* ---------- Menú de escritorio ---------- */
  var panel = $('.menu'), interior = $('.cabecera_interior'), enlaces = $$('.nav_enlace'), luz = $('.nav_luz');
  var abierto = '', espera = 0;
  /* El destello sigue al cursor por las opciones; dentro de un menú se queda fijo bajo la opción abierta */
  function iluminar(x) {
    luz.style.transform = 'translateX(' + Math.round(x - interior.getBoundingClientRect().left) + 'px)';
    luz.classList.add('es-visible');
  }
  function fijarLuz() {
    var r = enlaces.find(function (b) { return b.dataset.menu === abierto; }).getBoundingClientRect();
    iluminar(r.left + r.width / 2);
  }
  function abrir(k) {
    clearTimeout(espera);
    if (k === abierto) return;
    abierto = k;
    if (k) { panel.classList.remove('is-que', 'is-cono', 'is-nos'); panel.classList.add('is-' + k); }
    panel.classList.toggle('es-abierto', !!k);
    enlaces.forEach(function (b) { if (b.dataset.menu) b.setAttribute('aria-expanded', String(b.dataset.menu === k)); });
    if (k) fijarLuz(); else luz.classList.remove('es-visible');
  }
  enlaces.forEach(function (b) {
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') abrir(b.dataset.menu); });
    if (b.dataset.menu) b.addEventListener('click', function (e) {
      /* con mouse ya se abrió al pasar por encima; con teclado o dedo, alterna */
      if (e.detail && matchMedia('(hover: hover)').matches) return abrir(b.dataset.menu);
      abrir(abierto === b.dataset.menu ? '' : b.dataset.menu);
    });
  });
  interior.addEventListener('pointerenter', function () { clearTimeout(espera); });
  interior.addEventListener('pointerleave', function () { clearTimeout(espera); espera = setTimeout(function () { abrir(''); }, 160); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav_enlaces')) abrir(''); });
  $('.nav_enlaces').addEventListener('focusout', function (e) { if (e.relatedTarget && !this.contains(e.relatedTarget)) abrir(''); });
  $('.nav_enlaces').addEventListener('pointermove', function (e) {
    if (abierto && !e.target.closest('.nav_enlace')) fijarLuz(); else iluminar(e.clientX);
  });
  $('.nav_enlaces').addEventListener('pointerleave', function () { if (abierto) fijarLuz(); else luz.classList.remove('es-visible'); });

  /* ---------- Menú móvil ---------- */
  var movil = $('.movil'), hamb = $('.nav_hamburguesa');
  function alternarMovil(v) {
    movil.classList.toggle('es-abierto', v);
    hamb.setAttribute('aria-expanded', String(v));
    hamb.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
  }
  hamb.addEventListener('click', function () { alternarMovil(hamb.getAttribute('aria-expanded') !== 'true'); });
  $$('button.movil_boton').forEach(function (b, _, todos) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('aria-expanded') !== 'true';
      todos.forEach(function (o) { o.setAttribute('aria-expanded', String(o === b && v)); });
    });
  });
  movil.addEventListener('click', function (e) { if (e.target.closest('a')) alternarMovil(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (abierto) { var b = enlaces.find(function (x) { return x.dataset.menu === abierto; }); abrir(''); b.focus(); }
    if (movil.classList.contains('es-abierto')) { alternarMovil(false); hamb.focus(); }
  });

  /* ---------- Brillos que siguen al cursor ---------- */
  $$('[data-brillo], .metricas').forEach(function (s) {
    s.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = s.getBoundingClientRect(), x = Math.round(e.clientX - r.left), y = Math.round(e.clientY - r.top);
      s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px');
      s.style.setProperty('--x2', Math.round(r.width - x) + 'px'); s.style.setProperty('--y2', Math.round(r.height - y) + 'px');
    });
  });

  /* ---------- Lo que aparece al entrar en pantalla ---------- */
  var mirar = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('es-visible'); mirar.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('.metricas, [data-aparecer]').forEach(function (el) { mirar.observe(el); });

  /* ---------- Un gesto, un paso (Casos, Qué hacemos y Cómo trabajamos) ----------
     Dentro de la zona, la rueda, el dedo y el teclado no arrastran: cada gesto pasa al paso siguiente o al anterior y queda calzado.
     En los extremos el scroll sigue normal, hacia la sección de arriba o la de abajo.
     De vuelta desde abajo no se repite el recorrido: apenas la zona sale de pantalla queda en su primer paso, y al volver a ella
     el scroll se salta el resto. Así basta un gesto más para seguir hacia arriba.
     o: zona (elemento), ultimo (índice), cola (pausa después del último, en pasos), lugar() posición del scroll en pasos (0 = primero), destino() paso al que va,
        ocupado() si se está moviendo solo, ir(i), respiro (ms mínimos entre pasos), margen (tolerancia, en pasos),
        asoma: parte de la pantalla que la zona aún puede ocupar cuando ya se da por pasada (0 si no se indica),
        primero() salta al primer paso sin recorrido. porPasos mantiene o.vuelta: true mientras se debe mostrar el primer paso,
        nombre: con qué nombre se recuerda, altura(d): posición de la página para el paso d.
     El recorrido paso a paso es solo para la primera bajada. Una vez visto completo, se recuerda en el navegador (localStorage) y desde
     ahí manda el imán (más abajo), que va de sección en sección. Mientras se sale de una zona, o.queda es el paso que se sigue
     mostrando (-1 si no aplica). Para verlo de nuevo, abrir la página con ?recorrido=1 */
  var LLAVE = 'continuum-recorridos', vistos = {};
  try {
    if (/[?&]recorrido=1/.test(location.search)) localStorage.removeItem(LLAVE);
    vistos = JSON.parse(localStorage.getItem(LLAVE)) || {};
  } catch (e) { vistos = {}; }
  function visto(nombre) { return !!vistos[nombre]; }
  function recordar(nombre) {
    if (vistos[nombre]) return;
    vistos[nombre] = 1;
    try { localStorage.setItem(LLAVE, JSON.stringify(vistos)); } catch (e) { /* sin permiso para guardar: vale solo para esta carga */ }
  }
  window.Continuum.visto = visto;
  var zonas = [], hastaViaje = 0; /* hastaViaje: hasta cuándo el imán está moviendo la página */
  function viajando() { return performance.now() < hastaViaje; }
  var resto = { t: -1e4 }; /* la inercia del gesto con que se salió de una zona: la siguiente no la toma como un gesto nuevo */
  function porPasos(o) {
    o.queda = -1; o.tope = o.ultimo + o.cola; o.regresar = regresar; zonas.push(o);
    var rueda = { t: -1e4, paso: -1e4, delta: 0, firme: 0, suelto: true };
    var antes = o.lugar(), quietud = 0, dedo = null, tocando = false, empuje = 0, puerta = -1;
    var dentro = function (d) { return d > -o.margen && d < o.ultimo + o.margen; };
    var tope = o.tope, INERCIA = 2500; /* ms que puede durar el envión de la rueda o del dedo */
    function mirarVuelta(d) {
      if (d < 0) o.vuelta = false;
      else if (d > tope && o.zona.getBoundingClientRect().bottom <= innerHeight * (o.asoma || 0)) o.vuelta = true;
      if (d < 0 || o.vuelta) o.queda = -1;
    }
    function avanzar(sentido) {
      var i = o.destino() + sentido;
      if (i >= o.ultimo) recordar(o.nombre);
      o.ir(i);
    }
    function regresar() {
      /* la inercia del gesto no sigue de largo, pero uno nuevo sirve casi de inmediato */
      rueda.paso = performance.now() - o.respiro + 300; rueda.suelto = false;
      o.vuelta = false; puerta = -1; o.primero(); antes = o.lugar();
    }
    mirarVuelta(antes); addEventListener('load', function () { mirarVuelta(o.lugar()); });
    var puede = function (sentido) { return sentido > 0 ? o.destino() < o.ultimo : o.destino() > 0; };
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var ahora = performance.now(), fuerza = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), sentido = e.deltaY > 0 ? 1 : -1;
      if (resto.t > rueda.t) { rueda.t = resto.t; rueda.sentido = resto.sentido; rueda.delta = resto.delta; rueda.suelto = false; rueda.firme = 0; }
      /* gesto nuevo: hubo una pausa, cambió de sentido, o la rueda sigue girando con la misma fuerza (la inercia, en cambio, decae) */
      if (ahora - rueda.t > 150 || sentido !== rueda.sentido) { rueda.suelto = true; rueda.firme = 0; }
      rueda.firme = fuerza >= rueda.delta && fuerza > 30 ? rueda.firme + 1 : 0;
      if (ahora - rueda.paso < o.respiro) rueda.firme = 0; else if (rueda.firme >= 3) rueda.suelto = true;
      rueda.t = ahora; rueda.delta = fuerza; rueda.sentido = sentido; empuje = ahora + 700;
      if (!dentro(o.lugar())) { rueda.suelto = false; return; }
      var listo = rueda.suelto && ahora - rueda.paso > o.respiro;
      if (listo && !puede(sentido)) { if (sentido > 0) recordar(o.nombre); return; } /* extremo: sigue el scroll normal */
      e.preventDefault(); e.stopImmediatePropagation();
      if (!listo) return;
      rueda.suelto = false; rueda.firme = 0; rueda.paso = ahora;
      avanzar(sentido);
    }, { passive: false, capture: true });
    /* teclado: flechas, espacio y avance de página también pasan un paso por vez */
    addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest && e.target.closest(e.key === ' ' ? 'a,button,input,textarea,select' : 'input,textarea,select')) return;
      var sentido = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!sentido) return;
      var ahora = performance.now();
      empuje = ahora + 700;
      if (!dentro(o.lugar())) return;
      if (ahora - rueda.paso <= o.respiro) return e.preventDefault();
      if (!puede(sentido)) return; /* extremo: sigue el scroll normal */
      e.preventDefault(); rueda.paso = ahora; avanzar(sentido);
    });
    addEventListener('click', function () { empuje = 0; }, true); /* un enlace del menú puede cruzar la zona sin frenar */

    /* si recién entró a la zona, el paso en que debe detenerse: el primero viniendo de arriba, el último viniendo de abajo */
    function entrando(d) { return d < 0 || d > o.ultimo ? -1 : antes < 0 ? 0 : antes > o.ultimo ? (o.queda >= 0 ? o.queda : o.ultimo) : -1; }
    addEventListener('scroll', function () {
      var d = o.lugar(), ahora = performance.now(), entra = entrando(d);
      mirarVuelta(d);
      if (viajando()) { antes = d; puerta = -1; clearTimeout(quietud); return; }
      if (o.vuelta && d <= tope) {
        antes = d; clearTimeout(quietud);
        /* también cuando se llega con la inercia de un gesto anterior; con la barra de scroll o un enlace, al quedar quieto */
        if (!tocando && empuje && ahora < empuje + INERCIA) regresar(); else quietud = setTimeout(acomodar, 200);
        return;
      }
      if (entra >= 0 && !o.ocupado()) {
        if (tocando) puerta = entra; /* con el dedo puesto no se puede frenar: se acomoda al soltarlo */
        else if (ahora < empuje) { rueda.paso = ahora; rueda.suelto = false; o.ir(entra); }
      }
      if (d < 0 || d > o.ultimo) puerta = -1;
      antes = d;
      /* con la barra de scroll o la inercia del dedo: al quedar quieto, se acomoda en el paso que corresponde */
      clearTimeout(quietud); quietud = setTimeout(acomodar, 200);
    }, { passive: true });
    function acomodar() {
      clearTimeout(quietud);
      if (viajando()) return;
      if (!tocando && o.vuelta && o.lugar() >= 0 && o.lugar() <= tope) return regresar();
      if (tocando || o.ocupado()) { quietud = setTimeout(acomodar, 200); return; }
      var d = o.lugar(), a = puerta >= 0 ? puerta : Math.round(d);
      puerta = -1;
      if (d > o.margen && d < o.ultimo && Math.abs(d - a) > o.margen) o.ir(a);
    }

    o.zona.setAttribute('data-lenis-prevent-touch', ''); /* si no, Lenis corta el paso mientras el dedo sigue en la pantalla */
    addEventListener('touchstart', function () { tocando = true; }, { passive: true });
    o.zona.addEventListener('touchstart', function (e) { dedo = e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, sentido: 0, paso: false }; }, { passive: true });
    o.zona.addEventListener('touchmove', function (e) {
      if (!dedo || e.touches.length > 1) return;
      var dx = dedo.x - e.touches[0].clientX, dy = dedo.y - e.touches[0].clientY;
      if (!dedo.sentido) {
        if (!dy || Math.abs(dx) > Math.abs(dy) || !dentro(o.lugar())) return;
        if (!puede(dy > 0 ? 1 : -1)) { dedo.sentido = 2; return; } /* extremo: sigue el scroll normal */
        dedo.sentido = dy > 0 ? 1 : -1;
      }
      if (dedo.sentido === 2) return;
      if (e.cancelable) e.preventDefault();
      if (!dedo.paso && dy * dedo.sentido > 28) { dedo.paso = true; avanzar(dedo.sentido); }
    }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (t) {
      addEventListener(t, function (e) {
        tocando = e.touches.length > 0; dedo = null; empuje = performance.now() + 1500;
        if (viajando()) return;
        var d = o.lugar(), entra = entrando(d); /* por si el aviso de scroll aún no llega */
        if (entra >= 0 && !o.ocupado()) { puerta = entra; antes = d; }
        if ((puerta >= 0 || (o.vuelta && d <= tope)) && !tocando) { clearTimeout(quietud); quietud = setTimeout(acomodar, 30); } /* después de que Lenis procese el mismo toque */
      }, { passive: true });
    });
  }
  window.Continuum.porPasos = porPasos;

  if (!$('.casos')) return; /* lo que sigue es solo de la Home */

  /* ---------- Imán: después de la primera bajada, la página va de sección en sección ----------
     Cada sección tiene una parada en su comienzo. Hacia arriba, un gesto vuelve siempre al comienzo de la sección o, si ya está ahí,
     al de la anterior. Hacia abajo, la primera vez se pasa por todas las animaciones; en las secciones ya vistas, un gesto lleva a la
     siguiente. Dentro de una sección más alta que la pantalla el scroll es libre, y al salirse de ella el imán la acomoda.
     Va antes que las zonas porPasos: lo que no le toca, sigue hacia ellas o al scroll normal. */
  var iman = (function () {
    if (quieto) return null;
    var SUBE = [.75, 1.05], BAJA = [.85, 1.25]; /* segundos por tramo: el más corto y el más largo */
    var REBOTE = .7;                            /* cuánto se pasa el resorte al subir (0 = nada) */
    var RESPIRO = 650, HOLGURA = 6;             /* ms mínimos entre gestos seguidos; tolerancia en px */
    var resorte = function (t) { var u = t - 1; return 1 + (REBOTE + 1) * u * u * u + REBOTE * u * u; };
    var parejo = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; };
    var hero = $('.hero'), frente = $('.clientes_frente'), pista = $('.casos_recorrido'), sueltas = $$('main > section').filter(function (x) { return x !== hero && x !== clientes; });
    var rueda = { t: -1e4, paso: -1e4, delta: 0, firme: 0, libre: false }, sentidoFinal = 1, origen = -1, empuje = 0, tocando = false, dedo = null, quietud = 0;

    function zonaDe(nombre, seccion) {
      return zonas.filter(function (o) { return (nombre ? o.nombre === nombre : seccion.contains(o.zona)) && (!o.fija || o.fija()); })[0];
    }
    /* y: comienzo; fin: hasta dónde el scroll es libre (igual a y si la sección cabe en la pantalla); zona: si va paso a paso */
    function paradas() {
      var y = scrollY, H = alto(), max = document.documentElement.scrollHeight - innerHeight, lista = [];
      var poner = function (nombre, a, b, zona) { a = Math.min(max, Math.max(0, a)); b = Math.min(max, b); lista.push({ nombre: nombre, y: a, fin: b - a > H * .08 ? b : a, zona: zona }); };
      poner('hero', recorte > 0 ? 0 : H * PISO, 0);
      var fijo = pista.getBoundingClientRect().top + y, casos = zonaDe('casos');
      /* Clientes para con su título a la vista; si le falta mucho para caber en la pantalla, el resto se recorre */
      var falta = cabecera.offsetHeight - (parseFloat(frente.style.getPropertyValue('--tope')) || 0);
      falta = Math.max(0, falta); poner('clientes', fijo - falta, falta > H * .25 ? fijo : 0);
      if (casos) poner('casos', casos.altura(0), 0, casos);
      sueltas.forEach(function (x, i) {
        var z = zonaDe('', x), c = x.getBoundingClientRect();
        if (z) poner(z.nombre, z.altura(0), 0, z); else poner(x.id || 'seccion-' + i, c.top + y + 2, i === sueltas.length - 1 ? max : c.bottom + y - H);
      });
      return lista;
    }
    function enCurso(lista) { var k = 0; lista.forEach(function (p, i) { if (p.y <= scrollY + HOLGURA) k = i; }); return k; }
    /* sigue dentro de la sección: en su comienzo, en su parte libre o en uno de los pasos de su zona */
    function adentro(p) { return scrollY <= (p.zona ? p.zona.altura(p.zona.tope) : p.fin) + HOLGURA; }

    /* Qué hacer con un gesto: una función, o nada si le toca al scroll normal o a la zona */
    function decidir(sentido) {
      if (!recorte) return null; /* la entrada del hero lleva su propio scroll */
      var lista = paradas(), k = enCurso(lista), p = lista[k], z = p.zona, y = scrollY;
      if (sentido > 0) {
        if (!visto(p.nombre) || !lista[k + 1]) return null;
        /* sección más alta que la pantalla: si falta poco se muestra su final; si falta mucho, scroll libre */
        if (!z && y < p.fin - HOLGURA) return p.fin - y < alto() * .6 ? function () { viajar({ y: p.fin }, 1); } : null;
        if (z && z.ocupado()) return function () {};
        return function () { viajar(lista[k + 1], 1, z); };
      }
      if (!adentro(p)) return function () { viajar(p, -1); };
      if (z && z.nombre !== 'casos' && z.destino() > 0) return function () { z.ir(0); };
      if (!z && y - p.y > alto() * .6) return null;
      if (!z && y > p.y + HOLGURA) return function () { viajar(p, -1); };
      if (!k) return null;
      return function () { viajar(lista[k - 1], -1, z); };
    }
    function viajar(p, sentido, sale) {
      var z = p.zona, y = p.y, tiempos = sentido > 0 ? BAJA : SUBE;
      if (sale) {
        /* la zona está fija en pantalla: se salta a su borde sin que se note y desde ahí se mueve la página */
        sale.vuelta = false; sale.queda = sentido > 0 ? sale.destino() : -1;
        window.Continuum.saltar(sale.altura(sentido > 0 ? sale.tope : 0));
      }
      /* de abajo se entra por el final de la zona, que ya muestra su primer paso; al llegar se pone en el comienzo */
      var porAbajo = z && sentido < 0 && scrollY > z.altura(z.tope);
      if (porAbajo) { z.vuelta = true; y = z.altura(z.tope) - 2; }
      var dura = Math.min(tiempos[1], Math.max(tiempos[0], Math.abs(y - scrollY) / alto() * .8));
      hastaViaje = performance.now() + dura * 1000 + 80;
      window.Continuum.ir(y, dura, sentido > 0 ? parejo : resorte);
      setTimeout(function () { if (porAbajo) z.regresar(); }, dura * 1000 + 90);
    }

    /* Al quedar quieto entre dos secciones, el imán lleva a la que corresponde */
    function acomodar() {
      if (tocando || viajando() || !recorte || performance.now() > empuje + 2500) return;
      var lista = paradas(), k = enCurso(lista), p = lista[k];
      if (sentidoFinal < 0) { if (origen > k) viajar(lista[origen], 1); else if (!adentro(p)) viajar(p, -1); }
      else if (!adentro(p) && visto(p.nombre) && lista[k + 1]) viajar(lista[k + 1], 1);
    }
    addEventListener('scroll', function () {
      clearTimeout(quietud); if (viajando()) return;
      quietud = setTimeout(acomodar, 180);
      if (!recorte || performance.now() > empuje + 2500 || sentidoFinal < 0) return;
      var lista = paradas(), k = enCurso(lista); /* se llegó bajando: la de antes queda vista (las zonas lo anotan en su último paso) */
      if (k && !lista[k - 1].zona) recordar(lista[k - 1].nombre);
    }, { passive: true });
    function anotar(sentido) { sentidoFinal = sentido; empuje = performance.now(); }
    function ajeno(e) { return e.target.closest && e.target.closest('.cabecera'); } /* el menú abierto tiene su propio scroll */
    function tomar(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }

    /* Casos: hacia los lados siempre se puede, y después de la primera bajada es la única forma de cambiar */
    var lado = { t: -1e4, paso: -1e4, delta: 0 };
    function enCasos() { var z = zonaDe('casos'), d = z ? z.lugar() : -1; return z && d > -.05 && d < z.tope + .05 ? z : null; }
    function alLado(z, sentido) { var i = z.destino() + sentido; if (i >= 0 && i <= z.ultimo) z.ir(i); }

    addEventListener('wheel', function (e) {
      if (e.ctrlKey || ajeno(e)) return;
      var ahora = performance.now(), z;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        if (!(z = enCasos()) || viajando()) return;
        tomar(e);
        var va = Math.abs(e.deltaX), giro = e.deltaX > 0 ? 1 : -1;
        var otro = ahora - lado.t > 150 || giro !== lado.sentido || (va > lado.delta * 1.5 && va > 20); /* la inercia solo decae */
        lado.t = ahora; lado.delta = va; lado.sentido = giro;
        if (otro && ahora - lado.paso > RESPIRO && va > 2) { lado.paso = ahora; alLado(z, giro); }
        return;
      }
      if (!e.deltaY) return;
      var fuerza = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), sentido = e.deltaY > 0 ? 1 : -1;
      if (ahora - lado.t < 200) return tomar(e); /* cola de un gesto hacia el lado */
      /* gesto nuevo: hubo una pausa, cambió de sentido, o la rueda sigue girando con la misma fuerza (la inercia, en cambio, decae) */
      var nuevo = ahora - rueda.t > 150 || sentido !== rueda.sentido;
      rueda.firme = !nuevo && fuerza >= rueda.delta && fuerza > 30 && ahora - rueda.paso > RESPIRO ? rueda.firme + 1 : 0;
      if (rueda.firme >= 3) nuevo = true;
      rueda.t = ahora; rueda.delta = fuerza; rueda.sentido = sentido;
      if (viajando()) { rueda.libre = false; resto = { t: ahora, sentido: sentido, delta: fuerza }; return tomar(e); }
      if (nuevo) {
        var hacer = decidir(sentido);
        anotar(sentido); rueda.paso = ahora; rueda.firme = 0; rueda.libre = !hacer; origen = enCurso(paradas());
        if (hacer) { origen = -1; tomar(e); resto = { t: ahora, sentido: sentido, delta: fuerza }; hacer(); return; }
      }
      if (rueda.libre) { anotar(sentido); return; }
      resto = { t: ahora, sentido: sentido, delta: fuerza }; tomar(e);
    }, { passive: false, capture: true });

    addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || ajeno(e)) return;
      if (e.target.closest && e.target.closest(e.key === ' ' ? 'a,button,input,textarea,select' : 'input,textarea,select')) return;
      var z = /^Arrow(Left|Right)$/.test(e.key) && enCasos();
      if (z) { e.preventDefault(); if (!viajando() && !z.ocupado()) alLado(z, e.key === 'ArrowRight' ? 1 : -1); return; }
      var sentido = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!sentido) return;
      if (viajando()) return tomar(e);
      var hacer = decidir(sentido);
      anotar(sentido); origen = enCurso(paradas());
      if (hacer) { origen = -1; tomar(e); hacer(); }
    }, true);

    /* Dedo: el gesto se decide en su primer movimiento, antes de que el navegador empiece a mover la página */
    document.body.setAttribute('data-lenis-prevent-touch', ''); /* si no, Lenis corta el viaje mientras el dedo sigue en la pantalla */
    addEventListener('touchstart', function (e) {
      tocando = true; clearTimeout(quietud);
      dedo = e.touches.length > 1 || ajeno(e) ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, modo: '', hacer: null };
    }, { passive: true, capture: true });
    addEventListener('touchmove', function (e) {
      if (!dedo || e.touches.length > 1) return;
      var dx = dedo.x - e.touches[0].clientX, dy = dedo.y - e.touches[0].clientY, sentido = dy > 0 ? 1 : -1;
      if (!dedo.modo) {
        if (!dx && !dy) return;
        if (viajando()) dedo.modo = 'toma';
        else if (Math.abs(dx) > Math.abs(dy)) dedo.modo = 'lado';
        else {
          dedo.hacer = e.cancelable ? decidir(sentido) : null; dedo.sentido = sentido;
          dedo.modo = dedo.hacer ? 'toma' : 'libre'; anotar(sentido); origen = enCurso(paradas());
        }
      }
      if (dedo.modo === 'libre') { if (dy) empuje = performance.now(); return; }
      if (dedo.modo === 'lado') { if (enCasos()) tomar(e); return; }
      tomar(e);
      if (dedo.hacer && dy * dedo.sentido > 24) { var hacer = dedo.hacer; dedo.hacer = null; origen = -1; hacer(); }
    }, { passive: false, capture: true });
    ['touchend', 'touchcancel'].forEach(function (t) {
      addEventListener(t, function (e) {
        tocando = e.touches.length > 0;
        if (dedo && dedo.modo === 'libre') empuje = performance.now();
        if (!tocando) { clearTimeout(quietud); quietud = setTimeout(acomodar, 180); }
      }, { passive: true, capture: true });
    });
    return { paradas: paradas };
  })();
  window.Continuum.iman = iman;

  /* ---------- Casos: miniaturas que crecen a pantalla completa y un slider que mueve el scroll ---------- */
  var recorrido = $('.casos_recorrido'), frente = $('.clientes_frente'), titulo = $('.banda.is-invade'), pie = $('.casos_pie');
  var caja = $('.casos'), casos = $$('.caso', caja), actual = 0;
  var fondos = casos.map(function (c) { return $('.caso_fondo', c); }), sellos = casos.map(function (c) { return $('.caso_sello', c); });
  /* Recorrido, en altos de pantalla: lo que tarda en crecer, cada paso de un caso al siguiente y la pausa del último */
  var CRECE = .9, PASO = 1, PAUSA = .35;
  var M = { an: 1, al: 1, base: 0, mini: [] };
  function verCaso(i) {
    actual = (i + casos.length) % casos.length;
    casos.forEach(function (c, j) {
      c.classList.toggle('es-activo', j === actual); c.classList.toggle('es-siguiente', j > actual); c.classList.toggle('es-anterior', j < actual);
      if (j !== actual) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
    });
  }
  /* Las flechas, el deslizar y las miniaturas llevan el scroll hasta ese caso */
  var destino = 0, llegada = 0; /* caso al que va el slider, y hasta cuándo el scroll se está acomodando solo */
  var guia = { vuelta: false, queda: -1 }; /* lo que necesita porPasos; vuelta: se viene de abajo y se muestra el primer caso */
  function irCaso(i) {
    if (quieto) return verCaso(i);
    guia.vuelta = false; guia.queda = -1;
    if (i < casos.length) { destino = Math.max(0, i); llegada = performance.now() + 1000; if (destino === casos.length - 1) recordar('casos'); }
    /* después del último, la flecha sigue a la sección de abajo */
    var y = scrollY + (i < casos.length ? recorrido.getBoundingClientRect().top + M.al * (CRECE + PASO * Math.max(0, i)) + 2 : $('#que-hacemos').getBoundingClientRect().top + 2);
    if (window.Continuum.ir) window.Continuum.ir(y, i < casos.length ? .9 : 1.2); else scrollTo({ top: y, behavior: 'smooth' });
  }
  verCaso(0);
  if (!quieto) {
    var suave = function (t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    var tramo = function (g, a, b) { return suave((g - a) / (b - a)); };
    var linea = $('.casos_linea', caja), controles = $('.casos_controles', caja);
    var partes = casos.map(function (c) { return { panel: $('.caso_panel', c), logo: $('.caso_logo', c), textos: $('.caso_textos', c), metrica: $('.caso_metrica', c), cita: $('.caso_cita', c) }; });
    /* Los datos crecen a escala con la imagen, sin saltos: el panel se abre desde la izquierda, la franja sube desde el borde
       de abajo y el logo de la miniatura viaja hasta su lugar. Todo depende del avance g (0 miniatura, 1 pantalla completa).
       Solo se abre el primer caso; los otros siguen como imagen y logo hasta que el slider llega a ellos. */
    var vestir = function (i, g, w, h, s, x, y) {
      var e = partes[i], q = M.partes[i], lleno = g >= 1 || (i > 0 && s > .01), a = i ? 0 : g;
      var z = w / M.an, alza = h / M.al, k = tramo(a, .12, 1), abre = tramo(a, .05, .62);
      var poner = function (el, m, x, y, opacidad) {
        el.style.opacity = lleno ? '' : opacidad.toFixed(3);
        el.style.transform = lleno ? '' : 'translate(' + (x - m.x).toFixed(1) + 'px,' + (y - m.y).toFixed(1) + 'px) scale(' + z.toFixed(4) + ')';
      };
      var franja = h - M.franja * z * k, texto = tramo(a, .5, .95);
      e.panel.style.visibility = e.cita.style.visibility = e.metrica.style.visibility = lleno || a > .05 ? '' : 'hidden';
      e.panel.style.opacity = lleno ? '' : tramo(a, .05, .5).toFixed(3);
      e.panel.style.clipPath = lleno ? '' : M.celular ? 'inset(0 0 ' + (q.alto * (1 - z * abre)).toFixed(1) + 'px 0)' : 'inset(0 ' + ((M.an - w * abre) / 2).toFixed(1) + 'px 0 0)';
      poner(e.textos, q.textos, q.textos.x * z, q.textos.y * (M.celular ? z : alza), texto);
      poner(e.metrica, q.metrica, q.metrica.x * z, M.celular ? q.metrica.y * z : franja, tramo(a, .1, .6));
      poner(e.cita, q.cita, q.cita.x * z, M.celular ? h - (M.al - q.cita.y) * z * k : franja, tramo(a, .1, .6));
      e.logo.style.opacity = lleno ? '' : '0';
      /* el sello va en línea recta por la pantalla: de su esquina en la miniatura al lugar del logo. Se calcula en la pantalla
         y se le resta lo que se mueve el cuadro, que sube y crece a la vez (si no, el camino sale curvo). En los otros casos no viaja */
      var sello = sellos[i], m = M.mini[i], v = 1 - Math.pow(1 - a, 1.4), sx = M.aire, sy = h - M.aire - q.sello;
      if (!i) { var ix = m.x + M.aire, iy = m.y + m.h - M.aire - q.sello; sx = ix + (q.logo.x - ix) * v - x; sy = iy + (q.logo.y - iy) * v - y; }
      sello.style.opacity = lleno ? '0' : '1';
      sello.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) scale(' + (1 + (q.logo.z - 1) * v).toFixed(4) + ')';
    };
    /* Posición del scroll en casos: 0 es el primero a pantalla completa, 1 el segundo… */
    var lugarEn = function () { return (-recorrido.getBoundingClientRect().top - 2) / (M.al * PASO) - CRECE / PASO; };
    var DURA = .8, tira = { s: 0, de: 0, a: 0, t: 0, pide: 0 }; /* segundos que tarda en pasar de un caso a otro */
    var deslizar = function () {
      if (destino !== tira.a) { tira.de = tira.s; tira.a = destino; tira.t = performance.now(); }
      if (tira.s !== tira.a && !tira.pide) tira.pide = requestAnimationFrame(function () {
        tira.pide = 0;
        var t = Math.min(1, (performance.now() - tira.t) / (DURA * 1000));
        tira.s = t < 1 ? tira.de + (tira.a - tira.de) * (t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2) : tira.a;
        pintar();
      });
    };
    var pintar = function () {
      var y = -recorrido.getBoundingClientRect().top, n = casos.length;
      var g = suave(y / (M.al * CRECE));
      /* el scroll solo decide a qué caso ir; el paso corre a su propio ritmo y siempre termina calzado */
      if (guia.vuelta) destino = tira.s = tira.de = tira.a = 0;
      else if (guia.queda >= 0) destino = guia.queda;
      else if (performance.now() > llegada) destino = Math.min(n - 1, Math.max(0, Math.round(lugarEn())));
      deslizar();
      var s = tira.s;
      caja.classList.toggle('es-asomada', M.base - y < alto() * .94 || caja.classList.contains('es-asomada'));
      caja.classList.toggle('es-abierta', g > 0);
      caja.classList.toggle('es-llena', g > .9);
      clientes.classList.toggle('es-cubierta', g >= 1);
      caja.style.setProperty('--crecido', g.toFixed(4));
      caja.style.setProperty('--avance', ((s + 1) / n).toFixed(4));
      casos.forEach(function (c, i) {
        var m = M.mini[i], x = m.x + ((i - s) * M.an - m.x) * g, t = m.y * (1 - g);
        var w = m.w + (M.an - m.w) * g, h = m.h + (M.al - m.h) * g;
        var fuera = x >= M.an || x + w <= 0;
        c.style.visibility = fuera ? 'hidden' : 'visible';
        if (fuera) return;
        var z = Math.max(w / M.an, h / M.al);
        c.style.zIndex = n - i;
        c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + t.toFixed(1) + 'px)';
        c.style.clipPath = g < 1 ? 'inset(0 ' + (M.an - w).toFixed(1) + 'px ' + (M.al - h).toFixed(1) + 'px 0)' : 'none';
        fondos[i].style.transform = g < 1 ? 'translate(' + ((w - M.an * z) / 2).toFixed(1) + 'px,' + ((h - M.al * z) / 2).toFixed(1) + 'px) scale(' + z.toFixed(4) + ')' : 'none';
        vestir(i, g, w, h, s, x, t);
      });
      /* la línea viaja sobre la franja del primer caso y se alarga con él */
      var m0 = M.mini[0], w0 = m0.w + (M.an - m0.w) * g, h0 = m0.h + (M.al - m0.h) * g, z0 = w0 / M.an;
      linea.style.opacity = tramo(g, .12, .5).toFixed(3);
      linea.style.transform = g >= 1 ? '' : 'translate(' + (m0.x * (1 - g)).toFixed(1) + 'px,' + (m0.y * (1 - g) + h0 - M.franja * z0 * tramo(g, .12, 1) - M.al + M.franja).toFixed(1) + 'px) scaleX(' + z0.toFixed(4) + ')';
      controles.style.opacity = tramo(g, .88, 1).toFixed(3);
      /* el enlace a todos los casos acompaña a las miniaturas: apenas crecen, se va */
      pie.style.opacity = (1 - tramo(g, 0, .2)).toFixed(3); pie.style.visibility = g > .2 ? 'hidden' : '';
      if (Math.round(s) !== actual) verCaso(Math.round(s));
    };
    /* Miniaturas alineadas con el texto: cuatro en fila, o dos por fila en celular */
    var medir = function () {
      var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      var util = $('.logos', frente).getBoundingClientRect(), cols = innerWidth <= 760 ? 2 : 4, aire = (cols === 2 ? .75 : 1.5) * rem;
      var izq = util.left, w = (util.width - aire * (cols - 1)) / cols, h = w * (w < 220 ? .74 : .62), filas = Math.ceil(casos.length / cols);
      var bajo = aire + pie.offsetHeight; /* el enlace, bajo las miniaturas */
      /* si sobra alto en la pantalla, las miniaturas lo aprovechan */
      var sobra = alto() - cabecera.offsetHeight - titulo.offsetHeight - 24 - frente.offsetHeight - bajo - (filas - 1) * aire;
      h = Math.max(h, Math.min(w * .95, sobra / filas));
      var bloque = filas * h + (filas - 1) * aire + bajo;
      var tope = Math.min(alto() - frente.offsetHeight - bloque, cabecera.offsetHeight + titulo.offsetHeight + 24);
      /* si del título solo asomaría un resto bajo el menú, se esconde entero */
      if (tope - cabecera.offsetHeight < titulo.offsetHeight * .35) tope = Math.min(tope, cabecera.offsetHeight);
      M.an = caja.clientWidth; M.al = caja.offsetHeight; M.base = tope + frente.offsetHeight; M.aire = (w < 220 ? .875 : 1.25) * rem;
      M.mini = casos.map(function (c, i) { return { x: izq + (i % cols) * (w + aire), y: M.base + Math.floor(i / cols) * (h + aire), w: w, h: h }; });
      M.celular = cols === 2; M.franja = partes[0].cita.offsetHeight;
      var lugar = function (el) { return { x: el.offsetLeft, y: el.offsetTop }; };
      M.partes = partes.map(function (e, i) {
        var logo = lugar(e.logo); logo.z = e.logo.offsetWidth / sellos[i].offsetWidth || 1;
        return { textos: lugar(e.textos), metrica: lugar(e.metrica), cita: lugar(e.cita), logo: logo, alto: e.panel.offsetHeight, sello: sellos[i].offsetHeight };
      });
      frente.style.setProperty('--tope', tope + 'px');
      frente.style.setProperty('--miniaturas', bloque - pie.offsetHeight + 'px');
      recorrido.style.setProperty('--base', M.base + 'px');
      recorrido.style.setProperty('--crece', M.al * CRECE + 2 + 'px');
      recorrido.style.setProperty('--largo', M.al * (1 + CRECE + PASO * (casos.length - 1) + PAUSA) + 'px');
      pintar();
    };
    medir(); addEventListener('resize', medir); addEventListener('load', medir);
    if (window.ResizeObserver) new ResizeObserver(medir).observe(frente);
    alScroll(pintar);

    /* Un gesto, un caso */
    guia.zona = caja; guia.ultimo = casos.length - 1; guia.cola = PAUSA / PASO; guia.lugar = lugarEn; guia.ir = irCaso; guia.respiro = 900; guia.margen = .004;
    guia.nombre = 'casos'; guia.altura = function (d) { return scrollY + recorrido.getBoundingClientRect().top + M.al * (CRECE + PASO * d) + 2; };
    guia.destino = function () { return destino; };
    guia.ocupado = function () { return performance.now() < llegada; };
    guia.primero = function () {
      destino = tira.s = tira.de = tira.a = 0; llegada = performance.now() + 200;
      window.Continuum.saltar(scrollY + recorrido.getBoundingClientRect().top + M.al * CRECE + 2);
    };
    porPasos(guia);
    casos.forEach(function (c, i) { c.addEventListener('click', function () { if (!caja.classList.contains('es-llena')) irCaso(i); }); });
  }
  $$('[data-caso]', caja).forEach(function (b) { b.addEventListener('click', function () { irCaso((quieto ? actual : destino) + Number(b.dataset.caso)); }); });
  /* en pantallas táctiles se cambia deslizando */
  var x0 = null, y0 = 0;
  caja.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  caja.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) <= 50 || Math.abs(dx) <= Math.abs(dy) * 1.5 || !(quieto || caja.classList.contains('es-llena'))) return;
    var i = (quieto ? actual : destino) + (dx < 0 ? 1 : -1);
    if (quieto || i < casos.length) irCaso(i); /* en el último, deslizar no sale de la sección */
  }, { passive: true });
})();
