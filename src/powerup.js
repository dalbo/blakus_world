class Mushroom {
  constructor(x, y, dir = 1) {
    this.x = x; this.y = y;
    this.width = 26; this.height = 26;
    this.vx = 90 * dir;
    this.vy = 0;
    this.collected = false;
    this._t = 0;
    this._emerging = true; // rises out of the block
    this._emergeY = y;
    this._emergeTarget = y - T;
  }

  update(dt, solids) {
    this._t += dt;
    if (this.collected) return;

    if (this._emerging) {
      this.y -= 80 * dt;
      if (this.y <= this._emergeTarget) {
        this.y = this._emergeTarget;
        this._emerging = false;
      }
      return;
    }

    this.vy = Math.min(this.vy + 1500 * dt, 900);
    this.x += this.vx * dt;
    this._resolveX(solids);
    this.y += this.vy * dt;
    this._resolveY(solids);
  }

  _resolveX(solids) {
    for (const s of solids) {
      if (!this._overlaps(s)) continue;
      if (this.vx > 0) { this.x = s.x - this.width; }
      else             { this.x = s.x + s.width; }
      this.vx *= -1;
    }
  }

  _resolveY(solids) {
    for (const s of solids) {
      if (!this._overlaps(s)) continue;
      if (this.vy >= 0) { this.y = s.y - this.height; }
      else              { this.y = s.y + s.height; }
      this.vy = 0;
    }
  }

  _overlaps(r) {
    return this.x < r.x + r.width  && this.x + this.width  > r.x &&
           this.y < r.y + r.height && this.y + this.height > r.y;
  }

  draw(ctx) {
    if (this.collected) return;
    const bob = this._emerging ? 0 : Math.sin(this._t * 5) * 1.5;
    const cx = this.x + this.width / 2;
    const ty = this.y + bob;

    // Stalk
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(cx - 6, ty + 14, 12, 12);
    // Cap
    ctx.fillStyle = '#cc2244';
    ctx.beginPath();
    ctx.arc(cx, ty + 13, 14, Math.PI, 0);
    ctx.fill();
    // Spots
    ctx.fillStyle = '#f0f0f0';
    ctx.beginPath(); ctx.arc(cx - 5, ty + 8, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5, ty + 7, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx,     ty + 4, 2.5, 0, Math.PI * 2); ctx.fill();
    // Eyes
    ctx.fillStyle = '#1a0a0a';
    ctx.fillRect(cx - 5, ty + 16, 3, 3);
    ctx.fillRect(cx + 2, ty + 16, 3, 3);
    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.arc(cx - 4, ty + 6, 3, 0, Math.PI * 2); ctx.fill();
  }
}
