// Canciones de ejemplo (usamos pistas libres de SoundHelix)
const playlistSongs = {
    'top-brasil': [
        { name: 'Funk do Sol', artist: 'DJ BR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
        { name: 'Samba Rock', artist: 'Grupo Raça', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    ],
    'pop-hits': [
        { name: 'Dance Again', artist: 'J. Lo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
        { name: 'Summer Love', artist: 'Calvin Harris', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
    ],
    'hot-mix': [
        { name: 'Electric', artist: 'R3HAB', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
        { name: 'Fire', artist: 'Alan Walker', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
    ],
    'sucessos': [
        { name: 'Trem-Bala', artist: 'Ana Vilela', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' },
        { name: 'Epitáfio', artist: 'Titãs', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
    ],
    'hits-em-alta': [
        { name: 'Blinding Lights', artist: 'The Weeknd', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3' },
        { name: 'Levitating', artist: 'Dua Lipa', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3' },
    ],
    'minhas-musicas': [
        { name: 'Mi Nueva Canción', artist: 'Tu Artista', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    ],
    // Playlists del sidebar (se mapean a las anteriores)
    'favoritas': 'top-brasil',
    'love-songs': 'pop-hits',
    'treino': 'hot-mix'
};

// Estado
let currentPlaylist = [];
let currentSongIndex = 0;
let isPlaying = false;
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-pause');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const progressBar = document.getElementById('progress-bar');
const currentTimeSpan = document.getElementById('current-time');
const durationSpan = document.getElementById('duration');
const volumeControl = document.getElementById('volume-control');
const trackNameSpan = document.querySelector('.track-name');
const artistNameSpan = document.querySelector('.artist-name');

// Función para cargar una playlist a partir de una clave
function loadPlaylist(key) {
    let songs = playlistSongs[key];
    if (!songs) {
        // Si la clave no existe, intentar como alias (ej: favoritas -> top-brasil)
        const alias = playlistSongs[key];
        if (alias && typeof alias === 'string') {
            songs = playlistSongs[alias];
        }
    }
    if (!songs || !Array.isArray(songs) || songs.length === 0) {
        // Fallback: usar top-brasil
        songs = playlistSongs['top-brasil'];
    }
    currentPlaylist = songs;
    currentSongIndex = 0;
    playSong(currentSongIndex);
}

// Reproducir una canción por índice
function playSong(index) {
    if (!currentPlaylist || currentPlaylist.length === 0) {
        // Si no hay canciones, mostrar mensaje
        trackNameSpan.textContent = 'Ninguna música toca...';
        artistNameSpan.textContent = '';
        audio.pause();
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        return;
    }
    const song = currentPlaylist[index];
    audio.src = song.url;
    trackNameSpan.textContent = song.name;
    artistNameSpan.textContent = song.artist;
    audio.load();
    audio.play().catch(e => console.log('Error al reproducir:', e));
    isPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
}

// Evento para las tarjetas de playlists populares
document.querySelectorAll('.playlist-card').forEach(card => {
    card.addEventListener('click', () => {
        const playlistKey = card.dataset.playlist;
        if (playlistKey) {
            loadPlaylist(playlistKey);
        }
    });
});

// Evento para los ítems del sidebar (Favoritas, Love Songs, Treino)
document.querySelectorAll('.playlists ul li').forEach(item => {
    item.addEventListener('click', () => {
        const playlistKey = item.dataset.playlist;
        if (playlistKey) {
            loadPlaylist(playlistKey);
        }
    });
});

// Controles de reproducción
playBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        isPlaying = true;
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
        audio.pause();
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
});

prevBtn.addEventListener('click', () => {
    if (currentPlaylist && currentPlaylist.length > 0) {
        currentSongIndex = (currentSongIndex - 1 + currentPlaylist.length) % currentPlaylist.length;
        playSong(currentSongIndex);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentPlaylist && currentPlaylist.length > 0) {
        currentSongIndex = (currentSongIndex + 1) % currentPlaylist.length;
        playSong(currentSongIndex);
    }
});

// Barra de progreso
audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;
        currentTimeSpan.textContent = formatTime(audio.currentTime);
        durationSpan.textContent = formatTime(audio.duration);
    }
});

progressBar.addEventListener('input', () => {
    if (audio.duration) {
        const time = (progressBar.value / 100) * audio.duration;
        audio.currentTime = time;
    }
});

// Volumen
volumeControl.addEventListener('input', () => {
    audio.volume = volumeControl.value;
});

// Cuando termina la canción, pasar a la siguiente
audio.addEventListener('ended', () => {
    if (currentPlaylist && currentPlaylist.length > 0) {
        currentSongIndex = (currentSongIndex + 1) % currentPlaylist.length;
        playSong(currentSongIndex);
    }
});

// Utils
function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
}