const audio    = document.getElementById('audio');
const fileInput = document.getElementById('fileInput');
const loader   = document.getElementById('loader');
const player   = document.getElementById('player');
const playBtn  = document.getElementById('playBtn');
const skipBack = document.getElementById('skipBack');
const skipFwd  = document.getElementById('skipFwd');
const muteBtn  = document.getElementById('muteBtn');
const loopBtn  = document.getElementById('loopBtn');
const volume   = document.getElementById('volume');
const speed    = document.getElementById('speed');
const seek     = document.getElementById('seek');
const trackName    = document.getElementById('trackName');
const currentTime  = document.getElementById('currentTime');
const durationEl   = document.getElementById('duration');
const canvas   = document.getElementById('visualizer');
const ctx      = canvas.getContext('2d');

let audioCtx, analyser, source, freqData;
let muted = false, looping = false;

// Load file
fileInput.addEventListener('change', function (e) {
  const file = e.target.files[0];
  if (!file) return;

  audio.src = URL.createObjectURL(file);
  trackName.textContent = file.name.replace(/\.[^/.]+$/, '');
  loader.style.display = 'none';
  player.style.display = 'block';

  audio.addEventListener('canplay', function () {
    audioCtx = new AudioContext();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
    canvas.width  = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    drawVisualizer();
    audio.play();
  }, { once: true });
});


function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  analyser.getByteFrequencyData(freqData);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const barW = canvas.width / freqData.length;
  for (let i = 0; i < freqData.length; i++) {
    const barH = (freqData[i] / 255) * canvas.height;
    ctx.fillStyle = `hsl(${230 + i * 2}, 70%, 60%)`;
    ctx.fillRect(i * barW, canvas.height - barH, barW - 1, barH);
  }
}

// Play / Pause
playBtn.addEventListener('click', function () {
  if (audio.paused) {
    audioCtx.resume();
    audio.play();
  } else {
    audio.pause();
  }
});

audio.addEventListener('play',  () => playBtn.textContent = 'Pause');
audio.addEventListener('pause', () => playBtn.textContent = 'Play');
audio.addEventListener('ended', () => playBtn.textContent = 'Play');


audio.addEventListener('timeupdate', function () {
  if (!audio.duration) return;
  seek.value = Math.floor(audio.currentTime);
  currentTime.textContent = fmt(audio.currentTime);
});

audio.addEventListener('loadedmetadata', function () {
  seek.max = Math.floor(audio.duration);
  durationEl.textContent = fmt(audio.duration);
});

seek.addEventListener('input', () => audio.currentTime = seek.value);

// Skip
skipBack.addEventListener('click', () => audio.currentTime = Math.max(0, audio.currentTime - 15));
skipFwd.addEventListener('click',  () => audio.currentTime = Math.min(audio.duration, audio.currentTime + 15));

// Volume
volume.addEventListener('input', () => audio.volume = volume.value);

// Mute
muteBtn.addEventListener('click', function () {
  muted = !muted;
  audio.muted = muted;
  muteBtn.textContent = muted ? 'Unmute' : 'Mute';
});

// Loop
loopBtn.addEventListener('click', function () {
  looping = !looping;
  audio.loop = looping;
  loopBtn.textContent = looping ? 'Loop: On' : 'Loop: Off';
});

// Speed
speed.addEventListener('change', () => audio.playbackRate = parseFloat(speed.value));



function fmt(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return m + ':' + s;
}
