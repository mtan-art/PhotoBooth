const startBtn = document.getElementById('startBtn');
const snapBtn = document.getElementById('snapBtn');
const downloadBtn = document.getElementById('downloadBtn');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const stripContainer = document.getElementById('stripContainer');
const ctx = canvas.getContext('2d');

let stream = null;
let photos = [];

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    video.classList.remove('hidden');
    snapBtn.classList.remove('hidden');
    startBtn.disabled = true;
  } catch (err) {
    alert('Cannot access camera: ' + err);
  }
}

function takePhoto() {
  const w = video.videoWidth;
  const h = video.videoHeight;
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(video, 0, 0);
  const dataURL = canvas.toDataURL('image/png');

  photos.unshift(dataURL);
  if (photos.length > 4) photos.pop();

  renderStrip();
  downloadBtn.classList.remove('hidden');
}

function renderStrip() {
  stripContainer.innerHTML = '';
  photos.slice(0, 4).forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.className = 'strip-frame';
    stripContainer.appendChild(img);
  });
}

function downloadStrip() {
  // Combine 4 frames vertically into one canvas
  const frameWidth = canvas.width;
  const frameHeight = canvas.height;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = frameWidth;
  outCanvas.height = frameHeight * photos.length;
  const outCtx = outCanvas.getContext('2d');

  photos.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      outCtx.drawImage(img, 0, frameHeight * i, frameWidth, frameHeight);
      if (i === photos.length - 1) {
        const link = document.createElement('a');
        link.download = 'photo-strip.png';
        link.href = outCanvas.toDataURL('image/png');
        link.click();
      }
    };
    img.src = src;
  });
}

startBtn.addEventListener('click', startCamera);
snapBtn.addEventListener('click', takePhoto);
downloadBtn.addEventListener('click', downloadStrip);
