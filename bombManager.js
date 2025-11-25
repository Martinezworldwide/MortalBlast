

export class BombManager {
  constructor(scene, gridSize) {
    this.scene = scene;
    this.gridSize = gridSize;
    this.bombs = [];
    this.explosions = [];
    this.bombCapacity = 1;
    this.activeBombs = 0;
  }
  placeBomb(x, y, owner) {
    if (owner === 'player' && this.activeBombs >= this.bombCapacity) {
      return; // Player has reached their bomb limit
    }
    // Snap to grid
    const startX = 50;
    const startY = 80;
    const gridX = startX + Math.round((x - startX) / this.gridSize) * this.gridSize;
    const gridY = startY + Math.round((y - startY) / this.gridSize) * this.gridSize;
    
    // Check if bomb already exists at this position
    const existingBomb = this.bombs.find(bomb => 
      Math.abs(bomb.x - gridX) < 32 && Math.abs(bomb.y - gridY) < 32
    );
    if (existingBomb) return;
    if (owner === 'player') {
      this.activeBombs++;
    }
    
    const bomb = this.scene.add.image(gridX, gridY, 'bomb');
    bomb.setScale(0.06);
    bomb.owner = owner;
    
    // Pulsing animation
    this.scene.tweens.add({
      targets: bomb,
      scaleX: 0.08,
      scaleY: 0.08,
      duration: 500,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.explodeBomb(bomb);
      }
    });
    
    // Orange glow effect
    const glow = this.scene.add.image(gridX, gridY, 'bomb');
    glow.setScale(0.08);
    glow.setTint(0xff6b35);
    glow.setAlpha(0.4);
    bomb.glow = glow;
    
    this.bombs.push(bomb);
  }
  explodeBomb(bomb) {
    // Remove bomb
    const bombIndex = this.bombs.indexOf(bomb);
    if (bombIndex > -1) {
      this.bombs.splice(bombIndex, 1);
    }
    
    bomb.glow.destroy();
    bomb.destroy();
    
    if (bomb.owner === 'player') {
      this.activeBombs--;
    }
    // Create explosion
    this.createExplosion(bomb.x, bomb.y);
    
    // Screen shake
    this.scene.cameras.main.shake(200, 0.03);
    
    // Camera zoom effect
    this.scene.tweens.add({
      targets: this.scene.cameras.main,
      zoom: 1.05,
      duration: 150,
      ease: 'Sine.easeInOut',
      yoyo: true
    });
  }
  createExplosion(x, y) {
    const explosion = this.scene.add.image(x, y, 'explosionEffect');
    explosion.setScale(0.1);
    explosion.setTint(0xff6b35);
    
    // Explosion animation
    this.scene.tweens.add({
      targets: explosion,
      scaleX: 0.25,
      scaleY: 0.25,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => {
        explosion.destroy();
        const expIndex = this.explosions.indexOf(explosion);
        if (expIndex > -1) {
          this.explosions.splice(expIndex, 1);
        }
      }
    });
    
    // Add explosion particles
    const particles = this.scene.add.particles(x, y, 'explosionEffect', {
      speed: { min: 50, max: 150 },
      scale: { start: 0.1, end: 0 },
      tint: 0xff6b35,
      lifespan: 300,
      quantity: 8
    });
    
    this.scene.time.delayedCall(400, () => {
      particles.destroy();
    });
    
    this.explosions.push(explosion);
  }
  update() {
    // No additional update logic needed for now
  }
  increaseBombCapacity() {
    this.bombCapacity++;
    this.scene.updateBombCapacityUI();
  }
}

