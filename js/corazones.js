// Lluvia de corazones blancos. Al tocarlos aparece un "Te amo" animado.
(function () {
    var capa = document.createElement('div');
    capa.id = 'lluvia';
    document.body.appendChild(capa);

    var MAX = 30;      // corazones al mismo tiempo
    var activos = 0;

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function crearCorazon() {
        if (activos >= MAX) return;
        activos++;

        var c = document.createElement('div');
        c.className = 'lluvia-corazon';
        var tam = rand(18, 40);
        c.style.left = rand(2, 96) + 'vw';
        c.style.fontSize = tam + 'px';
        c.style.animationDuration = rand(7, 13) + 's';
        c.style.opacity = rand(0.55, 0.95);

        var i = document.createElement('span');
        i.textContent = '♥';
        i.style.animationDuration = rand(2.5, 4.5) + 's';
        c.appendChild(i);

        c.addEventListener('animationend', function (e) {
            if (e.target === c) { c.remove(); activos--; }
        });

        c.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            var r = c.getBoundingClientRect();
            var x = r.left + r.width / 2;
            var y = r.top + r.height / 2;
            c.remove();
            activos--;
            explotar(x, y);
        });

        capa.appendChild(c);
    }

    function explotar(x, y) {
        // Texto "Te amo"
        var t = document.createElement('div');
        t.className = 'te-amo';
        t.textContent = 'Te amo ♥';
        t.style.left = x + 'px';
        t.style.top = y + 'px';
        capa.appendChild(t);
        setTimeout(function () { t.remove(); }, 2400);

        // Mini corazones que salen disparados
        for (var n = 0; n < 8; n++) {
            var m = document.createElement('div');
            m.className = 'mini-corazon';
            m.textContent = '♥';
            var ang = (Math.PI * 2 * n) / 8 + rand(-0.2, 0.2);
            var dist = rand(40, 80);
            m.style.left = x + 'px';
            m.style.top = y + 'px';
            m.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
            m.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
            capa.appendChild(m);
            (function (el) { setTimeout(function () { el.remove(); }, 1100); })(m);
        }
    }

    // Empieza con varios y luego sigue cayendo uno cada rato
    for (var k = 0; k < 8; k++) {
        setTimeout(crearCorazon, k * 350);
    }
    setInterval(crearCorazon, 600);
})();
