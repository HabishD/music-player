// DOM Elements
const cover = document.getElementById('cover');
const albumFrame = document.getElementById('album-frame');
const titleLeft = document.querySelector('.meta-compact h2');
const artistLeft = document.querySelector('.meta-compact p');

const titleRight = document.getElementById('title-right');
const artistRight = document.getElementById('artist-right');

const progressContainer = document.getElementById('progress-container');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');

const prevBtn = document.getElementById('prev');
const playBtn = document.getElementById('play');
const nextBtn = document.getElementById('next');

const volumeSlider = document.getElementById('volume');
const playlistEl = document.getElementById('playlist');

const repeatBtn = document.getElementById('repeat');
const shuffleBtn = document.getElementById('shuffle');

// Create audio element
const audio = document.createElement('audio');
audio.preload = 'metadata';

// Song list (update paths & covers to match project)
const songs = [
  { title: 'Luttu Puttu', artist: 'Arjit Singh', src: 'music/song1.mp3', cover: 'images/song1.jpg' },
  { title: 'Railin Oligal', artist: 'Govind Vasandha', src: 'music/song2.mp3', cover: 'images/song2.jpg' },
  { title: 'Ordinary Person', artist: 'Anirudh  Ravichandran', src: 'music/song3.mp3', cover: 'images/song3.jpg' },
  { title: 'Wasted', artist: 'Anirudh Ravichandran', src: 'music/song4.mp3', cover: 'images/song4.jpg' }
];

let songIndex = 0;
let isPlaying = false;
let isRepeat = false;
let isShuffle = false;

// Load song
function loadSong(s) {
  titleLeft.textContent = s.title;
  artistLeft.textContent = s.artist;
  titleRight.textContent = s.title;
  artistRight.textContent = s.artist;
  audio.src = s.src;
  cover.src = s.cover;
  highlightPlaylist();
}

// Play / Pause
function playSong(){
  audio.play();
  isPlaying = true;
  playBtn.innerHTML = '<i class="fas fa-pause"></i>';
  albumFrame.classList.add('playing');
}
function pauseSong(){
  audio.pause();
  isPlaying = false;
  playBtn.innerHTML = '<i class="fas fa-play"></i>';
  albumFrame.classList.remove('playing');
}
playBtn.addEventListener('click', () => isPlaying ? pauseSong() : playSong());

// Prev / Next
prevBtn.addEventListener('click', () => {
  if(isShuffle){
    songIndex = Math.floor(Math.random()*songs.length);
  } else {
    songIndex = (songIndex - 1 + songs.length) % songs.length;
  }
  loadSong(songs[songIndex]);
  playSong();
});

nextBtn.addEventListener('click', () => {
  if(isShuffle){
    songIndex = Math.floor(Math.random()*songs.length);
  } else {
    songIndex = (songIndex + 1) % songs.length;
  }
  loadSong(songs[songIndex]);
  playSong();
});

// Progress updates
audio.addEventListener('timeupdate', () => {
  if(!audio.duration) return;
  const percent = (audio.currentTime / audio.duration) * 100;
  progress.style.width = percent + '%';

  // time formatting
  const cm = Math.floor(audio.currentTime / 60);
  const cs = Math.floor(audio.currentTime % 60).toString().padStart(2,'0');
  const dm = Math.floor(audio.duration / 60);
  const ds = Math.floor(audio.duration % 60).toString().padStart(2,'0');
  currentTimeEl.textContent = `${cm}:${cs}`;
  durationEl.textContent = `${dm}:${ds}`;
});

// Seek on click
progressContainer.addEventListener('click', (e) => {
  const rect = progressContainer.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const width = rect.width;
  if(!audio.duration) return;
  audio.currentTime = (clickX / width) * audio.duration;
});

// Auto next/ repeat handling
audio.addEventListener('ended', () => {
  if(isRepeat){
    audio.currentTime = 0;
    playSong();
  } else {
    nextBtn.click();
  }
});

// Volume
volumeSlider.addEventListener('input', () => audio.volume = volumeSlider.value);

// Playlist creation & interaction
function createPlaylist(){
  playlistEl.innerHTML = '';
  songs.forEach((s, idx) => {
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.flexDirection = 'column';
    left.style.gap = '2px';
    const t = document.createElement('span'); t.textContent = s.title; t.style.fontWeight = 600;
    const a = document.createElement('span'); a.textContent = s.artist; a.style.fontSize = '12px'; a.style.color = '#9aa6b2';
    left.appendChild(t); left.appendChild(a);
    const right = document.createElement('div');
    right.innerHTML = '<i class="fas fa-play"></i>';
    li.appendChild(left);
    li.appendChild(right);

    li.addEventListener('click', () => {
      songIndex = idx;
      loadSong(songs[songIndex]);
      playSong();
    });
    playlistEl.appendChild(li);
  });
}

function highlightPlaylist(){
  const items = playlistEl.querySelectorAll('li');
  items.forEach((li, i) => {
    li.classList.toggle('active', i === songIndex);
    const icon = li.querySelector('i');
    if(i === songIndex && isPlaying) icon.className = 'fas fa-equals'; // small visual difference
    else icon.className = 'fas fa-play';
  });
}

// Repeat / Shuffle toggles
repeatBtn && repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active', isRepeat);
  repeatBtn.style.color = isRepeat ? '#00f0ff' : '';
});
shuffleBtn && shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
  shuffleBtn.style.color = isShuffle ? '#ff39d4' : '';
});

// initialize
createPlaylist();
loadSong(songs[songIndex]);
audio.volume = Number(volumeSlider.value) || 0.8;
