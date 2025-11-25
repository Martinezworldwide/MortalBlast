import Phaser from 'phaser';

export class Enemy {
  constructor(scene, x, y, gridSize, player, characterKey = 'knucklehead') {
    this.scene = scene;
    this.gridSize = gridSize;
    this.player = player;
    this.health = 100;
    this.characterKey = characterKey;
    
    this.sprite = scene.add.image(x, y, characterKey);
    this.sprite.setScale(0.08);
    this.sprite.setTint(0xffffff);
    
    // Add menacing red glow
    this.glowEffect = scene.add.image(x, y, characterKey);
    this.glowEffect.setScale(0.09);
    this.glowEffect.setTint(0xff4444);
    this.glowEffect.setAlpha(0.3);
    
    this.targetX = x;
    this.targetY = y;
    this.isMoving = false;
    this.lastMoveTime = 0;
    this.lastBombTime = 0;
  }
  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  update() {
    // Menacing glow effect
    this.glowEffect.setAlpha(0.25 + Math.sin(this.scene.time.now * 0.005) * 0.15);
    
    // AI behavior
    if (this.scene.time.now - this.lastMoveTime > 1000 && !this.isMoving) {
      this.makeMove(this.scene.blockManager);
      this.lastMoveTime = this.scene.time.now;
    }
    
    // Bomb placement AI
    if (this.scene.time.now - this.lastBombTime > 2500) {
      const distToPlayer = Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y);
      if (distToPlayer < 200 && Math.random() < 0.7) {
        this.scene.bombManager.placeBomb(this.x, this.y, 'enemy');
        this.lastBombTime = this.scene.time.now;
      }
    }
  }
  makeMove(blockManager) {
    const directions = [
      { x: this.gridSize, y: 0 },
      { x: -this.gridSize, y: 0 },
      { x: 0, y: this.gridSize },
      { x: 0, y: -this.gridSize }
    ];
    
    // Choose direction, sometimes move toward player
    let direction;
    if (Math.random() < 0.4) {
      // Move toward player
      const dx = this.player.x - this.x;
      const dy = this.player.y - this.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        direction = { x: dx > 0 ? this.gridSize : -this.gridSize, y: 0 };
      } else {
        direction = { x: 0, y: dy > 0 ? this.gridSize : -this.gridSize };
      }
    } else {
      // Random movement
      direction = directions[Math.floor(Math.random() * directions.length)];
    }
    
    const newX = this.targetX + direction.x;
    const newY = this.targetY + direction.y;
    
    // Boundary check
    if (newX < 50 || newX > 974 || newY < 80 || newY > 688) return;
    
    // Block collision check
    if (blockManager.getBlockAt(newX, newY)) return;
    
    this.targetX = newX;
    this.targetY = newY;
    this.isMoving = true;
    
    this.scene.tweens.add({
      targets: [this.sprite, this.glowEffect],
      x: this.targetX,
      y: this.targetY,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        this.isMoving = false;
      }
    });
  }
  takeDamage(amount) {
    if (this.scene.tweens.isTweening(this.sprite) && this.sprite.shakeTween) return; // Prevent re-triggering while animating
    this.health = Math.max(0, this.health - amount);
    // Damage flash effect
    this.sprite.setTint(0xff8888);
    this.scene.time.delayedCall(200, () => {
      this.sprite.setTint(0xffffff);
    });
    
    // Damage shake animation
    this.sprite.shakeTween = this.scene.tweens.add({
        targets: [this.sprite, this.glowEffect],
        angle: '+=5',
        duration: 100,
        ease: 'Power2',
        yoyo: true,
        repeat: 1,
        onComplete: () => {
            this.sprite.shakeTween = null;
            this.sprite.setAngle(0);
            this.glowEffect.setAngle(0);
        }
    });
  }
  getBounds() {
    return new Phaser.Geom.Rectangle(
      this.sprite.x - 32, this.sprite.y - 32, 64, 64
    );
  }
}