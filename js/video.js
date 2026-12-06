// Reproductor de "La Pareja Ideal". Si un video está borrado o no permite
// incrustarse, la página prueba automáticamente con el siguiente de la lista.
(function () {
    var CANDIDATOS = [
        'DiLIILpw6EU',
        'fqlNuMYED94',
        'ZfU5CIJz23c',
        'fFTKBj_Ezv0',
        'gk5-XM82QJw',
        'lKxLKGqxYBw',
        'WT36V0LNu08'
    ];
    var actual = 0;
    var player = null;

    function sinVideo() {
        var marco = document.querySelector('.video-marco');
        marco.innerHTML = '<p class="sin-video">No pude cargar el video aquí 😢<br>Usa el enlace de abajo para verlo en YouTube.</p>';
    }

    function siguiente() {
        actual++;
        if (actual >= CANDIDATOS.length) { sinVideo(); return; }
        player.loadVideoById({ videoId: CANDIDATOS[actual] });
        player.pauseVideo();           // que no empiece solo
    }

    // Si pones tu propio archivo en video/pareja-ideal.mp4, se usa ese (es lo más seguro)
    var usaLocal = false;
    fetch('video/pareja-ideal.mp4', { method: 'HEAD' }).then(function (r) {
        if (r.ok) {
            usaLocal = true;
            if (player && player.destroy) player.destroy();
            document.querySelector('.video-marco').innerHTML =
                '<video src="video/pareja-ideal.mp4" controls playsinline style="width:100%;height:100%"></video>';
        }
    }).catch(function () {});

    window.onYouTubeIframeAPIReady = function () {
        if (usaLocal) return;
        player = new YT.Player('reproductor', {
            width: '100%', height: '100%',
            videoId: CANDIDATOS[0],
            playerVars: { rel: 0, playsinline: 1 },
            events: { onError: siguiente }
        });
    };

    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
})();
