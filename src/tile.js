const T = 32; // tile size

class Ground {
  constructor(x, y, w, h) {
    this.x = x; this.y = y; this.width = w; this.height = h;
    this.solid = true;
  }
  draw(ctx) {
    // Earth body
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    // Grass top strip
    ctx.fillStyle = '#2a6a1a';
    ctx.fillRect(this.x, this.y, this.width, 8);
    ctx.fillStyle = '#3a8a2a';
    ctx.fillRect(this.x, this.y, this.width, 3);
    // Subtle grid lines
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let gx = this.x; gx < this.x + this.width; gx += T) {
      ctx.fillRect(gx, this.y + 8, 1, this.height - 8);
    }
  }
}

class BrickBlock {
  constructor(x, y) {
    this.x = x; this.y = y; this.width = T; this.height = T;
    this.solid = true;
    this.breakable = true;
    this._bounceT = 0;
    this._bounceOffset = 0;
  }
  hit(isBig) {
    if (isBig) { this.broken = true; return 'break'; }
    this._bounceT = 0.18;
    return 'bump';
  }
  update(dt) {
    if (this._bounceT > 0) {
      this._bounceT = Math.max(0, this._bounceT - dt);
      this._bounceOffset = Math.sin(this._bounceT / 0.18 * Math.PI) * -8;
    } else {
      this._bounceOffset = 0;
    }
  }
  draw(ctx) {
    if (this.broken) return;
    const oy = this._bounceOffset;
    ctx.fillStyle = '#7a3810';
    ctx.fillRect(this.x, this.y + oy, T, T);
    ctx.fillStyle = '#5a2808';
    // mortar lines
    ctx.fillRect(this.x, this.y + oy + T / 2 - 1, T, 2);
    ctx.fillRect(this.x + T / 2 - 1, this.y + oy, 2, T / 2);
    ctx.fillRect(this.x - 1, this.y + oy + T / 2, 2, T / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(this.x, this.y + oy, T, 3);
    ctx.fillRect(this.x, this.y + oy, 3, T);
  }
}

class QuestionBlock {
  constructor(x, y, content = 'coin') {
    this.x = x; this.y = y; this.width = T; this.height = T;
    this.solid = true;
    this.content = content;
    this.used = false;
    this._bounceT = 0;
    this._bounceOffset = 0;
    this._t = 0;
  }
  hit() {
    if (this.used) return null;
    this.used = true;
    this._bounceT = 0.22;
    return this.content;
  }
  update(dt) {
    this._t += dt;
    if (this._bounceT > 0) {
      this._bounceT = Math.max(0, this._bounceT - dt);
      this._bounceOffset = Math.sin(this._bounceT / 0.22 * Math.PI) * -10;
    } else {
      this._bounceOffset = 0;
    }
  }
  draw(ctx) {
    const oy = this._bounceOffset;
    ctx.fillStyle = this.used ? '#555568' : '#c87800';
    ctx.fillRect(this.x, this.y + oy, T, T);
    // border
    ctx.fillStyle = this.used ? '#3a3a4a' : '#8a5000';
    ctx.fillRect(this.x, this.y + oy, T, 3);
    ctx.fillRect(this.x, this.y + oy + T - 3, T, 3);
    ctx.fillRect(this.x, this.y + oy, 3, T);
    ctx.fillRect(this.x + T - 3, this.y + oy, 3, T);
    // glow on unused
    if (!this.used) {
      const pulse = 0.15 + 0.1 * Math.sin(this._t * 4);
      ctx.fillStyle = `rgba(255,220,80,${pulse})`;
      ctx.fillRect(this.x + 3, this.y + oy + 3, T - 6, T - 6);
      // '?' symbol
      ctx.fillStyle = '#fff8e0';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', this.x + T / 2, this.y + oy + T / 2 + 1);
    }
  }
}

class Pipe {
  constructor(x, groundY, height) {
    this.x = x;
    this.groundY = groundY;
    this.y = groundY - height;
    this.width = T * 2;
    this.height = height;
    this.solid = true;
  }
  draw(ctx) {
    // Body
    ctx.fillStyle = '#0a5a0a';
    ctx.fillRect(this.x + 3, this.y + T, this.width - 6, this.height - T);
    // Highlight stripe on body
    ctx.fillStyle = '#0d7a0d';
    ctx.fillRect(this.x + 5, this.y + T, 6, this.height - T);
    // Lip (top cap)
    ctx.fillStyle = '#0d6e0d';
    ctx.fillRect(this.x, this.y, this.width, T);
    ctx.fillStyle = '#0a9a0a';
    ctx.fillRect(this.x + 2, this.y, 8, T);
    ctx.fillStyle = '#085a08';
    ctx.fillRect(this.x, this.y + T - 3, this.width, 3);
  }
}
