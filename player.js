import Phaser from 'phaser';

export class Player {
  constructor(scene, x, y, gridSize, characterKey = 'samurai') {
    this.scene = scene;
    this.gridSize = gridSize;
    this.health = 100;
    this.characterKey = characterKey;
    this.baseSpeed = 150;
    this.speed = this.baseSpeed;
    this.speedBoostTimer = null;
    
    this.sprite = scene.physics.add.image(x, y, characterKey);
    this.sprite.setScale(0.08);
    this.sprite.setTint(0xffffff);
    
    // Add glow effect
    this.glowEffect = scene.add.image(x, y, characterKey);
    this.glowEffect.setScale(0.09);
    this.glowEffect.setTint(0x4488ff);
    this.glowEffect.setAlpha(0.3);
    
    this.targetX = x;
    this.targetY = y;
    this.isMoving = false;
  }
  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  move(velocityX, velocityY, blockManager) {
    if (this.isMoving) return;
    
    const newX = this.targetX + (velocityX > 0 ? this.gridSize : velocityX < 0 ? -this.gridSize : 0);
    const newY = this.targetY + (velocityY > 0 ? this.gridSize : velocityY < 0 ? -this.gridSize : 0);
    
    // Boundary check
    if (newX < 50 || newX > 974 || newY < 80 || newY > 688) return;
    
    // Block collision check
    if (blockManager.getBlockAt(newX, newY)) return;
    
    this.targetX = newX;
    this.targetY = newY;
    this.isMoving = true;
    
    // Smooth movement tween
    this.scene.tweens.add({
      targets: [this.sprite, this.glowEffect],
      x: this.targetX,
      y: this.targetY,
      duration: 150,
      ease: 'Power2',
      onComplete: () => {
        this.isMoving = false;
      }
    });
  }
  stop() {
    this.isMoving = false;
    // It might be useful to also stop any active movement tweens if there were any.
    // For this grid-based movement, just preventing new moves is sufficient.
  }
  update() {
    // Breathing glow effect
    this.glowEffect.setAlpha(0.2 + Math.sin(this.scene.time.now * 0.003) * 0.1);
    
    // Update speed boost UI
    if (this.speedBoostTimer) {
        const remainingTime = this.speedBoostTimer.getRemaining();
        this.scene.updateSpeedBoostUI(remainingTime);
    }
  }
  takeDamage(amount) {
    if (this.scene.tweens.isTweening(this.sprite) && this.sprite.shakeTween) return; // Prevent re-triggering while animating
    this.health = Math.max(0, this.health - amount);
    // Damage flash effect
    this.sprite.setTint(0xff4444);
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
  activateSpeedBoost(duration) {
    this.speed = this.baseSpeed * 1.5; // 50% speed increase
    // If a boost is already active, clear the old timer
    if (this.speedBoostTimer) {
      this.speedBoostTimer.remove(false);
    }
    // Set a timer to update UI and reset speed
    this.speedBoostTimer = this.scene.time.addEvent({
      delay: duration,
      callback: () => {
        this.speed = this.baseSpeed;
        this.speedBoostTimer = null;
        this.scene.updateSpeedBoostUI(0);
      },
    });
  }
}