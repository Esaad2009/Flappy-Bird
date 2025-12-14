const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const restartBtn = document.getElementById("restart");
const finalScoreText = document.getElementById("finalScore");

let bird, pipes, score, frame, gameOver;
let animationId;

const gravity = 0.55;
const jump = -9;
const pipeGap = 150;
const pipeWidth = 65;

/* BIRD ANIMATION STATE */
let wingPhase = 0;

/* RESET */
function resetGame() {
  cancelAnimationFrame(animationId);

  bird = {
    x: 90,
    y: canvas.height / 2,
    vel: 0,
    rotation: 0
  };

  pipes = [];
  score = 0;
  frame = 0;
  gameOver = false;

  overlay.style.display = "none";
}

/* INPUT */
function flap() {
  if (!gameOver) bird.vel = jump;
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") gameOver ? restartGame() : flap();
});

canvas.addEventListener("mousedown", () => {
  gameOver ? restartGame() : flap();
});

canvas.addEventListener("touchstart", e => {
  e.preventDefault();
  gameOver ? restartGame() : flap();
});

/* PIPES */
function addPipe() {
  const top = Math.random() * (canvas.height - pipeGap - 160) + 60;
  pipes.push({
    x: canvas.width,
    top,
    bottom: canvas.height - top - pipeGap,
    scored: false
  });
}

/* UPDATE */
function update() {
  bird.vel += gravity;
  bird.y += bird.vel;

  bird.rotation = Math.min(Math.max(bird.vel * 0.04, -0.5), 1);

  if (frame % 110 === 0) addPipe();

  pipes.forEach(p => {
    p.x -= 2.2;

    if (
      bird.x + 18 > p.x &&
      bird.x - 18 < p.x + pipeWidth &&
      (bird.y - 14 < p.top ||
       bird.y + 14 > canvas.height - p.bottom)
    ) {
      gameOver = true;
    }

    if (!p.scored && p.x + pipeWidth < bird.x) {
      score++;
      p.scored = true;
    }
  });

  pipes = pipes.filter(p => p.x + pipeWidth > 0);

  if (bird.y < 0 || bird.y > canvas.height) gameOver = true;
}

/* DRAW 3D PIPE */
function drawPipe(x, y, w, h) {
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#2e7d32");
  grad.addColorStop(0.5, "#66bb6a");
  grad.addColorStop(1, "#1b5e20");

  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(x + w - 6, y, 6, h);
}

/* DRAW 3D BIRD WITH FLAPPING WING */
function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  wingPhase += 0.2;

  // Body gradient
  const bodyGrad = ctx.createRadialGradient(-5, -5, 4, 0, 0, 18);
  bodyGrad.addColorStop(0, "#fff59d");
  bodyGrad.addColorStop(1, "#fbc02d");

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  ctx.save();
  ctx.rotate(Math.sin(wingPhase) * 0.6);
  ctx.fillStyle = "#ffeb3b";
  ctx.beginPath();
  ctx.ellipse(-8, 2, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eye
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(6, -4, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = "#ff9800";
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(24, -4);
  ctx.lineTo(24, 4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/* DRAW */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  pipes.forEach(p => {
    drawPipe(p.x, 0, pipeWidth, p.top);
    drawPipe(
      p.x,
      canvas.height - p.bottom,
      pipeWidth,
      p.bottom
    );
  });

  drawBird();

  ctx.fillStyle = "#fff";
  ctx.font = "28px Arial";
  ctx.textAlign = "center";
  ctx.fillText(score, canvas.width / 2, 50);
}

/* LOOP */
function loop() {
  if (!gameOver) {
    update();
    draw();
    frame++;
    animationId = requestAnimationFrame(loop);
  } else {
    finalScoreText.textContent = `Score: ${score}`;
    overlay.style.display = "flex";
  }
}

/* RESTART */
function restartGame() {
  resetGame();
  loop();
}

restartBtn.onclick = restartGame;

/* START */
resetGame();
loop();
