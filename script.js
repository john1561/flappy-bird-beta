const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const skinMap = {
  flappybird3: "flappybird3.png",
  pink: "pinkbird.png",
  zombie: "zombiebird.png",
  blue: "bluebird.png",
  lizard: "lizardbird.png",
  einstein: "einsteinbird.png"
};

const equippedSkin = localStorage.getItem("equippedSkin") || "flappybird3";
const bee = new Image();
bee.src = `source/${skinMap[equippedSkin] || "flappybird3.png"}`;

const bg = new Image();
bg.src = "source/cloud.gif";

let bgX = 0;
const bgSpeed = 1.2; // controls background scroll speed

let beeX = 50, beeY = 200;
let beeWidth = 34, beeHeight = 34;
let velocityY = 0, gravity = 0.2, flapPower = -7.5;

const blockWidth = 60, blockSpeed = 3.5;
const blockSpacing = 450;

const coinMultiplier = 2;
let score = 0;
let earnedCoins = 0;
let coins = parseInt(localStorage.getItem("coins")) || 0;
let highScore = parseInt(localStorage.getItem("highScore")) || 0;

let gameStarted = false, gameOver = false;

let questions = [
  { q: "1 + 1 = ?", a: [2, 3], correct: 2 },
  { q: "3 + 2 = ?", a: [4, 5], correct: 5 },
  { q: "6 - 1 = ?", a: [4, 5], correct: 5 },
  { q: "5 x 2 = ?", a: [10, 12], correct: 10 },
  { q: "9 / 3 = ?", a: [2, 3], correct: 3 },
  { q: "10 - 4 = ?", a: [6, 5], correct: 6 },
  { q: "8 + 1 = ?", a: [9, 10], correct: 9 },
  { q: "12 / 4 = ?", a: [3, 2], correct: 3 },
  { q: "7 + 2 = ?", a: [8, 9], correct: 9 },
  { q: "6 x 1 = ?", a: [6, 7], correct: 6 }
];

let blocks = [];

function resetGame() {
  beeY = 200;
  velocityY = 0;
  score = 0;
  earnedCoins = 0;
  blocks = [];
  gameOver = false;
  newQuestion();
}

function newQuestion() {
  const q = questions[Math.floor(Math.random() * questions.length)];
  const shuffled = [...q.a];
  if (Math.random() < 0.5) shuffled.reverse();
  let lastX = blocks.length > 0 ? blocks[blocks.length - 1].x : canvas.width;
  blocks.push({
    x: lastX + blockSpacing,
    q: q.q,
    topAns: shuffled[0],
    bottomAns: shuffled[1],
    correct: q.correct,
    answered: false
  });
}

function drawBee() {
  ctx.drawImage(bee, beeX, beeY, beeWidth, beeHeight);
}

function drawQuestion() {
  const firstUnanswered = blocks.find(b => !b.answered);
  if (!firstUnanswered) return;

  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(60, 10, 240, 40);

  ctx.fillStyle = "yellow";
  ctx.font = "bold 20px Arial";
  ctx.textAlign = "center";
  ctx.shadowColor = "black";
  ctx.shadowBlur = 4;
  ctx.fillText(firstUnanswered.q, canvas.width / 2, 38);
  ctx.shadowBlur = 0;
  ctx.textAlign = "start";
}

function drawBlocks() {
  for (let block of blocks) {
    ctx.fillStyle = "#555";
    ctx.fillRect(block.x, 0, blockWidth, canvas.height);

    ctx.fillStyle = "blue";
    ctx.fillRect(block.x, 0, blockWidth, canvas.height / 2);
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText(block.topAns, block.x + 15, canvas.height / 4);

    ctx.fillStyle = "red";
    ctx.fillRect(block.x, canvas.height / 2, blockWidth, canvas.height / 2);
    ctx.fillStyle = "white";
    ctx.fillText(block.bottomAns, block.x + 15, canvas.height * 0.75);
  }
}

function drawScore() {
  ctx.fillStyle = "black";
  ctx.font = "bold 20px Courier New";
  ctx.textAlign = "left";
  ctx.fillText("High Score = " + highScore, 10, 590);
  ctx.fillText("Score      = " + score, 10, 620);
}

function drawStartOrGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.textAlign = "center";

  if (gameOver) {
    ctx.fillText("Game Over", canvas.width / 2, 240);
    ctx.fillText("You earned:", canvas.width / 2, 280);
    ctx.fillText("Score = " + score, canvas.width / 2, 310);
    ctx.fillText("Coins = " + earnedCoins, canvas.width / 2, 340);
    ctx.fillText("Click or tap to restart", canvas.width / 2, 380);
  } else {
    ctx.fillText("Flappy Math Bee", canvas.width / 2, 280);
    ctx.fillText("Click or tap to start", canvas.width / 2, 320);
  }

  ctx.textAlign = "start";
}

function isColliding(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function endGame() {
  earnedCoins = score * coinMultiplier;
  coins += earnedCoins;
  localStorage.setItem("coins", coins);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
  }

  gameOver = true;
  gameStarted = false;
}

function moveBlocks(deltaTime) {
  for (let block of blocks) {
    block.x -= blockSpeed * deltaTime;

    const correct = block.correct;
    const hitTop = isColliding(beeX, beeY, beeWidth, beeHeight, block.x, 0, blockWidth, canvas.height / 2);
    const hitBottom = isColliding(beeX, beeY, beeWidth, beeHeight, block.x, canvas.height / 2, blockWidth, canvas.height / 2);

    if (!block.answered && (hitTop || hitBottom)) {
      block.answered = true;
      const hitCorrect = (hitTop && block.topAns === correct) || (hitBottom && block.bottomAns === correct);
      if (hitCorrect) {
        score++;
        newQuestion();
      } else {
        endGame();
        return;
      }
    }

    const hitRed = !block.answered && hitBottom && block.bottomAns !== correct;
    const hitGray = !hitTop && !hitBottom && isColliding(beeX, beeY, beeWidth, beeHeight, block.x, 0, blockWidth, canvas.height);

    if (hitRed || hitGray) {
      endGame();
      return;
    }

    if (block.x + blockWidth < 0 && !block.answered) {
      endGame();
      return;
    }
  }

  if (beeY < 0 || beeY + beeHeight > canvas.height) {
    endGame();
    return;
  }

  if (blocks.length > 3) blocks.shift();
}

let lastTime = performance.now();

function update(currentTime) {
  const deltaTime = (currentTime - lastTime) / 16.67;
  lastTime = currentTime;
  requestAnimationFrame(update);

  // Move background
  bgX -= bgSpeed * deltaTime;
  if (bgX <= -canvas.width) bgX = 0;

  // Draw scrolling background
  if (bg.complete) {
    ctx.drawImage(bg, bgX, 0, canvas.width, canvas.height);
    ctx.drawImage(bg, bgX + canvas.width, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = "#cceeff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (!gameStarted) {
    drawBee();
    drawBlocks();
    drawScore();
    drawStartOrGameOver();
    return;
  }

  if (!gameOver) {
    velocityY += gravity * deltaTime;
    beeY += velocityY * deltaTime;
    drawBee();
    drawQuestion();
    drawBlocks();
    drawScore();
    moveBlocks(deltaTime);
  }
}

function flap() {
  if (!gameStarted) {
    resetGame();
    gameStarted = true;
  }
  velocityY = flapPower;
}

function equipSkin(skinName) {
  localStorage.setItem("equippedSkin", skinName);
  bee.src = `source/${skinMap[skinName] || "flappybird3.png"}`;
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") flap();
});

canvas.addEventListener("click", flap);
canvas.addEventListener("touchstart", flap);

requestAnimationFrame(update);
