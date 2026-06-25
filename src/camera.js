class Camera {
  constructor(canvasWidth, canvasHeight, levelWidth, levelHeight) {
    this.x = 0;
    this.y = 0;
    this.width       = canvasWidth;
    this.height      = canvasHeight;
    this.levelWidth  = levelWidth;
    this.levelHeight = levelHeight;
    this.lerp = 9;
  }

  update(target, dt) {
    // Lead the camera slightly ahead of the player
    const tx = target.x + target.width / 2 - this.width * 0.38;
    const ty = target.y + target.height / 2 - this.height * 0.55;

    this.x += (tx - this.x) * Math.min(this.lerp * dt, 1);
    this.y += (ty - this.y) * Math.min(this.lerp * dt, 1);

    this.x = Math.max(0, Math.min(this.x, this.levelWidth  - this.width));
    this.y = Math.max(0, Math.min(this.y, this.levelHeight - this.height));
  }

  apply(ctx) {
    ctx.translate(-Math.round(this.x), -Math.round(this.y));
  }
}
