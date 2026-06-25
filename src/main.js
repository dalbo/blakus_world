const canvas = document.getElementById('game');
const ctx    = canvas.getContext('2d');
canvas.width  = 800;
canvas.height = 480;
ctx.imageSmoothingEnabled = false;

const input = new Input();

let gameState   = 'menu';  // menu | playing | paused | dead | levelclear | gameover | won
let currentLvl  = 0;
let lives       = 3;
let score       = 0;
let totalCoins  = 0;

let level, player, camera;
let pauseStartMs = 0;
let levelStartMs = 0;
let levelClearT  = 0;
let deadT        = 0;
let lastTime     = null;

function loadLevel(n) {
  currentLvl = n;
  level  = new Level(n);
  player = new Player(level.spawnX, level.spawnY);
  camera = new Camera(canvas.width, canvas.height, level.width, level.height);
  snapCamera();
}

function snapCamera() {
  camera.x = Math.max(0, Math.min(player.x + player.width / 2 - canvas.width * 0.38, level.width - canvas.width));
  camera.y = Math.max(0, Math.min(player.y + player.height / 2 - canvas.height * 0.55, level.height - canvas.height));
}

function startGame() {
  lives = 3; score = 0; totalCoins = 0;
  currentLvl = 0;
  loadLevel(0);
  levelStartMs = performance.now();
  gameState = 'playing';
}

function respawnOrGameOver() {
  lives--;
  if (lives <= 0) {
    gameState = 'gameover';
  } else {
    loadLevel(currentLvl);
    levelStartMs = performance.now();
    gameState = 'playing';
  }
}

// ── Drawing helpers ───────────────────────────────────────────────────────────

function drawSky() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, level.bgTop);
  grad.addColorStop(1, level.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Distant stars
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  const stars = [[50,30],[130,60],[200,20],[310,80],[420,35],[500,70],[640,25],[720,55],[760,40],
                 [80,120],[260,140],[400,110],[580,130],[700,100],[160,160],[450,155],[650,170]];
  const sx = Math.floor(camera.x / 3);
  for (const [dx, dy] of stars) {
    ctx.fillRect(((dx + sx * 0.3) % canvas.width + canvas.width) % canvas.width, dy % (canvas.height / 2), 2, 2);
  }
}

function drawHUD() {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, canvas.width, 36);
  ctx.font = 'bold 13px monospace';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#cc44ff';
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES ♥ ${lives}`, 14, 18);

  ctx.fillStyle = '#ffd700';
  ctx.textAlign = 'center';
  ctx.fillText(`COINS ${String(totalCoins).padStart(4,'0')}`, canvas.width / 2, 18);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${String(score).padStart(6,'0')}`, canvas.width - 14, 18);

  // Level name top-centre, small
  ctx.fillStyle = '#6a4a8a';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(level.name, canvas.width / 2, 30);
}

function drawCenteredText(top, col, size, text) {
  ctx.fillStyle = col;
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, canvas.width / 2, top);
}

function drawMenu(ts) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#020010');
  grad.addColorStop(1, '#080020');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Floating star decorations
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  [[60,40],[170,70],[290,30],[420,80],[540,50],[680,35],[750,65],
   [100,150],[250,130],[390,160],[510,120],[660,145]].forEach(([x, y]) => {
    ctx.fillRect(x, y, 2, 2);
  });

  ctx.textBaseline = 'alphabetic';
  drawCenteredText(canvas.height/2 - 80, '#3a1a5a', 18, 'welcome to');
  drawCenteredText(canvas.height/2 - 20, '#cc44ff', 72, 'BLAKUS WORLD');
  // Subtitle glow
  ctx.shadowColor = '#cc44ff';
  ctx.shadowBlur = 30;
  drawCenteredText(canvas.height/2 - 20, '#cc44ff', 72, 'BLAKUS WORLD');
  ctx.shadowBlur = 0;

  if (Math.floor(ts / 500) % 2 === 0) {
    drawCenteredText(canvas.height/2 + 40, '#ffffff', 16, 'press SPACE to start');
  }

  drawCenteredText(canvas.height/2 + 80, '#4a2a6a', 11, 'ARROWS / WASD to move  ·  SPACE or W to jump  ·  Z / SHIFT to run');
  drawCenteredText(canvas.height/2 + 98, '#4a2a6a', 11, 'P pause  ·  M menu');
}

function drawPause(ts) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';
  drawCenteredText(canvas.height/2 - 10, '#ffffff', 44, 'PAUSED');
  if (Math.floor(ts / 500) % 2 === 0)
    drawCenteredText(canvas.height/2 + 30, '#cc44ff', 14, 'press P or SPACE to resume');
  drawCenteredText(canvas.height/2 + 58, '#4a2a6a', 11, 'M for menu');
}

function drawLevelClear(ts) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';
  drawCenteredText(canvas.height/2 - 30, '#ffd700', 40, 'LEVEL CLEAR!');
  drawCenteredText(canvas.height/2 + 20, '#cc44ff', 18, level.name + ' COMPLETE');
  if (Math.floor(ts / 500) % 2 === 0)
    drawCenteredText(canvas.height/2 + 60, '#ffffff', 14, 'press SPACE to continue');
}

function drawGameOver(ts) {
  ctx.fillStyle = '#020008';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';
  drawCenteredText(canvas.height/2 - 20, '#ff2244', 54, 'GAME OVER');
  drawCenteredText(canvas.height/2 + 40, '#888888', 13, `SCORE: ${score}   COINS: ${totalCoins}`);
  if (Math.floor(ts / 500) % 2 === 0)
    drawCenteredText(canvas.height/2 + 80, '#ffffff', 14, 'press SPACE to try again');
}

function drawWin(ts) {
  ctx.fillStyle = '#020010';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';
  drawCenteredText(canvas.height/2 - 50, '#ffd700', 48, 'YOU WIN!');
  drawCenteredText(canvas.height/2 + 10, '#cc44ff', 22, 'BLAKUS WORLD COMPLETE');
  drawCenteredText(canvas.height/2 + 50, '#aaaaaa', 15, `FINAL SCORE: ${score}   COINS: ${totalCoins}`);
  if (Math.floor(ts / 500) % 2 === 0)
    drawCenteredText(canvas.height/2 + 90, '#ffffff', 14, 'press SPACE to play again');
}

function drawScene() {
  drawSky();
  ctx.save();
  camera.apply(ctx);

  // Draw ground/tiles
  for (const g of level.grounds)   g.draw(ctx);
  for (const b of level.bricks)    { if (!b.broken) b.draw(ctx); }
  for (const q of level.questions) q.draw(ctx);
  for (const p of level.pipes)     p.draw(ctx);

  // Coins
  for (const c of level.coins) c.draw(ctx);

  // Particles
  for (const p of level.particles) p.draw(ctx);
  for (const p of level.coinFlashes) p.draw(ctx);

  // Mushrooms
  for (const m of level.mushrooms) m.draw(ctx);

  // Enemies
  for (const e of level.enemies) e.draw(ctx);

  // Flag
  level.flag.update(0);
  level.flag.draw(ctx);

  // Player
  player.draw(ctx);

  ctx.restore();
  drawHUD();
}

// ── Block hit from below ──────────────────────────────────────────────────────

function checkBlockHitsFromBelow() {
  if (player.vy >= 0) return; // only when moving up
  const headY = player.y;
  const cx = player.x + player.width / 2;

  for (const b of level.bricks) {
    if (b.broken) continue;
    if (cx > b.x && cx < b.x + b.width &&
        Math.abs(headY - (b.y + b.height)) < 10) {
      const result = b.hit(player.big);
      if (result === 'break') {
        score += 50;
        for (let i = 0; i < 4; i++) {
          level.particles.push(new BrickParticle(
            b.x + (i < 2 ? 8 : 24), b.y + 8,
            (i % 2 === 0 ? -160 : 160), -300 - Math.random() * 100
          ));
        }
      } else {
        score += 10;
      }
      player.vy = Math.max(player.vy, 0);
    }
  }

  for (const q of level.questions) {
    if (q.used) continue;
    if (cx > q.x && cx < q.x + q.width &&
        Math.abs(headY - (q.y + q.height)) < 10) {
      const content = q.hit();
      if (!content) continue;
      player.vy = Math.max(player.vy, 0);

      if (content === 'coin') {
        score += 200;
        totalCoins++;
        level.coinFlashes.push(new CoinParticle(q.x + T / 2, q.y - 8));
      } else if (content === 'mushroom') {
        const dir = player.facingRight ? 1 : -1;
        level.mushrooms.push(new Mushroom(q.x + 3, q.y, dir));
      }
    }
  }
}

// ── Main update ───────────────────────────────────────────────────────────────

function update(dt) {
  // Block hits
  checkBlockHitsFromBelow();

  // Update blocks
  for (const b of level.bricks)    b.update(dt);
  for (const q of level.questions) q.update(dt);

  // Update mushrooms
  const solidForPowerup = [...level.grounds, ...level.pipes,
    new Ground(-20, -200, 20, level.height + 400),
    new Ground(level.width, -200, 20, level.height + 400)];
  for (const m of level.mushrooms) {
    m.update(dt, solidForPowerup);
    if (!m.collected && m._overlaps && m._overlaps(player)) {
      // handled below
    }
  }
  // mushroom collection
  for (const m of level.mushrooms) {
    if (m.collected || m._emerging) continue;
    const px = player, mx = m;
    if (px.x < mx.x + mx.width && px.x + px.width > mx.x &&
        px.y < mx.y + mx.height && px.y + px.height > mx.y) {
      m.collected = true;
      score += 1000;
      player.grow();
    }
  }

  // Coins
  for (const c of level.coins) {
    if (c.collected) continue;
    c.update(dt);
    if (player.x < c.x + c.width && player.x + player.width > c.x &&
        player.y < c.y + c.height && player.y + player.height > c.y) {
      c.collected = true;
      totalCoins++;
      score += 100;
      level.coinFlashes.push(new CoinParticle(c.x + 8, c.y));
    }
  }

  // Enemies
  const enemySolids = [...level.grounds, ...level.bricks.filter(b => !b.broken),
    ...level.pipes,
    new Ground(-20, -200, 20, level.height + 400),
    new Ground(level.width, -200, 20, level.height + 400)];
  for (const e of level.enemies) {
    if (e.gone) continue;
    e.update(dt, enemySolids);

    if (!e.alive || player.invincible) continue;

    // AABB overlap with player
    if (player.x < e.x + e.width && player.x + player.width > e.x &&
        player.y < e.y + e.height && player.y + player.height > e.y) {
      // Stomp: player's bottom was above the enemy's top last frame
      const prevBottom = player.y + player.height - player.vy * dt;
      if (player.vy > 0 && prevBottom <= e.y + e.height * 0.35) {
        e.stomp();
        score += 200;
        player.vy = -360; // bounce
      } else {
        // Hurt player
        if (!player.invincible) {
          if (!player.shrink()) {
            player.startDeath();
          }
        }
      }
    }
  }
  level.enemies = level.enemies.filter(e => !e.gone);

  // Particles
  for (const p of level.particles) p.update(dt);
  level.particles = level.particles.filter(p => !p.done);
  for (const p of level.coinFlashes) p.update(dt);
  level.coinFlashes = level.coinFlashes.filter(p => !p.done);

  // Player physics
  player.update(dt, input, level.solidList);

  // Boundary: don't scroll left past spawn
  if (player.x < 0) player.x = 0;

  // Fall into pit
  if (!player.dying && player.y > level.height + 60) {
    player.startDeath();
  }

  // Death handling
  if (player.dying && player.deathDone) {
    gameState = 'dead';
    deadT = 0;
  }

  // Flag / level complete
  if (level.flag.checkReached(player)) {
    score += 500;
    gameState = 'levelclear';
    levelClearT = 0;
  }

  level.flag.update(dt);
  camera.update(player, dt);
}

// ── Game loop ─────────────────────────────────────────────────────────────────

function gameLoop(ts) {
  if (lastTime === null) lastTime = ts;
  const dt = Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === 'menu') {
    drawMenu(ts);
    if (input.justPressed('Space')) startGame();
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'gameover') {
    drawGameOver(ts);
    if (input.justPressed('Space')) { gameState = 'menu'; }
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'won') {
    drawWin(ts);
    if (input.justPressed('Space')) { gameState = 'menu'; }
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'dead') {
    deadT += dt;
    if (deadT > 1.5) respawnOrGameOver();
    // Show a frozen dark scene
    drawScene();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'alphabetic';
    drawCenteredText(canvas.height / 2, '#ff2244', 32, '— YOU DIED —');
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'levelclear') {
    levelClearT += dt;
    drawScene();
    drawLevelClear(ts);
    if ((levelClearT > 1.0 && input.justPressed('Space')) || levelClearT > 5.0) {
      if (currentLvl + 1 < Level.count) {
        currentLvl++;
        loadLevel(currentLvl);
        levelStartMs = performance.now();
        gameState = 'playing';
      } else {
        gameState = 'won';
      }
    }
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'paused') {
    drawScene();
    drawPause(ts);
    if (input.justPressed('KeyM')) {
      gameState = 'menu';
    } else if (input.justPressed('KeyP') || input.justPressed('Space')) {
      levelStartMs += performance.now() - pauseStartMs;
      gameState = 'playing';
    }
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  // ── playing ──
  if (input.justPressed('KeyP')) {
    pauseStartMs = performance.now();
    gameState = 'paused';
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }
  if (input.justPressed('KeyM')) {
    gameState = 'menu';
    input.clearFrame();
    requestAnimationFrame(gameLoop);
    return;
  }

  update(dt);
  drawScene();
  input.clearFrame();
  requestAnimationFrame(gameLoop);
}

loadLevel(0);
requestAnimationFrame(gameLoop);
