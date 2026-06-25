class Coin {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.width = 16; this.height = 16;
    this.collected = false;
    this._t = Math.random() * Math.PI * 2;
  }
  update(dt) { this._t += dt * 3; }
  draw(ctx) {
    if (this.collected) return;
    const bob = Math.sin(this._t) * 3;
    const pulse = 0.7 + 0.3 * Math.sin(this._t * 1.5);
    ctx.fillStyle = `rgba(255,210,30,${pulse})`;
    ctx.beginPath();
    ctx.ellipse(this.x + 8, this.y + 8 + bob, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,120,0.5)';
    ctx.fillRect(this.x + 5, this.y + 4 + bob, 3, 6);
  }
}

class CoinParticle {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vy = -220;
    this.life = 0.7;
    this._maxLife = 0.7;
  }
  update(dt) {
    this.vy += 600 * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
  get done() { return this.life <= 0; }
  draw(ctx) {
    const alpha = Math.max(0, this.life / this._maxLife);
    ctx.fillStyle = `rgba(255,210,30,${alpha})`;
    ctx.fillRect(this.x - 4, this.y - 4, 8, 8);
    ctx.fillStyle = `rgba(255,240,120,${alpha * 0.6})`;
    ctx.fillRect(this.x - 2, this.y - 3, 3, 5);
  }
}

class BrickParticle {
  constructor(x, y, vx, vy) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.life = 0.8;
  }
  update(dt) {
    this.vx *= 0.98;
    this.vy += 600 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
  get done() { return this.life <= 0; }
  draw(ctx) {
    const alpha = Math.max(0, this.life / 0.8);
    ctx.fillStyle = `rgba(122,56,16,${alpha})`;
    ctx.fillRect(this.x - 5, this.y - 4, 10, 8);
    ctx.fillStyle = `rgba(90,40,8,${alpha * 0.7})`;
    ctx.fillRect(this.x - 5, this.y, 10, 3);
  }
}
