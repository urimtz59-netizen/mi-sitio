// Pestaña de recuerdos: corazón -> fotos una por una -> frase -> Feliz Navidad
(function () {
    var FOTOS = [];
    for (var n = 1; n <= 15; n++) FOTOS.push('img/recuerdos/foto' + (n < 10 ? '0' : '') + n + '.jpg');

    var MUSICA_YT = ['iuwmrSlCvIY', 'ddodUzW-1Tc', 'xVdKwogsXyE', 'QMxEDnFInJ0', 'kszQ_pb1lU8'];   // música instrumental de navidad (respaldos por si alguno no carga)
    var musicaActual = 0;
    var INTERVALO = 1000;              // 1 foto cada 1 segundo

    var escenario = document.getElementById('escenario');
    var corazon = document.getElementById('corazon');
    var pista = document.getElementById('pista');
    var collage = document.getElementById('collage');
    var finalBox = document.getElementById('final');
    var frase = document.getElementById('frase');
    var feliz = document.getElementById('feliz');
    var repetir = document.getElementById('repetir');
    var btnSonido = document.getElementById('sonido');
    var luces = document.getElementById('luces');

    var timers = [];
    var iniciado = false;
    var silenciado = false;

    function rand(a, b) { return Math.random() * (b - a) + a; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function mezclar(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
        return arr;
    }

    // ---------- Luces de navidad arriba ----------
    function hacerLuces() {
        luces.innerHTML = '';
        var colores = ['#ff3b4e', '#ffd36b', '#4fd37a', '#ffffff', '#ff8fb1'];
        var total = Math.ceil(window.innerWidth / 38);
        for (var i = 0; i < total; i++) {
            var b = document.createElement('span');
            b.style.left = (i / (total - 1)) * 100 + '%';
            b.style.top = Math.sin(i * 0.9) * 6 + 8 + 'px';
            b.style.setProperty('--c', colores[i % colores.length]);
            b.style.animationDelay = (i % 5) * 0.35 + 's';
            luces.appendChild(b);
        }
    }
    hacerLuces();

    // ---------- Nieve cayendo ----------
    var nieve = document.createElement('div');
    nieve.className = 'nieve';
    document.body.appendChild(nieve);
    function copo() {
        if (nieve.childNodes.length > 45) return;
        var c = document.createElement('span');
        c.textContent = Math.random() > 0.3 ? '❄' : '•';
        c.style.left = rand(0, 100) + 'vw';
        c.style.fontSize = rand(10, 24) + 'px';
        c.style.opacity = rand(0.4, 0.9);
        c.style.animationDuration = rand(7, 14) + 's';
        c.addEventListener('animationend', function () { c.remove(); });
        nieve.appendChild(c);
    }
    for (var s = 0; s < 18; s++) setTimeout(copo, s * 250);
    setInterval(copo, 450);

    // ---------- Música: instrumental de navidad ----------
    var audioLocal = new Audio('audio/musica-navidad.mp3');
    audioLocal.loop = true;
    var ytPlayer = null, ytListo = false, usandoYT = false;

    function cargarYT() {
        var tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = function () {
        ytPlayer = new YT.Player('yt-audio', {
            width: '200', height: '200', videoId: MUSICA_YT[0],
            playerVars: { controls: 0, playsinline: 1 },
            events: {
                onReady: function () { ytListo = true; if (usandoYT) ytPlayer.playVideo(); },
                onError: function () {
                    musicaActual++;
                    if (musicaActual < MUSICA_YT.length) {
                        ytPlayer.loadVideoById({ videoId: MUSICA_YT[musicaActual] });
                    }
                },
                onStateChange: function (e) {
                    // repetir la canción cuando termine
                    if (e.data === 0) ytPlayer.playVideo();
                }
            }
        });
    };
    cargarYT();

    function iniciarMusica() {
        btnSonido.hidden = false;
        var p = audioLocal.play();
        if (p && p.catch) {
            p.catch(function () {
                // No hay mp3 local: usamos YouTube
                usandoYT = true;
                if (ytListo) ytPlayer.playVideo();
            });
        }
    }
    btnSonido.addEventListener('click', function () {
        silenciado = !silenciado;
        audioLocal.muted = silenciado;
        if (ytListo) { silenciado ? ytPlayer.mute() : ytPlayer.unMute(); }
        btnSonido.textContent = silenciado ? '🔇' : '🔊';
    });

    // ---------- Collage en mosaico ----------
    var imagenes = [];           // imágenes ya cargadas (para saber su forma)
    function precargar() {
        return Promise.all(FOTOS.map(function (src) {
            return new Promise(function (res) {
                var im = new Image();
                im.onload = function () { res(im); };
                im.onerror = function () { res(null); };
                im.src = src;
            });
        })).then(function (lista) { imagenes = lista; });
    }
    var listas = precargar();

    // Reparte las fotos en filas (en orden) para que el mosaico llene todo el espacio
    function calcularMosaico(W, H, GAP) {
        var asp = imagenes.map(function (im) { return im ? im.naturalWidth / im.naturalHeight : 1; });
        var n = asp.length, total = asp.reduce(function (a, b) { return a + b; }, 0);
        var mejor = null;

        for (var R = 2; R <= 7; R++) {
            var T = total / R;
            // programación dinámica: partir en R grupos seguidos con sumas parecidas
            var INF = 1e12, costo = [], corte = [];
            for (var r = 0; r <= R; r++) { costo.push(new Array(n + 1).fill(INF)); corte.push(new Array(n + 1).fill(0)); }
            costo[0][0] = 0;
            for (var r2 = 1; r2 <= R; r2++) {
                for (var j = r2; j <= n; j++) {
                    for (var i = r2 - 1; i < j; i++) {
                        var s = 0; for (var k = i; k < j; k++) s += asp[k];
                        var c = costo[r2 - 1][i] + (s - T) * (s - T);
                        if (c < costo[r2][j]) { costo[r2][j] = c; corte[r2][j] = i; }
                    }
                }
            }
            var filas = [], fin = n;
            for (var r3 = R; r3 >= 1; r3--) { var ini = corte[r3][fin]; filas.unshift([ini, fin]); fin = ini; }

            var alturas = filas.map(function (f) {
                var s = 0; for (var k = f[0]; k < f[1]; k++) s += asp[k];
                return (W - (f[1] - f[0] - 1) * GAP) / s;
            });
            var suma = alturas.reduce(function (a, b) { return a + b; }, 0) + (R - 1) * GAP;
            var desvio = Math.abs(suma - H) / H;
            if (!mejor || desvio < mejor.desvio) mejor = { filas: filas, alturas: alturas, desvio: desvio, suma: suma, R: R };
        }

        // ajustar las alturas para que el mosaico llene exactamente el alto disponible
        var libre = H - (mejor.R - 1) * GAP;
        var natural = mejor.alturas.reduce(function (a, b) { return a + b; }, 0);
        var factor = libre / natural;
        var celdas = [], y = 0;
        mejor.filas.forEach(function (f, fi) {
            var hNat = mejor.alturas[fi], hFila = hNat * factor, x = 0;
            for (var k = f[0]; k < f[1]; k++) {
                var w = asp[k] * hNat;
                celdas[k] = { x: x, y: y, w: w, h: hFila };
                x += w + GAP;
            }
            y += hFila + GAP;
        });
        return celdas;
    }

    function chispas(x, y) {
        var simbolos = ['✦', '✧', '★', '❄'];
        for (var i = 0; i < 7; i++) {
            var c = document.createElement('span');
            c.className = 'chispa';
            c.textContent = simbolos[i % simbolos.length];
            var ang = (Math.PI * 2 * i) / 7;
            var d = rand(40, 85);
            c.style.left = x + 'px';
            c.style.top = y + 'px';
            c.style.setProperty('--dx', Math.cos(ang) * d + 'px');
            c.style.setProperty('--dy', Math.sin(ang) * d + 'px');
            collage.appendChild(c);
            (function (el) { setTimeout(function () { el.remove(); }, 1100); })(c);
        }
    }

    function ponerFoto(i, cel) {
        var f = document.createElement('div');
        f.className = 'foto';
        f.style.left = cel.x + 'px';
        f.style.top = cel.y + 'px';
        f.style.width = cel.w + 'px';
        f.style.height = cel.h + 'px';
        var img = document.createElement('img');
        img.src = FOTOS[i];
        img.alt = '';
        f.appendChild(img);
        collage.appendChild(f);
        chispas(cel.x + cel.w / 2, cel.y + cel.h / 2);
    }

    // ---------- Final ----------
    function confeti() {
        var simbolos = ['★', '✦', '❄', '♥'];
        var colores = ['#ffd36b', '#ffffff', '#ff4d67', '#7fe0a0'];
        for (var i = 0; i < 40; i++) {
            (function (i) {
                later(function () {
                    var c = document.createElement('span');
                    c.className = 'confeti';
                    c.textContent = simbolos[i % simbolos.length];
                    c.style.left = rand(0, 100) + 'vw';
                    c.style.color = colores[i % colores.length];
                    c.style.fontSize = rand(14, 28) + 'px';
                    c.style.animationDuration = rand(3.5, 6.5) + 's';
                    c.addEventListener('animationend', function () { c.remove(); });
                    document.body.appendChild(c);
                }, i * 120);
            })(i);
        }
    }

    function mostrarFinal() {
        collage.classList.add('atenuado');
        // la frase aparece palabra por palabra
        var palabras = frase.getAttribute('data-texto').split(' ');
        frase.innerHTML = '';
        palabras.forEach(function (p, k) {
            var s = document.createElement('span');
            s.textContent = p;
            s.style.animationDelay = k * 0.4 + 's';
            frase.appendChild(s);
        });
        finalBox.classList.add('visible');
        var espera = palabras.length * 400 + 2600;
        later(function () {
            feliz.classList.add('visible');
            confeti();
            later(function () { repetir.classList.add('visible'); }, 3000);
        }, espera);
    }

    // ---------- Secuencia ----------
    function empezar() {
        if (iniciado) return;
        iniciado = true;
        corazon.classList.add('explota');
        pista.classList.add('oculta');
        iniciarMusica();

        listas.then(function () {
            if (!iniciado) return;
            var W = collage.clientWidth, H = collage.clientHeight;
            var celdas = calcularMosaico(W, H, 3);
            var orden = [];
            for (var i = 0; i < FOTOS.length; i++) orden.push(i);
            mezclar(orden);                       // aparecen en lugares al azar del mosaico

            var inicio = 900;
            orden.forEach(function (idx, paso) {
                later(function () { ponerFoto(idx, celdas[idx]); }, inicio + paso * INTERVALO);
            });
            later(mostrarFinal, inicio + FOTOS.length * INTERVALO + 2000);
        });
    }

    corazon.addEventListener('click', empezar);

    repetir.addEventListener('click', function () {
        timers.forEach(clearTimeout);
        timers = [];
        collage.innerHTML = '';
        collage.classList.remove('atenuado');
        finalBox.classList.remove('visible');
        feliz.classList.remove('visible');
        repetir.classList.remove('visible');
        corazon.classList.remove('explota');
        pista.classList.remove('oculta');
        iniciado = false;
        frase.setAttribute('data-texto', frase.getAttribute('data-texto'));
        empezar();
    });

    frase.setAttribute('data-texto', frase.textContent.trim());
    frase.textContent = '';
})();
