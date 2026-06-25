class Enemy {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width  = 28;
    this.height = 26;
    this.vx = -70;
    this.vy = 0;
    this.onGround = false;
    this.dead = false;
    this._squishT = 0; // timer for squish death animation
    this._t = 0;
  }

  update(dt, solids) {
    if (this.dead) {
      this._squishT -= dt;
      return;
    }

    this._t += dt;

    this.vy = Math.min(this.vy + 1500 * dt, 900);

    this.x += this.vx * dt;
    this._resolveX(solids);

    this.onGround = false;
    this.y += this.vy * dt;
    this._resolveY(solids);

    // Check if about to walk off a platform edge — reverse direction
    if (this.onGround) {
      const frontX = this.vx > 0 ? this.x + this.width + 2 : this.x - 2;
      let hasFloor = false;
      for (const s of solids) {
        if (frontX >= s.x && frontX <= s.x + s.width &&
            Math.abs((s.y) - (this.y + this.height)) < 8) {
          hasFloor = true; break;
        }
      }
      if (!hasFloor) this.vx *= -1;
    }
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
      if (this.vy >= 0) {
        this.y = s.y - this.height;
        this.onGround = true;
      } else {
        this.y = s.y + s.height;
      }
      this.vy = 0;
    }
  }

  _overlaps(r) {
    return this.x < r.x + r.width  && this.x + this.width  > r.x &&
           this.y < r.y + r.height && this.y + this.height > r.y;
  }

  stomp() {
    this.dead = true;
    this._squishT = 0.5;
    this.vy = 0;
    this.vx = 0;
  }

  get alive() { return !this.dead; }
  get gone()  { return this.dead && this._squishT <= 0; }

  draw(ctx) {
    if (this.gone) return;
    const squish = this.dead ? Math.max(0.05, this._squishT / 0.5) : 1;
    const dh = Math.round(this.height * squish);
    const dy = this.y + (this.height - dh);

    // Body
    ctx.fillStyle = '#7a1818';
    ctx.fillRect(this.x, dy, this.width, dh);

    if (!this.dead) {
      const walk = Math.floor(this._t * 6) % 2;
      // Cap — stays within hitbox top (no overflow above dy)
      ctx.fillStyle = '#9a2222';
      ctx.fillRect(this.x, dy, this.width, 10);
      ctx.fillStyle = '#c02828';
      ctx.fillRect(this.x + 2, dy, this.width - 4, 6);
      // Eyes
      const eyeY = dy + 10;
      ctx.fillStyle = '#f0e0c0';
      ctx.fillRect(this.x + 3, eyeY, 6, 5);
      ctx.fillRect(this.x + this.width - 9, eyeY, 6, 5);
      ctx.fillStyle = '#1a0808';
      const pupilOffset = walk === 0 ? 0 : 1;
      ctx.fillRect(this.x + 4 + pupilOffset, eyeY + 1, 3, 3);
      ctx.fillRect(this.x + this.width - 8 + pupilOffset, eyeY + 1, 3, 3);
      // Feet (animated)
      ctx.fillStyle = '#3a0808';
      if (walk === 0) {
        ctx.fillRect(this.x + 2,  dy + dh - 6, 10, 6);
        ctx.fillRect(this.x + this.width - 8, dy + dh - 3, 8, 3);
      } else {
        ctx.fillRect(this.x + 2,  dy + dh - 3, 10, 3);
        ctx.fillRect(this.x + this.width - 8, dy + dh - 6, 8, 6);
      }
    }
  }
}
