const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');
const startButton = document.getElementById('startButton');
const leftButton = document.getElementById('leftButton');
const rightButton = document.getElementById('rightButton');

let width = 0;
let height = 0;
let animationId = null;
let score = 0;
let speed = 3;
let gameActive = false;
let keys = { left: false, right: false };

const player = {
  x: 0,
  y: 0,
  width: 60,
  height: 26,
  lane: 0,
  color: '#fee33b',
};

const obstacles = [];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function resetGame() {
  score = 0;
  speed = 3;
  obstacles.length = 0;
  player.lane = 0;
  player.x = width / 2;
  player.y = height - 100;
  scoreEl.textContent = score;
  messageEl.textContent = 'Gunakan tombol kiri / kanan atau sentuh tombol untuk bergerak.';
}

function drawBackground() {
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#48b99f');
  gradient.addColorStop(0.5, '#70cec7');
  gradient.addColorStop(1, '#09334a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 6; i++) {
    const laneX = width * 0.2 + i * width * 0.12;
    ctx.fillRect(laneX, 0, 4, height);
  }
}

function drawPlayer() {
  const centerX = player.x;
  const centerY = player.y;

  ctx.save();
  ctx.translate(centerX, centerY);

  // Roda
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(-24, 14, 14, 0, Math.PI * 2);
  ctx.arc(24, 14, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b2f37';
  ctx.beginPath();
  ctx.arc(-24, 14, 8, 0, Math.PI * 2);
  ctx.arc(24, 14, 8, 0, Math.PI * 2);
  ctx.fill();

  // Motor body
  ctx.fillStyle = '#f45d48';
  ctx.fillRect(-32, -6, 64, 16);
  ctx.fillRect(-16, -22, 36, 14);

  // Rider body
  ctx.fillStyle = '#2c4f7c';
  ctx.fillRect(-12, -52, 24, 30);

  // Head
  ctx.fillStyle = '#fbdd9d';
  ctx.beginPath();
  ctx.arc(0, -64, 12, 0, Math.PI * 2);
  ctx.fill();

  // Helmet
  ctx.fillStyle = '#0a72b7';
  ctx.beginPath();
  ctx.arc(0, -64, 12, 0, Math.PI);
  ctx.fill();

  ctx.restore();
}

function drawObstacle(obstacle) {
  ctx.save();
  ctx.translate(obstacle.x, obstacle.y);

  ctx.fillStyle = '#620e63';
  ctx.fillRect(-obstacle.size / 2, -obstacle.size / 2, obstacle.size, obstacle.size);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(-obstacle.size / 2 + 8, -obstacle.size / 2 + 8, obstacle.size - 16, obstacle.size - 16);

  ctx.restore();
}

function createObstacle() {
  const lanes = [width * 0.3, width * 0.5, width * 0.7];
  const lane = lanes[Math.floor(Math.random() * lanes.length)];
  obstacles.push({ x: lane, y: -60, size: 50 });
}

function updateObstacles() {
  for (const obstacle of obstacles) {
    obstacle.y += speed;
  }
  while (obstacles.length && obstacles[0].y > height + 60) {
    obstacles.shift();
  }
}

function checkCollisions() {
  for (const obstacle of obstacles) {
    const dx = Math.abs(obstacle.x - player.x);
    const dy = Math.abs(obstacle.y - player.y + 10);
    if (dx < 40 && dy < 36) {
      return true;
    }
  }
  return false;
}

function updatePlayer() {
  const moveAmount = 5;
  if (keys.left) {
    player.x -= moveAmount;
  }
  if (keys.right) {
    player.x += moveAmount;
  }
  const minX = 60;
  const maxX = width - 60;
  player.x = Math.min(maxX, Math.max(minX, player.x));
}

function drawScore() {
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText(`Skor: ${score}`, 18, 32);
}

function gameLoop() {
  drawBackground();
  drawScore();

  updatePlayer();
  drawPlayer();

  if (Math.random() < 0.02 + score * 0.0002) {
    createObstacle();
  }

  updateObstacles();
  for (const obstacle of obstacles) {
    drawObstacle(obstacle);
  }

  if (checkCollisions()) {
    endGame();
    return;
  }

  score += 1;
  scoreEl.textContent = score;
  speed = 3 + Math.min(score * 0.01, 3);
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (gameActive) return;
  gameActive = true;
  resetGame();
  messageEl.textContent = 'Game dimulai! Awas rintangan.';
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  gameActive = false;
  cancelAnimationFrame(animationId);
  messageEl.textContent = `Game selesai! Skor akhir: ${score}. Tekan Mulai Game untuk coba lagi.`;
}

function attachEvents() {
  window.addEventListener('resize', () => {
    resizeCanvas();
    resetGame();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      keys.left = true;
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      keys.right = true;
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      keys.left = false;
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      keys.right = false;
    }
  });

  leftButton.addEventListener('touchstart', (event) => {
    event.preventDefault();
    keys.left = true;
  });
  leftButton.addEventListener('touchend', (event) => {
    event.preventDefault();
    keys.left = false;
  });
  rightButton.addEventListener('touchstart', (event) => {
    event.preventDefault();
    keys.right = true;
  });
  rightButton.addEventListener('touchend', (event) => {
    event.preventDefault();
    keys.right = false;
  });

  startButton.addEventListener('click', startGame);
}

resizeCanvas();
resetGame();
attachEvents();
