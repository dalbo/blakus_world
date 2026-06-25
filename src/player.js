const GRAVITY      = 1500;
const JUMP_SPEED   = -620;
const RUN_SPEED    = 310;
const WALK_SPEED   = 190;
const TERMINAL_VEL = 900;
const ACCEL        = 1600;
const FRICTION     = 2200;

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.big = false;
    this._updateSize();
    this.vx = 0;
    this.vy = 0;
    this.onGround  = false;
    this.facingRight = true;
    this._coyoteFrames = 0;
    this._jumpHeld = false;
    this._ridingPlatform = null;
    this._invincibleT = 0; // flash timer after taking a hit
    this._growT = 0;       // animation timer when growing
    this._deadT = -1;      // >=0 means death animation running
    this._t = 0;
    this._walkFrame = 0;
    this._walkTimer = 0;
  }

  _updateSize() {
    this.width  = 22;
    this.height = this.big ? 42 : 26;
  }

  grow() {
    if (this.big) return;
    this.big = true;
    this._growT = 0.5;
    this.y -= 16; // shift up so feet stay on ground
    this._updateSize();
  }

  shrink() {
    if (!this.big) return false;
    this.big = false;
    this._invincibleT = 2.5;
    this.y += 16;
    this._updateSize();
    return true;
  }

  startDeath() {
    this._deadT = 0;
    this.vy = -500;
    this.vx = 0;
    this.onGround = false;
  }

  get dying()    { return this._deadT >= 0; }
  get deathDone(){ return this._deadT > 2.0; }

  update(dt, input, solids) {
    this._t += dt;
    if (this._invincibleT > 0) this._invincibleT -= dt;
    if (this._growT > 0)       this._growT -= dt;

    if (this.dying) {
      this._deadT += dt;
      this.vy = Math.min(this.vy + 1200 * dt, 900);
      this.y += this.vy * dt;
      return;
    }

    // Carry by moving platform
    if (this.onGround && this._ridingPlatform?.vx !== undefined) {
      this.x += this._ridingPlatform.vx;
      this.y += this._ridingPlatform.vy;
    }
    this._ridingPlatform = null;

    const left  = input.isDown('ArrowLeft')  || input.isDown('KeyA');
    const right = input.isDown('ArrowRight') || input.isDown('KeyD');
    const run   = input.isDown('KeyZ')       || input.isDown('ShiftLeft') || input.isDown('ShiftRight');
    const targetSpeed = run ? RUN_SPEED : WALK_SPEED;

    if (right) {
      this.vx = Math.min(this.vx + ACCEL * dt, targetSpeed);
      this.facingRight = true;
    } else if (left) {
      this.vx = Math.max(this.vx - ACCEL * dt, -targetSpeed);
      this.facingRight = false;
    } else {
      if (this.vx > 0) this.vx = Math.max(0, this.vx - FRICTION * dt);
      if (this.vx < 0) this.vx = Math.min(0, this.vx + FRICTION * dt);
    }

    // Walk frame
    if (this.onGround && Math.abs(this.vx) > 20) {
      this._walkTimer += dt;
      if (this._walkTimer > 0.12) { this._walkTimer = 0; this._walkFrame = (this._walkFrame + 1) % 4; }
    } else if (this.onGround) {
      this._walkFrame = 0; this._walkTimer = 0;
    }

    const canJump    = this.onGround || this._coyoteFrames > 0;
    const jumpDown   = input.isDown('ArrowUp') || input.isDown('KeyW') || input.isDown('Space');
    const jumpPress  = input.justPressed('ArrowUp') || input.justPressed('KeyW') || input.justPressed('Space');
    if (jumpPress && canJump) {
      this.vy = JUMP_SPEED;
      this.onGround = false;
      this._coyoteFrames = 0;
    }
    if (this._jumpHeld && !jumpDown && this.vy < 0) this.vy *= 0.4;
    this._jumpHeld = jumpDown;

    this.vy = Math.min(this.vy + GRAVITY * dt, TERMINAL_VEL);

    this.x += this.vx * dt;
    this._resolveX(solids);

    const wasOnGround = this.onGround;
    this.onGround = false;
    this.y += this.vy * dt;
    this._resolveY(solids);

    if (wasOnGround && !this.onGround) this._coyoteFrames = 6;
    else if (this.onGround)            this._coyoteFrames = 0;
    else                               this._coyoteFrames = Math.max(0, this._coyoteFrames - 1);
  }

  _resolveX(solids) {
    for (const s of solids) {
      if (s.broken || !this._overlaps(s)) continue;
      if (this.vx > 0) this.x = s.x - this.width;
      else             this.x = s.x + s.width;
      this.vx = 0;
    }
  }

  _resolveY(solids) {
    for (const s of solids) {
      if (s.broken || !this._overlaps(s)) continue;
      if (this.vy >= 0) {
        this.y = s.y - this.height;
        this.onGround = true;
        this._ridingPlatform = s;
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

  respawn(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this._coyoteFrames = 0;
    this._ridingPlatform = null;
    this._invincibleT = 0;
    this._deadT = -1;
    this._growT = 0;
    this.big = false;
    this._updateSize();
  }

  get invincible() { return this._invincibleT > 0; }

  draw(ctx) {
    if (this._invincibleT > 0 && Math.floor(this._t * 12) % 2 === 0) return;

    const grow = this._growT > 0 ? Math.sin(this._growT / 0.5 * Math.PI * 4) * 3 : 0;
    this._drawCharacter(ctx, grow);
  }

  _drawCharacter(ctx, grow) {
    const px = this.x;
    const py = this.y - (this.dying ? 0 : 0);
    const flip = !this.facingRight;
    const w = this.width, h = this.height;

    ctx.save();
    if (flip) {
      // Mirror in-place: (0,0)→(px+w,py) and (w,0)→(px,py)
      ctx.translate(px + w, py);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(px, py);
    }

    if (this.big) {
      this._drawBig(ctx, w, h, grow);
    } else {
      this._drawSmall(ctx, w, h, grow);
    }

    ctx.restore();
  }

  _drawSmall(ctx, w, h, g) {
    // Hat
    ctx.fillStyle = '#cc44ff';
    ctx.fillRect(2, 0 + g, w - 4, 8);
    ctx.fillRect(0, 3 + g, w, 6);
    // Face
    ctx.fillStyle = '#f0d090';
    ctx.fillRect(3, 8 + g, w - 6, 10);
    // Eye
    ctx.fillStyle = '#1a0a2a';
    ctx.fillRect(w - 8, 10 + g, 4, 4);
    // Body
    ctx.fillStyle = '#8822cc';
    ctx.fillRect(2, 18 + g, w - 4, h - 18);
    // Overalls buttons
    ctx.fillStyle = '#cc44ff';
    ctx.fillRect(w/2 - 2, 20 + g, 4, 3);
    // Legs (animated)
    ctx.fillStyle = '#551188';
    if (this._walkFrame === 0 || !this.onGround) {
      ctx.fillRect(3, h - 6 + g, 7, 6);
      ctx.fillRect(w - 10, h - 6 + g, 7, 6);
    } else if (this._walkFrame === 1) {
      ctx.fillRect(3, h - 8 + g, 7, 8);
      ctx.fillRect(w - 10, h - 4 + g, 7, 4);
    } else if (this._walkFrame === 2) {
      ctx.fillRect(3, h - 6 + g, 7, 6);
      ctx.fillRect(w - 10, h - 6 + g, 7, 6);
    } else {
      ctx.fillRect(3, h - 4 + g, 7, 4);
      ctx.fillRect(w - 10, h - 8 + g, 7, 8);
    }
    // Shoes — end exactly at h (no overflow below hitbox)
    ctx.fillStyle = '#1a0a2a';
    if (this._walkFrame <= 1) {
      ctx.fillRect(1, h - 3 + g, 9, 3);
      ctx.fillRect(w - 10, h - 3 + g, 9, 3);
    } else {
      ctx.fillRect(1, h - 3 + g, 9, 3);
      ctx.fillRect(w - 11, h - 3 + g, 9, 3);
    }
  }

  _drawBig(ctx, w, h, g) {
    // Hat
    ctx.fillStyle = '#cc44ff';
    ctx.fillRect(2, 0 + g, w - 4, 10);
    ctx.fillRect(0, 4 + g, w, 7);
    // Face
    ctx.fillStyle = '#f0d090';
    ctx.fillRect(3, 10 + g, w - 6, 12);
    // Eye
    ctx.fillStyle = '#1a0a2a';
    ctx.fillRect(w - 8, 13 + g, 4, 4);
    // Mustache
    ctx.fillStyle = '#3a1a00';
    ctx.fillRect(3, 20 + g, w - 9, 3);
    // Body overalls
    ctx.fillStyle = '#8822cc';
    ctx.fillRect(2, 22 + g, w - 4, h - 32);
    ctx.fillStyle = '#551188';
    ctx.fillRect(2, 22 + g, w - 4, 5);
    // Buttons
    ctx.fillStyle = '#cc44ff';
    ctx.fillRect(w/2 - 2, 24 + g, 4, 3);
    // Legs
    ctx.fillStyle = '#551188';
    if (this._walkFrame === 0 || !this.onGround) {
      ctx.fillRect(2, h - 10 + g, 9, 10);
      ctx.fillRect(w - 11, h - 10 + g, 9, 10);
    } else if (this._walkFrame === 1) {
      ctx.fillRect(2, h - 14 + g, 9, 14);
      ctx.fillRect(w - 11, h - 7 + g, 9, 7);
    } else if (this._walkFrame === 2) {
      ctx.fillRect(2, h - 10 + g, 9, 10);
      ctx.fillRect(w - 11, h - 10 + g, 9, 10);
    } else {
      ctx.fillRect(2, h - 7 + g, 9, 7);
      ctx.fillRect(w - 11, h - 14 + g, 9, 14);
    }
    // Shoes — end exactly at h
    ctx.fillStyle = '#1a0a2a';
    ctx.fillRect(0, h - 3 + g, 11, 3);
    ctx.fillRect(w - 11, h - 3 + g, 11, 3);
  }
}
