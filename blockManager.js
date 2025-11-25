

import Phaser from 'phaser';

export class BlockManager {
  constructor(scene, gridSize, powerUpManager) {
    this.scene = scene;
    this.gridSize = gridSize;
    this.powerUpManager = powerUpManager;
    this.blocks = [];
  }
  createBlocks() {
    const startX = 50;
    const startY = 80;
    const gridWidth = 13;
    const gridHeight = 9;
    
    // Create strategic block placement
    const blockPositions = [
      // Corner areas for cover
      {x: 2, y: 2}, {x: 3, y: 2}, {x: 2, y: 3},
      {x: 10, y: 2}, {x: 11, y: 2}, {x: 10, y: 3},
      {x: 2, y: 6}, {x: 3, y: 6}, {x: 2, y: 7},
      {x: 10, y: 6}, {x: 11, y: 6}, {x: 10, y: 7},
      
      // Center maze elements
      {x: 4, y: 4}, {x: 5, y: 4}, {x: 6, y: 4},
      {x: 7, y: 4}, {x: 8, y: 4}, {x: 9, y: 4},
      {x: 6, y: 2}, {x: 6, y: 3}, {x: 6, y: 5}, {x: 6, y: 6},
      
      // Additional strategic positions
      {x: 1, y: 4}, {x: 11, y: 4},
      {x: 4, y: 1}, {x: 8, y: 1},
      {x: 4, y: 7}, {x: 8, y: 7}
    ];
    
    blockPositions.forEach(pos => {
      this.createBlock(
        startX + pos.x * this.gridSize,
        startY + pos.y * this.gridSize
      );
    });
  }
  createBlock(x, y) {
    const block = this.scene.add.image(x, y, 'stone-block');
    block.setOrigin(0.5);
    block.setTint(0x888888);
    
    // Add subtle glow effect
    const glow = this.scene.add.image(x, y, 'stone-block');
    glow.setOrigin(0.5);
    glow.setTint(0xaaaaaa);
    glow.setAlpha(0.3);
    glow.setScale(1.1);
    
    block.glow = glow;
    this.blocks.push(block);
  }
  checkExplosionCollision(explosion) {
    this.blocks = this.blocks.filter(block => {
      const blockBounds = new Phaser.Geom.Rectangle(
        block.x - 32, block.y - 32, 64, 64
      );
      
      if (Phaser.Geom.Rectangle.Overlaps(explosion.getBounds(), blockBounds)) {
        this.destroyBlock(block);
        return false; // Remove from array
      }
      return true; // Keep in array
    });
  }
  destroyBlock(block) {
    // Spawn a power-up sometimes
    this.powerUpManager.spawnPowerUp(block.x, block.y);
    
    // Destruction particles
    const particles = this.scene.add.particles(block.x, block.y, 'stone-block', {
      speed: { min: 80, max: 150 },
      scale: { start: 0.3, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: 0x666666,
      lifespan: 800,
      quantity: 6
    });
    
    // Destruction animation
    this.scene.tweens.add({
      targets: [block, block.glow],
      scaleX: 0,
      scaleY: 0,
      alpha: 0,
      duration: 200,
      ease: 'Back.easeIn',
      onComplete: () => {
        block.destroy();
        block.glow.destroy();
      }
    });
    
    // Clean up particles
    this.scene.time.delayedCall(1000, () => {
      particles.destroy();
    });
  }
  getBlockAt(x, y) {
    return this.blocks.find(block => 
      Math.abs(block.x - x) < 32 && Math.abs(block.y - y) < 32
    );
  }
}

