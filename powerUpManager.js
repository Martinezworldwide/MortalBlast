

import Phaser from 'phaser';

export class PowerUpManager {
  constructor(scene) {
    this.scene = scene;
    this.powerUps = this.scene.physics.add.group();
  }

  spawnPowerUp(x, y) {
    // 30% chance to spawn a power-up
    if (Math.random() > 0.3) return;

    const powerUpTypes = ['extraBomb', 'speedBoost'];
    const powerUpType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    
    let texture = 'bomb';
    let tint = 0x00ffff; // Aqua for extra bomb
    if (powerUpType === 'speedBoost') {
      // Different color for speed boost
      tint = 0xffff00; // Yellow for speed
    }
    const powerUp = this.powerUps.create(x, y, texture);
    powerUp.setScale(0.06);
    powerUp.setTint(tint);
    powerUp.powerUpType = powerUpType;

    // Bobbing animation
    this.scene.tweens.add({
        targets: powerUp,
        y: y - 10,
        duration: 800,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
    });
  }

  collectPowerUp(playerSprite, powerUp) {
    let collectionTint = 0x00ffff; // Default for extra bomb
    if (powerUp.powerUpType === 'extraBomb') {
        this.scene.bombManager.increaseBombCapacity();
    } else if (powerUp.powerUpType === 'speedBoost') {
        this.scene.player.activateSpeedBoost(5000); // Boost for 5 seconds
        collectionTint = 0xffff00; // Yellow for speed
    }
    
    // Collection effect
    const particles = this.scene.add.particles(powerUp.x, powerUp.y, 'explosionEffect', {
        speed: { min: 50, max: 150 },
        scale: { start: 0.1, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 400,
        tint: collectionTint,
        quantity: 10,
    });
    this.scene.time.delayedCall(500, () => particles.destroy());

    powerUp.destroy();
  }
}

