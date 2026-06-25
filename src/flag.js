class Flag {
  constructor(x, groundY) {
    this.x = x;
    this.groundY = groundY;
    this.poleHeight = 180;
    this.width  = 48;
    this.height = this.poleHeight;
    this.y = groundY - this.poleHeight;
    this._reached = false;
    this._t = 0;
    // Collision zone (right side of pole only so player can approach from left)
    this._hitX = x + 4;
    this._hitW = 28;
  }

  checkReached(player) {
    if (this._reached) return false;
    if (player.x + player.width > this._hitX &&
        player.x < this._hitX + this._hitW &&
        player.y + player.height > this.y &&
        player.y < this.groundY) {
      this._reached = true;
      return true;
    }
    return false;
  }

  update(dt) { this._t += dt; }

  draw(ctx) {
    // Pole
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(this.x + 20, this.y, 6, this.poleHeight);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(this.x + 21, this.y, 2, this.poleHeight);
    // Ball on top
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(this.x + 23, this.y, 8, 0, Math.PI * 2);
    ctx.fill();
    // Flag
    const wave = Math.sin(this._t * 4) * 3;
    ctx.fillStyle = '#cc44ff';
    ctx.beginPath();
    ctx.moveTo(this.x + 26, this.y + 8);
    ctx.lineTo(this.x + 26 + 28, this.y + 14 + wave);
    ctx.lineTo(this.x + 26, this.y + 28);
    ctx.closePath();
    ctx.fill();
    // Base
    ctx.fillStyle = '#888';
    ctx.fillRect(this.x + 12, this.groundY - 6, 22, 6);
  }
}
