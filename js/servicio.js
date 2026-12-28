/* Continuum · Páginas de servicio: la portada, las figuras de los frentes y la metodología por etapas.
   Se carga después de home.js, efectos.js y figuras.js. Cada servicio tiene sus DATOS;
   la página dice cuál es con data-servicio en su .portada. */
(function () {
  'use strict';
  var C = window.Continuum, $ = C.$, $$ = C.$$, quieto = C.quieto, p = C.piezas;
  var W = p.W, G = p.G, T = p.T, V = p.V, L = p.L, A = p.A, caja = p.caja, columna = p.columna, unir = p.unir;
  var limitar = function (v) { return Math.min(1, Math.max(0, v)); };

  /* ---------- DATOS ----------
     portada: la figura de cuadros, de hasta 8 de alto y 9 de ancho. 1 es el color del texto, 2 el de detalle y . nada
     hojas: opcional, la misma figura con lo que se le escribe encima. Se escribe de a un cuadro, en orden de lectura, se borra y sigue la próxima
     frentes: la figura y en qué se convierte. Cubos [a, b, z, tono], de 0 a 6
     etapas: lo que agrega cada etapa de la metodología, [a, b, alto, desde]. Los cubos van de 0 a 6; desde es la altura en que parte, 0 si no se indica */
  var DATOS = {};

  var TONOS = { W: W, G: G, T: T, V: V, L: L, A: A };
  /* un dibujo de pie: filas de arriba hacia abajo, cada letra un tono y . nada */
  var pie = function (filas, a, b) {
    var f = [];
    filas.forEach(function (fila, i) { fila.split('').forEach(function (c, k) { if (c !== '.') f.push([a + k, b, filas.length - 1 - i, TONOS[c]]); }); });
    return f;
  };

  /* ---------- Estrategia y consultoría ---------- */
  (function () {
    /* la meta: un cerro en escalones y la bandera, que sube hasta la punta */
    var cima = function (z) { return unir(caja(0, 6, 0, 6, 0, 0, W), caja(1, 5, 1, 5, 1, 1, W), caja(2, 4, 2, 4, 2, 2, L), caja(3, 3, 3, 3, 3, 6, T), caja(4, 6, 3, 3, z, z + 1, V)); };
    /* el tamaño de la oportunidad: las barras suben y la última se despega */
    var barras = function (alto) { return unir.apply(null, [caja(4, 5, 0, 6, 0, 0, T)].concat(alto.map(function (h, i) { return caja(4, 5, 6 - 2 * i, 6 - 2 * i, 1, h, i === 3 ? V : A); }))); };
    /* una persona, y luego dos que conversan */
    var persona = function (filas, a, b, tono) {
      var f = [];
      filas.forEach(function (fila, i) { fila.split('').forEach(function (v, k) { if (v !== '.') f.push([a + k, b, filas.length - 1 - i, v === 'c' ? L : tono]); }); });
      return f;
    };
    var BUSTO = ['.ccc.', '.ccc.', '.ccc.', 'xxxxx', 'xxxxx'];
    var una = persona(['..ccc..', '..ccc..', '..ccc..', '.xxxxx.', 'xxxxxxx', 'xxxxxxx'], 0, 4, V), dos = unir(persona(BUSTO, 2, 1, V), persona(BUSTO, 0, 6, A));
    /* la hoja de ruta: un mapa con su costa, el camino que avanza y el destino */
    var CAMINO = [[0, 5], [1, 5], [2, 5], [2, 4], [3, 4], [4, 4], [4, 3], [5, 3]];
    var mapa = function (pasos) {
      var suelo = caja(0, 6, 1, 6, 0, 0, W).map(function (c) {
        var va = CAMINO.slice(0, pasos).some(function (q) { return q[0] === c[0] && q[1] === c[1]; }), agua = c[0] < 2 && c[1] < 4 || c[0] === 2 && c[1] < 2;
        return [c[0], c[1], 0, va ? T : agua ? A : W];
      });
      return unir(suelo, caja(5, 5, 2, 2, 1, 2, V), caja(4, 6, 2, 2, 3, 5, V).map(function (c) { return c[0] === 5 && c[2] === 4 ? [5, 2, 4, W] : c; }));
    };
    var FRENTES = [[cima(3), cima(5)], [barras([1, 1, 2, 2]), barras([1, 2, 3, 5])], [una, dos], [mapa(2), mapa(8)]];
    var ETAPAS = [
      { tono: V, punta: L, pone: [[6, 6, 1], [5, 6, 1], [6, 5, 1], [5, 5, 1]] },
      { tono: V, punta: L, pone: [[6, 4, 1], [6, 3, 2], [5, 3, 2], [6, 2, 2], [5, 2, 2]] },
      { tono: V, punta: L, pone: [[4, 3, 2], [3, 3, 3], [2, 3, 3], [3, 2, 3], [2, 2, 3]] },
      { tono: A, punta: A, pone: [[1, 2, 3], [1, 1, 4], [0, 1, 4], [1, 0, 4], [0, 0, 4]] },
      { tono: L, punta: L, pone: [[3, 6, 1], [2, 5, 1], [1, 5, 1], [0, 4, 1], [0, 3, 1]] }
    ];
    DATOS.consultoria = {
      /* un cuaderno: la espiral a la izquierda y, en cada hoja, puntos con su línea */
      portada: ['.111111', '2111111', '.111111', '2111111', '.111111', '2111111', '.111111', '.111111'],
      hojas: [
        ['.111111', '2111111', '.12...1', '2111111', '.12..11', '2111111', '.12...1', '.111111'],
        ['.111111', '2111111', '.12..11', '2111111', '.12...1', '2111111', '.12..11', '.111111']
      ],
      frentes: FRENTES, etapas: ETAPAS };
  })();

  /* ---------- Diseño de experiencia ---------- */
  (function () {
    /* alguien pregunta y le responden */
    var PREGUNTA = ['AAAAAAA', 'AWAWAWA', 'AAAAAAA', '.A.....'], RESPUESTA = ['VVVVVV', 'VWWWWV', 'VVVVVV', '....V.'];
    var pregunta = pie(PREGUNTA, 0, 3), conversan = unir(pie(PREGUNTA, 0, 0), pie(RESPUESTA, 1, 6));
    /* una tienda: sale el toldo y llega una persona */
    var tienda = unir(caja(0, 6, 2, 6, 0, 0, W), caja(0, 6, 2, 2, 1, 3, A).map(function (c) { return c[0] === 3 && c[2] < 3 ? [3, 2, c[2], T] : c; }), caja(0, 6, 2, 2, 4, 4, T));
    var abierta = unir(tienda, caja(0, 6, 3, 4, 4, 4, V).map(function (c) { return [c[0], c[1], 4, c[0] % 2 ? W : V]; }), columna(3, 6, 4, V, L).slice(1));
    /* la misma pantalla en gris y con su imagen, sus textos y su botón */
    var vacia = pie(['TTTTT', 'TGGGT', 'TGGGT', 'TGGGT', 'TGGGT', 'TGGGT', 'TTTTT'], 2, 5), movil = pie(['TTTTT', 'TAAAT', 'TAAAT', 'TWWWT', 'TWWWT', 'TVVVT', 'TTTTT'], 2, 5);
    /* el boceto se puede reproducir */
    var boceto = pie(['GGGGGGG', 'GWWWWWG', 'GWGGGWG', 'GWWWWWG', 'GWGGWWG', 'GWWWWWG', 'GGGGGGG'], 1, 5), funciona = pie(['TTTTTTT', 'TVWVVVT', 'TVWWVVT', 'TVWWWVT', 'TVWWVVT', 'TVWVVVT', 'TTTTTTT'], 1, 5);
    DATOS.diseno = {
      portada: ['111111112', '.........', '2222.1111', '2222.111.', '2222.....', '2222.11..'], /* una página: cabecera, imagen, textos y botón */
      frentes: [[pregunta, conversan], [tienda, abierta], [vacia, movil], [boceto, funciona]],
      /* personas, una base común, el marco de la pantalla, su contenido y los componentes listos */
      etapas: [
        { tono: V, punta: L, pone: [[0, 6, 1], [2, 6, 1], [4, 6, 1], [6, 6, 1]] },
        { tono: V, punta: V, pone: [0, 1, 2, 3, 4, 5, 6].reduce(function (f, a) { return f.concat([[a, 2, 1], [a, 3, 1], [a, 4, 1]]); }, []) },
        { tono: V, punta: L, pone: [[2, 3, 4, 1], [6, 3, 4, 1], [3, 3, 1, 4], [4, 3, 1, 4], [5, 3, 1, 4]] },
        { tono: A, punta: A, pone: [[3, 3, 3, 1], [4, 3, 3, 1], [5, 3, 3, 1]] },
        { tono: L, punta: L, pone: [[0, 4, 1, 1], [2, 4, 1, 1], [3, 4, 1, 1], [6, 4, 2, 1], [1, 2, 1, 1]] }
      ]
    };
  })();

  /* ---------- Los demás servicios ---------- */
  (function () {
    var sube = function (f, n) { return f.map(function (c) { return [c[0], c[1], c[2] + n, c[3]]; }); };
    var cambia = function (f, de, a) { return f.map(function (c) { return c[3] === de ? [c[0], c[1], c[2], a] : c; }); };
    /* una persona: cabeza y torso; a es su lugar de izquierda a derecha y b, qué tan adelante está */
    var alguien = function (a, b, tono, piel) { return unir(caja(a + 1, a + 1, b, b, 2, 3, piel || L), caja(a, a + 2, b, b, 0, 1, tono)); };
    var grande = function (a, b, tono, piel) { return unir(caja(a + 1, a + 3, b, b, 3, 5, piel || L), caja(a, a + 4, b, b, 0, 1, tono), caja(a + 1, a + 3, b, b, 2, 2, tono)); };
    /* lugares de una etapa: [a, b] con el mismo alto y desde la misma altura */
    var piso = function (a0, a1, b0, b1, alto, desde) { var f = []; for (var a = a0; a <= a1; a++) for (var b = b0; b <= b1; b++) f.push([a, b, alto, desde || 0]); return f; };
    var esquinas = function (n, m, alto, desde) { return [[n, n, alto, desde || 0], [m, n, alto, desde || 0], [n, m, alto, desde || 0], [m, m, alto, desde || 0]]; };

    /* Desarrollo: una web que suma el teléfono; una nube que se conecta; un bloque viejo que se separa en módulos; una revisión aprobada */
    var web = pie(['TTTTTTT', 'TAAAAAT', 'TAAAAAT', 'TWWGGWT', 'TWWGGWT', 'TTTTTTT'], 0, 4), fono = pie(['TTTTT', 'TVVVT', 'TVVVT', 'TWWWT', 'TTTTT'], 2, 6);
    var nube = pie(['..WWW..', '.WWWWW.', 'WWWWWWW', 'WWWWWWW'], 0, 3);
    var modulos = unir(caja(0, 1, 0, 1, 0, 2, A), caja(5, 6, 0, 1, 0, 1, V), caja(0, 1, 5, 6, 0, 1, V), caja(5, 6, 5, 6, 0, 0, L), caja(2, 4, 2, 4, 0, 0, T), caja(3, 3, 3, 3, 1, 1, W));
    var lamina = ['WWWWWWW', 'WWWWWWV', 'WWWWWVV', 'WVWWVVW', 'WVVVVWW', 'WWVVWWW', 'WWWWWWW'];
    DATOS.desarrollo = {
      portada: ['..1..21..', '.1...2.1.', '1...2...1', '.1.2...1.', '..12..1..'], /* el signo del código */
      frentes: [[web, unir(web, fono)], [sube(nube, 1), unir(sube(nube, 3), columna(1, 3, 2, V, L), columna(3, 3, 2, A), columna(5, 3, 2, V, L))],
        [caja(1, 5, 1, 5, 0, 2, T), modulos], [pie(lamina.map(function (f) { return f.replace(/V/g, 'G'); }), 0, 4), pie(lamina, 0, 4)]],
      /* el terreno, los pilares, los pisos, el techo y una ampliación */
      etapas: [{ tono: V, punta: V, pone: piso(1, 5, 1, 5, 1) }, { tono: A, punta: L, pone: esquinas(1, 5, 3, 1).concat([[3, 5, 3, 1], [5, 3, 3, 1]]) },
        { tono: V, punta: L, pone: piso(2, 4, 2, 4, 3, 1) }, { tono: A, punta: A, pone: piso(1, 5, 1, 5, 1, 4) }, { tono: L, punta: L, pone: piso(2, 4, 2, 4, 1, 5) }]
    };

    /* Integraciones: unas llaves de código; dos bloques que se unen; una caja con piezas; perillas que se ajustan */
    var LLAVES = ['.VV.AA.', '.V...A.', '.V...A.', 'V.....A', '.V...A.', '.V...A.', '.VV.AA.'];
    var separados = unir(caja(0, 1, 2, 4, 0, 2, A), caja(5, 6, 2, 4, 0, 2, V));
    var kit = caja(1, 5, 1, 5, 0, 1, T);
    var perillas = function (x) { var f = []; [0, 3, 6].forEach(function (a, i) { for (var z = 0; z < 7; z++) f.push([a, 3, z, z === x[i] ? [V, A, V][i] : G]); f.push([a, 4, x[i], [V, A, V][i]]); }); return f; };
    DATOS.integraciones = {
      portada: ['111111...', '1....1...', '1..222222', '1..2.1..2', '111211..2', '...2....2', '...222222'], /* dos eslabones */
      frentes: [[pie(LLAVES, 0, 3), unir(pie(LLAVES, 0, 3), pie(['WWW', '...', 'WWW'], 2, 3).map(function (c) { return [c[0], c[1], c[2] + 2, c[3]]; }))],
        [separados, unir(separados, caja(2, 4, 3, 3, 1, 1, L))], [kit, unir(kit, columna(1, 1, 3, V, L).map(function (c) { return [c[0], c[1], c[2] + 2, c[3]]; }), sube(columna(4, 1, 2, A), 2), sube(caja(3, 4, 4, 4, 0, 0, W), 2), sube(columna(1, 4, 1, V), 2))],
        [perillas([1, 1, 1]), perillas([5, 2, 4])]],
      /* los sistemas de hoy, el centro, las conexiones, sus guías y el control */
      etapas: [{ tono: V, punta: L, pone: esquinas(0, 6, 2) }, { tono: A, punta: A, pone: piso(2, 4, 2, 4, 1) },
        { tono: V, punta: V, pone: [[1, 1, 1], [5, 1, 1], [1, 5, 1], [5, 5, 1], [1, 0, 1], [0, 1, 1], [5, 6, 1], [6, 5, 1], [5, 0, 1], [6, 1, 1], [0, 5, 1], [1, 6, 1]] },
        { tono: L, punta: L, pone: esquinas(0, 6, 1, 2) }, { tono: A, punta: L, pone: [[3, 3, 3, 1]] }]
    };

    /* Inteligencia artificial: una ampolleta que se enciende; datos sueltos que se ordenan; un asistente que despierta; una pantalla con chispa */
    var AMPOLLETA = ['.VVVVV.', 'VVLVVVV', 'VLVVVVV', '.VVVVV.', '..VVV..', '..TTT..', '..TTT..'];
    var sueltos = [[0, 0, 0, A], [2, 1, 0, V], [5, 0, 0, A], [6, 2, 0, L], [1, 3, 0, V], [4, 3, 0, A], [0, 5, 0, L], [3, 5, 0, V], [6, 5, 0, A], [5, 6, 0, V], [2, 6, 0, A], [3, 2, 1, L], [4, 4, 1, V]];
    var capas = unir(caja(1, 5, 1, 5, 0, 1, A), caja(1, 5, 1, 5, 2, 2, W), caja(1, 5, 1, 5, 3, 4, V));
    var ROBOT = ['...G...', 'AAAAAAA', 'ATTATTA', 'AAAAAAA', 'AWWWWWA', 'AAAAAAA'];
    DATOS.ia = {
      portada: ['.1.1.1.', '1111111', '.12221.', '1122211', '.12221.', '1111111', '.1.1.1.'], /* un procesador */
      frentes: [[pie(AMPOLLETA.map(function (f) { return f.replace(/[VL]/g, 'W'); }), 0, 4), pie(AMPOLLETA, 0, 4)], [sueltos, capas],
        [pie(ROBOT, 0, 4), pie(ROBOT.map(function (f) { return f.replace(/G/, 'L').replace(/T/g, 'V'); }), 0, 4)],
        [pie(['TTTTT', 'TWWWT', 'TWWWT', 'TWWWT', 'TWWWT', 'TWWWT', 'TTTTT'], 1, 4), pie(['TTTTT', 'TWVWT', 'TVVVT', 'TWVWT', 'TWWWT', 'TAAAT', 'TTTTT'], 1, 4)]],
      /* el problema al centro, los datos alrededor, dos alternativas, la elegida que crece y lo que queda en el equipo */
      etapas: [{ tono: V, punta: V, pone: piso(2, 4, 2, 4, 1) }, { tono: A, punta: A, pone: [[0, 1, 1], [0, 3, 1], [0, 5, 1], [6, 1, 1], [6, 3, 1], [6, 5, 1], [1, 0, 1], [3, 0, 1], [5, 0, 1], [1, 6, 1], [3, 6, 1], [5, 6, 1]] },
        { tono: L, punta: L, pone: [[2, 2, 2, 1], [4, 4, 1, 1]] }, { tono: V, punta: L, pone: [[3, 3, 4, 1], [3, 2, 2, 1], [2, 3, 2, 1]] }, { tono: A, punta: L, pone: esquinas(1, 5, 2) }]
    };

    /* Pagos: una tarjeta que entra a la billetera; una máquina que recibe el pago; un calendario con sus cobros; un banco que se conecta */
    var tarjeta = pie(['AAAAAA', 'TTTTTT', 'ALAAAA', 'AAAAAA'], 0, 3), billetera = unir(caja(0, 6, 4, 5, 0, 2, T), [[5, 6, 1, V]]);
    var maquina = pie(['TTTTT', 'TLLLT', 'TTTTT', 'TWTWT', 'TWTWT', 'TTTTT'], 0, 2);
    var MES = ['AAAAAAA', 'WWWWWWW', 'WGWGWGW', 'WWWWWWW', 'WGWGWGW', 'WWWWWWW'], banco = pie(['...T...', '.TTTTT.', 'TTTTTTT', '.W.W.W.', '.W.W.W.', 'TTTTTTT'], 0, 2);
    DATOS.pagos = {
      portada: ['111111111', '111111111', '.........', '111111111', '122111111', '122111111', '111111111'], /* una tarjeta */
      frentes: [[sube(tarjeta, 2), unir(sube(tarjeta, 1), billetera)], [maquina, unir(maquina, caja(2, 6, 5, 6, 1, 1, V).map(function (c) { return c[0] === 3 && c[1] === 6 ? [3, 6, 1, L] : c; }))],
        [pie(MES, 0, 4), pie(MES.map(function (f) { return f.replace(/G/g, 'V'); }), 0, 4)], [banco, unir(cambia(banco, W, V), caja(1, 1, 3, 5, 0, 0, L), caja(5, 5, 3, 5, 0, 0, L), columna(1, 6, 2, A), columna(5, 6, 2, A))]],
      /* una base, la tarjeta, lo que la sostiene, las monedas que entran y el lanzamiento */
      etapas: [{ tono: V, punta: V, pone: piso(0, 6, 0, 3, 1) }, { tono: A, punta: A, pone: piso(1, 5, 1, 2, 1, 1) }, { tono: L, punta: L, pone: [[0, 5, 1], [2, 5, 1], [4, 5, 1], [6, 5, 1]] },
        { tono: V, punta: L, pone: [[0, 5, 1, 1], [2, 5, 2, 1], [4, 5, 3, 1], [6, 5, 4, 1]] }, { tono: L, punta: L, pone: [[1, 1, 1, 2], [2, 1, 1, 2]] }]
    };

    /* Evolución: un organigrama; una meta con sus anillos; alguien que acompaña a crecer; un indicador que avanza */
    var raiz = pie(['..VVV..', '..VVV..', '.......', '.......', 'GG.GG.G'], 0, 3), arbol = pie(['..VVV..', '..VVV..', '...T...', 'TTTTTTT', 'T..T..T', 'AA.AA.A', 'AA.AA.A'].map(function (f) { return f; }), 0, 3);
    var anillos = unir(caja(0, 6, 0, 6, 0, 0, W), caja(1, 5, 1, 5, 1, 1, A), caja(2, 4, 2, 4, 2, 2, W));
    DATOS.evolucion = {
      portada: ['......22', '......22', '...11.22', '...11.22', '11.11.22', '11.11.22'], /* cada tramo más arriba */
      frentes: [[raiz, arbol], [anillos, unir(anillos, columna(3, 3, 3, V, L).map(function (c) { return [3, 3, c[2] + 3, c[3]]; }))],
        [unir(grande(2, 1, V), alguien(0, 6, G, W)), unir(grande(2, 1, V), sube(alguien(0, 6, A), 1), caja(0, 2, 6, 6, 0, 0, L))],
        [pie(['.WWWWW.', 'WV....W', 'W.V...W', 'W..T..W', 'WWWWWWW'], 0, 4), pie(['.WWWWW.', 'V....VW', 'V...V.W', 'V..T..W', 'WWWWWWW'], 0, 4)]],
      /* una escalera: cada etapa deja al equipo un peldaño más arriba */
      etapas: [0, 1, 2, 3, 4].map(function (i) { return { tono: i % 2 ? A : V, punta: L, pone: piso(5 - i, 5 - i, 1, 5, i + 1) }; })
    };

    /* Staffing: una persona que se suma; una célula completa; un equipo que entrega su producto */
    var celula = unir(alguien(0, 1, A), alguien(4, 1, V), alguien(2, 5, V));
    DATOS.staffing = {
      portada: ['.111.....', '.111.....', '.........', '11111..2.', '11111.222', '11111..2.'], /* una persona más */
      frentes: [[grande(1, 3, G, W), grande(1, 3, V)], [alguien(0, 1, A), celula],
        [unir(alguien(0, 1, A), alguien(4, 1, V)), unir(alguien(0, 1, A), alguien(4, 1, V), pie(['TTTTTTT', 'TVVWWWT', 'TTTTTTT'], 0, 5))]],
      /* el equipo de siempre, el lugar que falta, quien llega, cómo se conecta y cómo crece */
      etapas: [{ tono: A, punta: L, pone: [[1, 1, 3], [3, 1, 3], [5, 1, 3], [1, 3, 3], [5, 3, 3]] }, { tono: L, punta: L, pone: [[3, 3, 1], [3, 5, 1]] },
        { tono: V, punta: L, pone: [[3, 3, 2, 1]] }, { tono: V, punta: V, pone: [[2, 3, 1], [4, 3, 1], [3, 2, 1], [2, 1, 1], [4, 1, 1]] }, { tono: V, punta: L, pone: [[3, 5, 2, 1], [3, 4, 1]] }]
    };

    /* las páginas que no son servicios solo usan la portada */
    DATOS.lisa = { frentes: [], etapas: [] };
  })();

  var datos = DATOS[$('.portada').getAttribute('data-servicio')] || DATOS.consultoria;
  var FRENTES = datos.frentes, ETAPAS = datos.etapas;
  var APAGADO = [58, 68, 98]; /* las etapas que no están seleccionadas */

  $('.cabecera').classList.add('es-logo', 'es-opciones');

  /* ---------- Portada ----------
     is-color: la retícula de frente y la figura del servicio armada con cuadros; el mouse enciende el que toca y al salir vuelve a su color.
     is-mosaico: todas las páginas menos la Home. Luces verdes y azules, y la foto teñida con ellas, por cuadros; si hay varias fotos van pasando, y el mouse cierra el cuadro que toca */
  (function () {
    var zona = $('.portada'), lienzo = $('.portada_fondo, .portada_cuadros', zona), x = lienzo && lienzo.getContext('2d');
    if (!x) return;
    var ancho, alto, t = quieto ? 99 : 0, calor = {}, raton = null, dibujar;
    var azar = function (i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    var suave = function (v) { return 1 - Math.pow(1 - limitar(v), 3); };
    var encima = function (X, Y, l) { return raton && raton.x >= X && raton.x < X + l && raton.y >= Y && raton.y < Y + l; };
    function centrado(X, Y, l, s) { x.fillRect(X + l * (1 - s) / 2, Y + l * (1 - s) / 2, l * s, l * s); }

    if (zona.classList.contains('is-color')) dibujar = (function () {
      var css = getComputedStyle(zona), FONDO = css.getPropertyValue('--fondo'), SOBRE = css.getPropertyValue('--sobre'), DETALLE = css.getPropertyValue('--detalle');
      var caja = $('.portada_contenido', zona), titulo = $('.portada_titulo', zona), figura = datos.portada;
      zona.style.setProperty('--figura', figura[0].length);
      /* hojas: cuándo se escribe cada cuadro */
      var PARTE = 1.7, PASO = .17, PAUSA = .3, LEE = 2.8, BORRA = .7;  /* segundos: espera inicial, cada cuadro, cambio de línea, hoja completa y borrado */
      var hojas = (datos.hojas || []).map(function (h) {
        var en = {}, s = 0;
        h.forEach(function (fila, i) {
          var hay = false;
          fila.split('').forEach(function (v, k) { if (v !== figura[i].charAt(k)) { en[i + ',' + k] = { marca: v, s: s }; s += PASO; hay = true; } });
          if (hay) s += PAUSA;
        });
        return { en: en, lista: s, dura: s + LEE + BORRA };
      });
      var vuelta = hojas.reduce(function (n, h) { return n + h.dura; }, 0);
      function escrito() { /* la hoja que toca y en qué segundo va */
        if (!hojas.length || t < PARTE) return null;
        if (quieto) return { hoja: hojas[0], s: hojas[0].lista };
        var s = (t - PARTE) % vuelta, i = 0;
        while (s >= hojas[i].dura) s -= hojas[i++].dura;
        return { hoja: hojas[i], s: s };
      }
      return function (dt) {
        var va = escrito(), m = caja.getBoundingClientRect(), x0 = m.left - zona.getBoundingClientRect().left, pie = titulo.offsetHeight, n, l, base, c, f;
        /* los mismos cuadros que --cuadro en el CSS. En celular y tablet vertical la figura va sobre el título; si no, a su lado, apoyada en el borde */
        n = ancho <= 760 ? 12 : ancho <= 1100 && innerHeight > ancho ? 20 : 28; l = m.width / n;
        base = n < 28 ? Math.ceil(pie / l + .3) : 0;
        var filas = Math.ceil(alto / l), i0 = -Math.ceil(x0 / l), i1 = n + Math.ceil((ancho - x0 - m.width) / l), cx = n - 1 - figura[0].length;
        for (f = 0; f < filas; f++) for (c = i0; c < i1; c++) {
          var X = x0 + c * l, Y = alto - (f + 1) * l, i = figura.length - 1 - f + base, marca = (figura[i] || '').charAt(c - cx) || '.', k = c + ',' + f, q;
          var u = suave((t - .2 - azar(c, f) * .9) / .35);
          if (marca !== '.' && u) { x.fillStyle = marca === '2' ? DETALLE : SOBRE; centrado(X, Y, l, u); }
          var nuevo = va && va.hoja.en[i + ',' + (c - cx)];
          if (nuevo) { /* el punto crece desde el centro; la línea, de izquierda a derecha */
            var e = limitar((va.s - nuevo.s) / PASO) * (1 - suave((va.s - va.hoja.lista - LEE - (c - cx) * .05) / .3));
            if (e) {
              x.fillStyle = nuevo.marca === '2' ? DETALLE : nuevo.marca === '1' ? SOBRE : FONDO;
              if (nuevo.marca === '2') centrado(X, Y, l, suave(e)); else x.fillRect(X, Y, l * e, l);
              if (e > .5) marca = nuevo.marca;
            }
          }
          calor[k] = limitar((calor[k] || 0) + dt * (encima(X, Y, l) ? 8 : -2.5));
          q = calor[k];
          if (q) { x.globalAlpha = q * .55; x.fillStyle = marca === '.' ? SOBRE : FONDO; x.fillRect(X, Y, l, l); x.globalAlpha = 1; }
        }
        x.strokeStyle = SOBRE; x.globalAlpha = .16; x.lineWidth = 1; x.beginPath();
        for (c = i0; c <= i1; c++) { var vx = Math.round(x0 + c * l) + .5; x.moveTo(vx, 0); x.lineTo(vx, alto); }
        for (f = 0; f <= filas; f++) { var hy = Math.round(alto - f * l) - .5; x.moveTo(0, hy); x.lineTo(ancho, hy); }
        x.stroke(); x.globalAlpha = 1;
      };
    })();
    else dibujar = (function () { /* is-mosaico: por cuadros, la foto teñida del verde al azul sobre las luces de la portada */
      var css = getComputedStyle(zona), SOBRE = css.color;
      var fotos = $$('.portada_foto', zona), titulo = $('.portada_titulo', zona), caja = $('.portada_contenido', zona);
      /* de la sombra a la luz: [luz, r, g, b]. Cada foto va del verde al azul, de izquierda a derecha y un poco en diagonal, como las luces del fondo */
      var VERDE = [[0, 5, 22, 26], [.45, 0, 122, 66], [.78, 0, 202, 84], [1, 176, 244, 206]];
      var AZUL = [[0, 9, 15, 46], [.45, 28, 70, 210], [.78, 84, 128, 246], [1, 200, 214, 255]];
      var PASO = parseFloat(css.getPropertyValue('--paso')) / 100; /* dónde pasa de verde a azul, en partes del ancho de la portada */
      /* dónde va la foto, desde la columna INI hasta la última. # es foto y . el color. Nunca pisa el título */
      var FORMAS = [
        ['..#.#####', '...######', '..#######', '...#.####', '....#####', '...#.####'],
        ['.#..#####', '...######', '..#######', '....#####', '...###.##', '.....####'],
        ['...######', '.#.######', '..#######', '...######', '...#.####', '....#####']
      ];
      /* en celular la foto va arriba, a todo el ancho, y termina en escalones */
      var BORDES = ['##..###..#', '#..####.##', '####..#..#'];
      var INI = zona.classList.contains('is-alta') ? 5 : 4; /* con el título más chico, la foto parte una columna antes */
      var forma = titulo.textContent.length % 3;
      function tratar(c) {
        var g = c.getContext('2d'), w = c.width, h = c.height, m, d, i, n = w * h, cuenta = [], suma = 0, verde = [], azul = [], bajo = 0, alta = 255;
        try { m = g.getImageData(0, 0, w, h); } catch (e) { g.globalCompositeOperation = 'color'; g.fillStyle = '#1C6C96'; g.fillRect(0, 0, w, h); return; } /* abierta como archivo suelto */
        d = m.data;
        for (i = 0; i < 256; i++) cuenta[i] = 0;
        for (i = 0; i < d.length; i += 4) { d[i] = Math.round(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); cuenta[d[i]]++; suma += d[i]; }
        /* empareja la luz: las fotos de noche se aclaran y todas quedan con el mismo contraste */
        for (i = 0; bajo < 250 && (i += cuenta[bajo]) < n * .01;) bajo++;
        for (i = 0; alta > bajo + 5 && (i += cuenta[alta]) < n * .01;) alta--;
        var media = limitar((suma / n - bajo) / (alta - bajo)), gama = Math.min(1.3, Math.max(.5, Math.log(.46) / Math.log(Math.min(.95, Math.max(.05, media)))));
        for (i = 0; i < 256; i++) {
          var v = Math.pow(limitar((i - bajo) / (alta - bajo)), gama);
          [[VERDE, verde], [AZUL, azul]].forEach(function (par) {
            var q = par[0], k = 0;
            while (k < q.length - 2 && v > q[k + 1][0]) k++;
            var u = (v - q[k][0]) / (q[k + 1][0] - q[k][0]);
            for (var z = 0; z < 3; z++) par[1][i * 3 + z] = q[k][z + 1] + (q[k + 1][z + 1] - q[k][z + 1]) * u;
          });
        }
        var izq = plano.x / ancho, parte = plano.w / ancho; /* el paso se mide sobre la portada entera, no sobre la foto */
        for (var fila = 0, i4 = 0; fila < h; fila++) for (var col = 0; col < w; col++, i4 += 4) {
          var s = limitar((izq + parte * col / w + (fila / h - .5) * .22 - PASO - .1) / .5 + .5); s = s * s * (3 - 2 * s);
          var luz = d[i4] * 3;
          d[i4] = verde[luz] + (azul[luz] - verde[luz]) * s; d[i4 + 1] = verde[luz + 1] + (azul[luz + 1] - verde[luz + 1]) * s; d[i4 + 2] = verde[luz + 2] + (azul[luz + 2] - verde[luz + 2]) * s;
        }
        g.putImageData(m, 0, 0);
      }
      var QUEDA = 4.5, CAMBIA = 1.8; /* segundos: cada foto quieta y lo que tarda el cambio */
      var va = 0, previa = -1, lista = 0, listas = [], plano = null;
      lienzo.parentNode.classList.add('es-cuadros');
      function trazar() { /* los cuadros de la foto para este tamaño. Los mismos que --cuadro en el CSS, apoyados en el borde de abajo */
        var n = ancho <= 760 ? 7 : ancho <= 1100 && innerHeight > ancho ? 10 : 14, m = caja.getBoundingClientRect(), x0 = m.left - lienzo.getBoundingClientRect().left, l = m.width / n;
        var filas = Math.ceil(alto / l - .02), i0 = -Math.ceil(x0 / l), i1 = Math.ceil((ancho - x0) / l), celdas = [], c, f;
        var rango = document.createRange(); rango.selectNodeContents(titulo);
        var largo = Math.max.apply(0, [].map.call(rango.getClientRects(), function (r) { return r.right; })) - titulo.getBoundingClientRect().left;
        var pie = parseFloat(getComputedStyle(titulo).marginBottom); /* en celular y tablet vertical: el aire bajo el título, que se repite arriba */
        var sobra = Math.ceil((titulo.offsetHeight + pie * 2) / l); /* filas que ocupa el título */
        var fin = x0 + largo + l * .15, y0 = m.top - lienzo.getBoundingClientRect().top + titulo.offsetTop - l * .12, y1 = y0 + titulo.offsetHeight + l * .24; /* alto que ocupa el título, con un poco de aire */
        for (f = 0; f < filas; f++) for (c = i0; c < i1; c++) {
          var X = x0 + c * l, Y = alto - (f + 1) * l, si;
          if (n === 14) si = c > INI + 8 || (c >= INI && FORMAS[forma][(filas - 1 - f) % 6].charAt(c - INI) === '#') && !(Y < y1 && Y + l > y0 && X < fin);
          else si = f > sobra || f === sobra && BORDES[forma].charAt((c + 10) % 10) === '#';
          celdas.push({ x: X, y: Y, c: c, f: f, foto: si, orden: n === 14 ? (i1 - 1 - c) / (i1 - INI) : (filas - 1 - f) / filas });
        }
        var izq = n === 14 ? x0 + INI * l : 0;
        return { l: l, x0: x0, i0: i0, i1: i1, filas: filas, celdas: celdas, x: izq, w: ancho - izq, h: n === 14 ? alto : alto - sobra * l };
      }
      function encuadre(i) { /* la foto ya recortada y teñida; se rehace si cambia la pantalla */
        var foto = fotos[i], w = foto && foto.naturalWidth, h = foto && foto.naturalHeight, c = listas[i], dpr = lienzo.width / ancho;
        if (!w) return null;
        if (!c) {
          c = listas[i] = document.createElement('canvas'); c.width = Math.max(1, Math.round(plano.w * dpr)); c.height = Math.max(1, Math.round(plano.h * dpr));
          var e = Math.max(c.width / w, c.height / h), q = getComputedStyle(foto).objectPosition.split(' ').map(parseFloat);
          c.getContext('2d').drawImage(foto, (c.width - w * e) * q[0] / 100, (c.height - h * e) * q[1] / 100, w * e, h * e);
          tratar(c);
        }
        return c;
      }
      function trozo(de, X, Y, s) { /* un cuadro de la foto, a escala s desde su centro */
        var l = plano.l, dpr = lienzo.width / ancho, L = (l + .5) * s, m = l * (1 - s) / 2;
        var a = Math.max(plano.x, X + m), b = Math.max(0, Y + m), A = Math.min(ancho, X + m + L) - a, H = Math.min(plano.h, Y + m + L) - b;
        if (A > 0 && H > 0) x.drawImage(de, (a - plano.x) * dpr, b * dpr, A * dpr, H * dpr, a, b, A, H);
      }
      var medida = '';
      return function (dt) {
        var esta = [ancho, alto, titulo.offsetHeight, titulo.offsetWidth, lienzo.width].join();
        if (esta !== medida) { medida = esta; plano = trazar(); listas = []; }
        var nueva = encuadre(va), l = plano.l, varias = fotos.length > 1, sigue = (va + 1) % fotos.length;
        if (nueva) lista += dt;
        if (quieto) lista = 99;
        else if (varias && lista > CAMBIA + 1) {
          encuadre(sigue); /* la próxima se prepara con la foto quieta */
          if (lista > CAMBIA + QUEDA && listas[sigue]) { previa = va; va = sigue; lista = 0; nueva = listas[va]; listas.forEach(function (c, i) { if (i !== va && i !== previa) listas[i] = null; }); }
        }
        var vieja = previa < 0 ? null : encuadre(previa);
        plano.celdas.forEach(function (z) {
          var k = z.c + ',' + z.f, u = limitar((lista - .15 - z.orden * .7 - azar(z.c, z.f + 20 + va * 7) * .5) / .5);
          if (z.foto && nueva) { /* la foto anterior se cierra en el fondo y la nueva se abre desde el centro del cuadro */
            if (!vieja) { if (u) trozo(nueva, z.x, z.y, suave(u)); }
            else if (u < .5) trozo(vieja, z.x, z.y, 1 - suave(u * 2)); else trozo(nueva, z.x, z.y, suave(u * 2 - 1));
          }
          calor[k] = limitar((calor[k] || 0) + dt * (encima(z.x, z.y, l) ? 7 : -2));
          if (calor[k]) { /* sobre la foto, el cuadro se abre y deja ver el fondo */
            if (z.foto) x.globalCompositeOperation = 'destination-out'; else x.globalAlpha = calor[k] * .14;
            x.fillStyle = SOBRE; centrado(z.x, z.y, l, z.foto ? suave(calor[k]) : 1); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
          }
        });
        x.strokeStyle = SOBRE; x.globalAlpha = .14; x.lineWidth = 1; x.beginPath();
        for (var c = plano.i0; c <= plano.i1; c++) { var vx = Math.round(plano.x0 + c * l) + .5; x.moveTo(vx, 0); x.lineTo(vx, alto); }
        for (var f = 0; f <= plano.filas; f++) { var hy = Math.round(alto - f * l) - .5; x.moveTo(0, hy); x.lineTo(ancho, hy); }
        x.stroke(); x.globalAlpha = 1;
      };
    })();

    function pinta(dt) { x.clearRect(0, 0, ancho, alto); dibujar(dt); }
    function medir() {
      var dpr = Math.min(2, devicePixelRatio || 1);
      ancho = lienzo.offsetWidth; alto = lienzo.offsetHeight; calor = {};
      lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      pinta(0);
    }
    medir(); addEventListener('load', medir); new ResizeObserver(medir).observe(zona);
    if (quieto) return;
    var pedido = 0, visible = false, antes = 0;
    function cuadro(ms) {
      var dt = Math.min(.05, Math.max(0, (ms - antes) / 1000)); antes = ms; t += dt; pinta(dt);
      pedido = visible ? requestAnimationFrame(cuadro) : 0;
    }
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible && !pedido) pedido = requestAnimationFrame(cuadro); }).observe(zona);
    zona.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = lienzo.getBoundingClientRect(); raton = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    zona.addEventListener('pointerleave', function () { raton = null; });
  })();

  /* ---------- Frentes ---------- */
  /* el boceto: la misma figura en grises, antes de componerse */
  function boceto(f) { return f.map(function (c) { return [c[0], c[1], c[2], c[3] === W || c[3] === L ? W : G]; }); }
  function escena(lienzo, aire) {
    return C.Figura(lienzo, {
      cabe: function (w, h) { return Math.min(w / (9.5 + aire), h / (8.6 + aire)); },
      centro: function (w, h) { return [w / 2, h * .655]; }, linea: 'rgba(35,42,66,.17)', sombra: .1
    });
  }

  /* Una sola figura para todos. Cada frente parte en gris, se compone, cambia y da paso al siguiente, sin fin.
     Con el mouse encima o el foco en la lista, el reloj se detiene; elegir uno lo pone de inmediato */
  (function () {
    var caja = $('.muestra'); if (!caja) return;
    var COMPONE = 1.3, CAMBIA = 3.7, TURNO = 6.2;                   /* segundos: cuándo toma color, cuándo se transforma y cuánto dura cada frente */
    var filas = $$('.muestra_item', caja), figura = escena($('.figura', caja), 1);
    var pasos = FRENTES.map(function (par) { return [boceto(par[0]), par[0], par[1]]; });
    var activo = -1, t = 0, fase = -1, quieta = false, visible = false, pedido = 0, antes = 0;
    if (quieto) { /* sin animación: la lista completa, y al elegir uno se ve su figura */
      figura.poner(pasos[0][1]);
      filas.forEach(function (f, i) { $('.muestra_boton', f).addEventListener('click', function () { figura.poner(pasos[i][1]); }); });
      return;
    }
    caja.classList.add('es-auto');
    function abrir(i) {
      activo = i; t = 0; fase = -1;
      filas.forEach(function (f, k) {
        f.classList.toggle('es-activo', k === i); f.style.setProperty('--avance', 0);
        if (k === i) $('.muestra_boton', f).setAttribute('aria-current', 'true'); else $('.muestra_boton', f).removeAttribute('aria-current');
      });
    }
    function cuadro(ms) {
      var dt = Math.min(.1, Math.max(0, (ms - antes) / 1000)), va; antes = ms;
      t = quieta ? Math.min(TURNO - .01, t + dt) : t + dt;            /* detenida, la figura termina de armarse pero no pasa a la siguiente */
      if (t >= TURNO) abrir((activo + 1) % filas.length);
      va = t < COMPONE ? 0 : t < CAMBIA ? 1 : 2;
      if (va !== fase) { fase = va; figura.poner(pasos[activo][va]); }
      filas[activo].style.setProperty('--avance', (t / TURNO).toFixed(4));
      pedido = visible ? requestAnimationFrame(cuadro) : 0;
    }
    abrir(0);
    new IntersectionObserver(function (e) {
      visible = e[e.length - 1].isIntersecting;
      if (visible && !pedido) { antes = performance.now(); pedido = requestAnimationFrame(cuadro); }
    }, { rootMargin: '0px 0px -20% 0px' }).observe(caja);
    var lista = $('.muestra_lista', caja);
    lista.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') quieta = true; });
    lista.addEventListener('pointerleave', function () { quieta = false; });
    lista.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) quieta = true; });
    lista.addEventListener('focusout', function () { quieta = false; });
    filas.forEach(function (f, i) {
      var elegir = function () { if (i !== activo) abrir(i); };
      $('.muestra_boton', f).addEventListener('click', elegir);
      var espera; /* con el mouse se abre al detenerse, no al cruzar */
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') espera = setTimeout(elegir, 140); });
      f.addEventListener('pointerleave', function () { clearTimeout(espera); });
    });
  })();

  /* ---------- Consultores y equipo: cuadros que corren por el borde del retrato ----------
     Son dos por foto. Con el mouse encima cada uno avanza al azar por el borde, de a un lugar. Nunca pasan sobre la cara */
  (function () {
    var LADO = 6, RITMO = 520;                                      /* lugares por lado; ms entre un movimiento y el siguiente */
    var PARTIDA = [[5, 14], [0, 11], [4, 15]];                      /* lugares en el borde: 0 es la esquina de arriba a la izquierda y sigue como el reloj */
    var PELO = [2, 3];                                              /* arriba al centro: queda libre */
    var COLORES = [['#00CA54', '#8CE8B2'], ['#2E5CF0', '#00CA54'], ['#00CA54', '#2E5CF0']];
    var borde = [], k;
    for (k = 0; k < LADO - 1; k++) borde.push([k, 0]);
    for (k = 0; k < LADO - 1; k++) borde.push([LADO - 1, k]);
    for (k = LADO - 1; k > 0; k--) borde.push([k, LADO - 1]);
    for (k = LADO - 1; k > 0; k--) borde.push([0, k]);
    var total = borde.length;
    $$('.persona').forEach(function (p, i) {
      var marco = $('.persona_marco', p), reloj = 0, quedan = 0;
      var fichas = PARTIDA[i % 3].map(function (lugar, n) {
        var e = document.createElement('span');
        e.className = 'persona_cuadro'; e.setAttribute('aria-hidden', 'true');
        e.style.backgroundColor = COLORES[i % 3][n];
        marco.appendChild(e);
        var f = { e: e, lugar: lugar };
        poner(f); return f;
      });
      function poner(f) { f.e.style.setProperty('--col', borde[f.lugar][0]); f.e.style.setProperty('--fila', borde[f.lugar][1]); }
      function libre(v) { return PELO.indexOf(v) < 0 && !fichas.some(function (f) { return f.lugar === v; }); }
      function mover() {
        fichas.forEach(function (f) {
          if (Math.random() < .3) return; /* no siempre los dos a la vez */
          var lados = [1, -1].map(function (d) { return (f.lugar + d + total) % total; }).filter(libre);
          if (!lados.length) return;
          f.lugar = lados[Math.floor(Math.random() * lados.length)]; poner(f);
        });
        if (--quedan <= 0) parar();
      }
      function partir(veces) { quedan = veces; if (!reloj) { reloj = setInterval(mover, RITMO); mover(); } }
      function parar() { clearInterval(reloj); reloj = 0; }
      if (quieto) return;
      p.addEventListener('pointerenter', function (e) { partir(e.pointerType === 'mouse' ? Infinity : 6); }); /* con el dedo, unos pocos movimientos */
      p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') parar(); });
    });
  })();

  /* ---------- En cada proyecto: cada figura son siempre cuatro cuadros ----------
     Al llegar, la columna se desarma en una forma al azar, distinta en cada una. Con el mouse encima los cuadros se
     reordenan en otra forma; al salir vuelven a la suya. El cuadro de color es siempre el mismo y se mueve con los demás */
  (function () {
    var lista = $('.acuerdos'); if (!lista) return;
    /* las siete familias de cuatro cuadros, con sus giros. Cada fila es un piso, de arriba a abajo */
    var FAMILIAS = [
      [['##', '##']],
      [['#', '#', '#', '#'], ['####']],
      [['###', '.#.'], ['.#.', '###'], ['#.', '##', '#.'], ['.#', '##', '.#']],
      [['#.', '#.', '##'], ['###', '#..'], ['##', '.#', '.#'], ['..#', '###']],
      [['.#', '.#', '##'], ['#..', '###'], ['##', '#.', '#.'], ['###', '..#']],
      [['.##', '##.'], ['#.', '##', '.#']],
      [['##.', '.##'], ['.#', '##', '#.']]
    ].map(function (f) {
      return f.map(function (forma) { /* a celdas [columna, piso], apoyadas en el piso de abajo, el 3 */
        var c = [];
        forma.forEach(function (fila, i) { fila.split('').forEach(function (v, k) { if (v === '#') c.push([k, 4 - forma.length + i]); }); });
        return c;
      });
    });
    var ORDENES = []; /* las 24 maneras de repartir los cuadros */
    (function repartir(van, quedan) {
      if (!quedan.length) ORDENES.push(van);
      quedan.forEach(function (q, i) { repartir(van.concat(q), quedan.filter(function (_, k) { return k !== i; })); });
    })([], [0, 1, 2, 3]);
    var alguno = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    function mover(o, lugares) { /* por la retícula: primero hacia un lado y después el otro, cada cuadro a su tiempo */
      o.lugares = lugares;
      o.cuadros.forEach(function (c, k) {
        var espera = Math.random() * .16, antes = Math.random() < .5;
        c.style.setProperty('--espera-x', (espera + (antes ? 0 : .2)).toFixed(2) + 's');
        c.style.setProperty('--espera-y', (espera + (antes ? .2 : 0)).toFixed(2) + 's');
        c.style.translate = lugares[k][0] * 100 + '%';
        c.style.transform = 'translateY(' + (lugares[k][1] - k) * 100 + '%)';
      });
    }
    function repartida(desde, forma) { /* un reparto al azar en el que se mueven todos los cuadros que se pueda */
      var mejor = -1, van = [];
      ORDENES.forEach(function (r) {
        var l = r.map(function (i) { return forma[i]; }), n = l.filter(function (z, k) { return z[0] !== desde[k][0] || z[1] !== desde[k][1]; }).length;
        if (n > mejor) { mejor = n; van = []; }
        if (n === mejor) van.push(l);
      });
      return alguno(van);
    }
    var libres = FAMILIAS.slice().sort(function () { return Math.random() - .5; });
    var pilas = $$('.acuerdo', lista).map(function (tarjeta, i) {
      var familia = libres[i % libres.length], columna = [0, 1, 2, 3].map(function (k) { return [0, k]; });
      var formas = familia.filter(function (f) { return f.some(function (z) { return z[0]; }); }); /* la columna ya es el punto de partida */
      return { tarjeta: tarjeta, cuadros: $$('.pila_cuadro', tarjeta), familia: familia, propia: repartida(columna, alguno(formas)), lugares: columna, ultima: null };
    });
    if (quieto) { pilas.forEach(function (o) { mover(o, o.propia); }); return; }
    function otra(o) {
      o.ultima = alguno(FAMILIAS.filter(function (f) { return f !== o.familia && f !== o.ultima; }));
      mover(o, repartida(o.lugares, alguno(o.ultima)));
    }
    function volver(o) { mover(o, o.propia); }
    lista.classList.add('es-por-armar');
    var vigia = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return;
      vigia.disconnect();
      setTimeout(function () {
        lista.classList.remove('es-por-armar'); lista.classList.add('es-armada');
        pilas.forEach(function (o, i) {
          setTimeout(function () { o.lista = true; if (o.encima) otra(o); else volver(o); }, i * 150);
          var reloj;
          o.tarjeta.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse') return;
            o.encima = true; if (o.lista) otra(o);
          });
          o.tarjeta.addEventListener('pointerleave', function (e) {
            if (e.pointerType !== 'mouse') return;
            o.encima = false; if (o.lista) volver(o);
          });
          o.tarjeta.addEventListener('click', function (e) { /* con el dedo: cambia y vuelve sola */
            if (e.pointerType === 'mouse' || !o.lista) return;
            clearTimeout(reloj); otra(o); reloj = setTimeout(function () { volver(o); }, 1800);
          });
        });
      }, 400);
    }, { threshold: .5 });
    vigia.observe(lista);
  })();

  /* ---------- Metodología ----------
     Al llegar, las etapas se construyen solas, una tras otra. Lo construido no se deshace: después solo se ilumina la etapa
     que toca y las demás quedan apagadas. Se elige con las barras o tocando un cubo; con el mouse sobre el texto, espera */
  (function () {
    var seccion = $('.is-ruta'); if (!seccion || quieto) return;
    var TURNO = 3.6;                                                /* segundos por etapa */
    var escena = $('.proceso_escena', seccion), bloque = $('.etapas', seccion), textos = $$('.etapa', seccion), pasos = $$('.proceso_paso', seccion);
    var activa = -1, alcance = -1, t = 0, antes = 0, pedido = 0, visible = false, quieta = false;
    seccion.classList.add('es-escena');
    function aire(w, h) {                                           /* desde dónde y cuánto alto le queda a la figura */
      var y = escena.getBoundingClientRect().top, arriba = $('.encabezado', seccion).getBoundingClientRect().bottom - y + (w <= 760 ? 24 : 40);
      return [arriba, (w <= 760 ? bloque.getBoundingClientRect().top - y - 20 : h - 32) - arriba];
    }
    var figura = C.Figura($('.proceso_fondo', seccion), {
      /* siempre debajo del encabezado y con aire. Celular: sobre el texto. Tablet vertical: abajo a la izquierda. Computador: al centro */
      cabe: function (w, h) { var a = aire(w, h); return Math.min(a[1] / 9.1, w <= 760 ? w / 10 : w <= 1100 && innerHeight > innerWidth ? w / 21 : w / (w < 1300 ? 32 : 15)); },
      centro: function (w, h) { var a = aire(w, h), l = this.cabe(w, h); return [w * (w <= 760 ? .5 : w <= 1100 && innerHeight > innerWidth ? .28 : .5), a[0] + a[1] - l * 2.95]; }, linea: 'rgba(142,154,180,.22)', sombra: .5
    });
    function ver(i) {
      t = 0;
      if (i === activa) return;
      activa = i; alcance = Math.max(alcance, i);
      var f = [];
      ETAPAS.slice(0, alcance + 1).forEach(function (e, k) {
        e.pone.forEach(function (q) { f = f.concat(columna(q[0], q[1], q[2], k === i ? e.tono : APAGADO, k === i ? e.punta : APAGADO).map(function (c) { return [c[0], c[1], c[2] + (q[3] || 0), c[3], k]; })); }); /* cada cubo sabe de qué etapa es */
      });
      figura.poner(f);
      textos.forEach(function (e, k) { e.classList.toggle('es-activa', k === i); });
      pasos.forEach(function (b, k) {
        b.classList.toggle('es-vista', k <= alcance); b.classList.toggle('es-tenue', k !== i);
        if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      apuntar();
    }
    /* Mouse: ilumina la etapa construida que tiene debajo. Un clic (o un toque) la elige */
    var raton = null;
    function apuntar() {
      var i = raton ? figura.en(raton[0], raton[1]) : -1;
      if (i === activa) i = -1;
      figura.resaltar(i, i >= 0 ? ETAPAS[i].tono : null);
      escena.classList.toggle('es-apuntada', i >= 0);
    }
    escena.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { raton = [e.clientX, e.clientY]; apuntar(); } });
    escena.addEventListener('pointerleave', function () { raton = null; apuntar(); });
    escena.addEventListener('click', function (e) {
      if (e.target.closest('.proceso_paso')) return;
      var i = figura.en(e.clientX, e.clientY);
      if (i >= 0) ver(i);
    });
    pasos.forEach(function (b, i) { b.addEventListener('click', function () { ver(i); }); });
    bloque.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') quieta = true; });
    bloque.addEventListener('pointerleave', function () { quieta = false; });
    bloque.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) quieta = true; });
    bloque.addEventListener('focusout', function () { quieta = false; });
    function cuadro(ms) {
      if (!quieta) t += Math.min(.1, Math.max(0, (ms - antes) / 1000));
      antes = ms;
      if (t >= TURNO) ver((activa + 1) % ETAPAS.length);
      pedido = visible ? requestAnimationFrame(cuadro) : 0;
    }
    new IntersectionObserver(function (e) {
      visible = e[e.length - 1].isIntersecting;
      if (!visible) return;
      if (activa < 0) ver(0);
      if (!pedido) { antes = performance.now(); pedido = requestAnimationFrame(cuadro); }
    }, { threshold: .35 }).observe(escena);
  })();
})();
