const videoInput = document.getElementById('videoInput');
const uploadBtn = document.getElementById('uploadBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const asciiOutput = document.getElementById('asciiOutput');

// Karakters van donker (spatie) naar licht (@)
const ASCII_CHARS = " .:-=+*#%@";
const WIDTH = 120; // Aantal tekens in de breedte

// 1. Open de bestandsverkenner als je op de knop klikt
uploadBtn.addEventListener('click', () => {
  videoInput.click();
});

// 2. Laad het gekozen filmpje in
videoInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const url = URL.createObjectURL(file);
  video.src = url;
  
  video.onloadeddata = () => {
    playPauseBtn.disabled = false;
    video.play();
    renderFrame();
  };
});

// 3. Play / Pauze knop
playPauseBtn.addEventListener('click', () => {
  if (video.paused) {
    video.play();
    renderFrame();
  } else {
    video.pause();
  }
});

// 4. Scan elk frame en zet het om naar ASCII
function renderFrame() {
  if (video.paused || video.ended) return;

  // Bereken de juiste hoogte (0.55 corrigeert omdat letters hoger zijn dan breed)
  const aspectRatio = video.videoHeight / video.videoWidth;
  const height = Math.floor(WIDTH * aspectRatio * 0.55);

  canvas.width = WIDTH;
  canvas.height = height;

  // Teken het huidige videoframe op het onzichtbare canvas
  ctx.drawImage(video, 0, 0, WIDTH, height);
  const imageData = ctx.getImageData(0, 0, WIDTH, height).data;

  let asciiFrame = "";

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const offset = (y * WIDTH + x) * 4;
      const r = imageData[offset];
      const g = imageData[offset + 1];
      const b = imageData[offset + 2];

      // Bereken de helderheid van de pixel (0 tot 255)
      const brightness = (r + g + b) / 3;

      // Koppel de helderheid aan een ASCII-karakter
      const charIndex = Math.floor((brightness / 255) * (ASCII_CHARS.length - 1));
      asciiFrame += ASCII_CHARS[charIndex];
    }
    asciiFrame += "\n"; // Nieuwe regel na elke rij pixels
  }

  asciiOutput.textContent = asciiFrame;

  // Herhaal dit voor het volgende frame
  requestAnimationFrame(renderFrame);
}
