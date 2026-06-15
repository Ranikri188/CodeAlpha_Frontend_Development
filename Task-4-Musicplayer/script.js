document.addEventListener('DOMContentLoaded', () => {

  // ---------- Playlist data ----------
  // Replace the `src` and `cover` values with your own audio file paths
  // and cover image paths. Audio files can be local (e.g. "songs/track1.mp3")
  // or full URLs.
  const tracks = [
    {
      title: 'Morning Light',
      artist: 'Aria Skye',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80'
    },
    {
      title: 'Night Drive',
      artist: 'Lumen Pulse',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80'
    },
    {
      title: 'Open Sky',
      artist: 'Coral Drift',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      cover: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300&q=80'
    },
    {
      title: 'Slow Tide',
      artist: 'Marina Glass',
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      cover: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=300&q=80'
    }
  ];

  // ---------- DOM refs ----------
  const audio = document.getElementById('audio');
  const cover = document.getElementById('cover');
  const art = document.getElementById('art');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const progress = document.getElementById('progress');
  const currentTimeEl = document.getElementById('currentTime');
  const durationEl = document.getElementById('duration');
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const repeatBtn = document.getElementById('repeatBtn');
  const volume = document.getElementById('volume');
  const playlistEl = document.getElementById('playlist');

  let currentIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let isRepeat = false;

  // ---------- Helpers ----------
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds === Infinity) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  function loadTrack(index, autoplay = false) {
    currentIndex = index;
    const track = tracks[currentIndex];

    audio.src = track.src;
    cover.src = track.cover;
    cover.alt = `${track.title} cover art`;
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;

    progress.value = 0;
    updateProgressFill(0);
    currentTimeEl.textContent = '0:00';
    durationEl.textContent = '0:00';

    highlightPlaylist();

    if (autoplay) {
      audio.play().catch(() => {});
    }
  }

  function updateProgressFill(percent) {
    progress.style.background = `linear-gradient(to right, var(--accent) ${percent}%, var(--track-bg) ${percent}%)`;
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    playIcon.style.display = playing ? 'none' : 'block';
    pauseIcon.style.display = playing ? 'block' : 'none';
    playBtn.title = playing ? 'Pause' : 'Play';
    art.classList.toggle('playing', playing);
  }

  function togglePlay() {
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  }

  function getNextIndex() {
    if (isShuffle) {
      if (tracks.length === 1) return 0;
      let next;
      do {
        next = Math.floor(Math.random() * tracks.length);
      } while (next === currentIndex);
      return next;
    }
    return (currentIndex + 1) % tracks.length;
  }

  function getPrevIndex() {
    return (currentIndex - 1 + tracks.length) % tracks.length;
  }

  function playNext() {
    loadTrack(getNextIndex(), true);
  }

  function playPrev() {
    // If more than 3s in, restart current track; else go to previous
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(getPrevIndex(), true);
  }

  // ---------- Playlist rendering ----------
  function renderPlaylist() {
    playlistEl.innerHTML = '';
    tracks.forEach((track, i) => {
      const item = document.createElement('div');
      item.className = 'playlist-item';
      item.dataset.index = i;

      item.innerHTML = `
        <div class="pl-info">
          <span class="pl-title">${track.title}</span>
          <span class="pl-artist">${track.artist}</span>
        </div>
        <span class="pl-duration" data-duration="${i}">--:--</span>
      `;

      item.addEventListener('click', () => loadTrack(i, true));
      playlistEl.appendChild(item);
    });
    highlightPlaylist();
    preloadDurations();
  }

  function highlightPlaylist() {
    document.querySelectorAll('.playlist-item').forEach((item, i) => {
      item.classList.toggle('active', i === currentIndex);
    });
  }

  // Preload durations for playlist display without blocking main playback
  function preloadDurations() {
    tracks.forEach((track, i) => {
      const tempAudio = new Audio();
      tempAudio.preload = 'metadata';
      tempAudio.src = track.src;
      tempAudio.addEventListener('loadedmetadata', () => {
        const el = document.querySelector(`.pl-duration[data-duration="${i}"]`);
        if (el) el.textContent = formatTime(tempAudio.duration);
      });
    });
  }

  // ---------- Event listeners ----------
  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', playNext);
  prevBtn.addEventListener('click', playPrev);

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
  });

  repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
  });

  audio.addEventListener('play', () => setPlayingUI(true));
  audio.addEventListener('pause', () => setPlayingUI(false));

  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
    progress.max = audio.duration || 0;
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    progress.value = audio.currentTime;
    progress.max = audio.duration;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    const percent = (audio.currentTime / audio.duration) * 100;
    updateProgressFill(percent);
  });

  audio.addEventListener('ended', () => {
    if (isRepeat) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      playNext();
    }
  });

  progress.addEventListener('input', () => {
    const percent = (progress.value / (audio.duration || 1)) * 100;
    updateProgressFill(percent);
  });

  progress.addEventListener('change', () => {
    audio.currentTime = progress.value;
  });

  volume.addEventListener('input', () => {
    audio.volume = volume.value;
    const percent = volume.value * 100;
    volume.style.background = `linear-gradient(to right, var(--accent) ${percent}%, var(--track-bg) ${percent}%)`;
  });

  // ---------- Keyboard support ----------
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;

    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight') {
      playNext();
    } else if (e.key === 'ArrowLeft') {
      playPrev();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      volume.value = Math.min(1, parseFloat(volume.value) + 0.05);
      volume.dispatchEvent(new Event('input'));
      audio.volume = volume.value;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      volume.value = Math.max(0, parseFloat(volume.value) - 0.05);
      volume.dispatchEvent(new Event('input'));
      audio.volume = volume.value;
    }
  });

  // ---------- Init ----------
  audio.volume = volume.value;
  volume.dispatchEvent(new Event('input'));
  renderPlaylist();
  loadTrack(0, false);
});
