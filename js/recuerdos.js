// Pestaña de recuerdos: corazón -> fotos una por una -> frase -> Feliz Navidad
(function () {
    var FOTOS = [];
    for (var n = 1; n <= 15; n++) FOTOS.push('img/recuerdos/foto' + (n < 10 ? '0' : '') + n + '.jpg');

    var VIDEO_YT = 'Ql0S2GPVXKI';     // Mr. Magic (audio de YouTube)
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

    // ---------- Música: Mr. Magic ----------
    var audioLocal = new Audio('audio/mr-magic.mp3');
    audioLocal.loop = true;
    var ytPlayer = null, ytListo = false, usandoYT = false;

    function cargarYT() {
        var tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = function () {
        ytPlayer = new YT.Player('yt-audio', {
            width: '200', height: '200', videoId: VIDEO_YT,
            playerVars: { controls: 0, loop: 1, playlist: VIDEO_YT, playsinline: 1 },
            events: { onReady: function () { ytListo = true; if (usandoYT) ytPlayer.playVideo(); } }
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

    // ---------- Collage ----------
    function posiciones(n) {
        var W = escenario.clientWidth, H = escenario.clientHeight;
        var cols = H > W ? 3 : 5;
        var rows = Math.ceil(n / cols);
        var cw = W / cols, ch = H / rows;
        var w = Math.min(cw * 1.2, (ch * 1.18) / 1.2);
        var celdas = [];
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) celdas.push([c, r]);
        mezclar(celdas);
        var res = [];
        for (var i = 0; i < n; i++) {
            var cel = celdas[i];
            var x = cel[0] * cw + cw / 2 - w / 2 + rand(-0.1, 0.1) * cw;
            var y = cel[1] * ch + ch / 2 - (w * 1.2) / 2 + rand(-0.1, 0.1) * ch;
            x = Math.max(2, Math.min(W - w - 2, x));
            y = Math.max(2, Math.min(H - w * 1.2 - 2, y));
            res.push({ x: x, y: y, w: w, rot: rand(-10, 10) });
        }
        return res;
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

    function ponerFoto(i, pos) {
        var f = document.createElement('div');
        f.className = 'foto';
        f.style.left = pos.x + 'px';
        f.style.top = pos.y + 'px';
        f.style.width = pos.w + 'px';
        f.style.fontSize = pos.w + 'px';
        f.style.setProperty('--rot', pos.rot + 'deg');
        f.style.zIndex = i + 1;
        var img = document.createElement('img');
        img.src = FOTOS[i];
        img.alt = '';
        var cinta = document.createElement('span');
        cinta.className = 'cinta';
        f.appendChild(img);
        f.appendChild(cinta);
        collage.appendChild(f);
        chispas(pos.x + pos.w / 2, pos.y + pos.w * 0.6);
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

        var pos = posiciones(FOTOS.length);
        var inicio = 900;
        FOTOS.forEach(function (_, i) {
            later(function () { ponerFoto(i, pos[i]); }, inicio + i * INTERVALO);
        });
        later(mostrarFinal, inicio + FOTOS.length * INTERVALO + 2000);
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
