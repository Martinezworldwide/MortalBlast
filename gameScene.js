import Phaser from 'phaser';
import { Player } from 'player';
import { Enemy } from 'enemy';
import { BombManager } from 'bombManager';
import { Grid } from 'grid';
import { BlockManager } from 'blockManager';
import { PowerUpManager } from 'powerUpManager';
import { characterConfig } from 'characterConfig';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.GRID_SIZE = 64;
    this.GRID_WIDTH = 13;
    this.GRID_HEIGHT = 9;
    this.selectedCharacters = null;
    this.mobileControls = null;
    this.isMobile = false;
    this.mobileBombPlaced = false;
    this.roundStarting = false;
    this.characterNames = {};
    this.cursors = null;
    this.wasd = null;
  }
  preload() {
    // Assets are now preloaded in the CharacterSelectScene
    
  }
  preload() {
    this.load.image('speedIcon', 'https://play.rosebud.ai/assets/speed.png?kU7s');
  }
  create(data) {
    this.isMobile = this.sys.game.device.input.touch;
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.levelData = data;
    this.gameOver = false;
    this.isMenuOpen = false;
    this.mobileBombPlaced = false;
    this.roundStarting = false;
    if (!this.levelData) {
        this.levelData = {
            playerCharacter: 'samurai',
            opponentList: ['knucklehead', 'enemyDemonic', 'enemyPsychic'],
            currentLevel: 0
        };
    }
    
    this.createStoneBlockTexture();
    this.setupScene();
    this.createGrid();
    this.createPowerUpManager();
    this.createBlocks();
    this.createPlayers();
    this.createBombManager();
    this.createUI();
    this.setupInput();
    this.createAtmosphere();
    this.createMobileControls();
    this.createMenuButton();
    this.showRoundStartAnimation();
  }
  setupScene() {
    // Dark atmospheric background
    this.background = this.add.image(512, 384, 'arena');
    this.background.setScale(1.2);
    this.background.setTint(0x1a1a2e);
    
    // Create dramatic lighting overlay
    this.atmosphereLayer = this.add.graphics();
    this.atmosphereLayer.fillGradientStyle(0x0a0a1a, 0x0a0a1a, 0x1a1a2e, 0x1a1a2e, 0.8);
    this.atmosphereLayer.fillRect(0, 0, 1024, 768);
  }
  createGrid() {
    this.grid = new Grid(this, this.GRID_WIDTH, this.GRID_HEIGHT, this.GRID_SIZE);
    this.grid.create();
  }
  createBlocks() {
    this.blockManager = new BlockManager(this, this.GRID_SIZE, this.powerUpManager);
    this.blockManager.createBlocks();
  }
  createPlayers() {
    // Position characters on specific grid cells for consistency
    const startX = 50 + 1 * this.GRID_SIZE; // Player at (1, 1)
    const startY = 80 + 1 * this.GRID_SIZE;
    const enemyX = 50 + (this.GRID_WIDTH - 2) * this.GRID_SIZE; // Enemy at (11, 9)
    const enemyY = 80 + (this.GRID_HEIGHT - 2) * this.GRID_SIZE;
    
    const enemyCharacter = this.levelData.opponentList[this.levelData.currentLevel];
    this.player = new Player(this, startX, startY, this.GRID_SIZE, this.levelData.playerCharacter);
    this.enemy = new Enemy(this, enemyX, enemyY, this.GRID_SIZE, this.player, enemyCharacter);
  }
  createBombManager() {
    this.bombManager = new BombManager(this, this.GRID_SIZE);
  }
  createPowerUpManager() {
    this.powerUpManager = new PowerUpManager(this);
  }
  createUI() {
    // Game title with glow effect
    const title = this.add.text(512, 40, 'MORTAL BOMBAT', {
      fontSize: '36px',
      fontFamily: 'Arial Black',
      fill: '#ff6b35',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    // Level display
    const totalLevels = this.levelData.opponentList.length;
    this.levelText = this.add.text(512, 80, `FIGHT ${this.levelData.currentLevel + 1} / ${totalLevels}`, {
        fontSize: '22px',
        fontFamily: 'Arial Black',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3
    }).setOrigin(0.5);
    
    // Health bars
    this.playerHealthBar = this.add.graphics();
    this.enemyHealthBar = this.add.graphics();
    this.updateHealthBars();
    
    // Victory text (hidden initially)
    this.victoryText = this.add.text(512, 384, '', {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      fill: '#ff6b35',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5).setVisible(false);
    
    // Bomb Capacity UI
    this.add.image(20, 55, 'bomb').setScale(0.04).setOrigin(0, 0.5);
    this.bombCapacityText = this.add.text(55, 55, `x${this.bombManager.bombCapacity}`, {
        fontSize: '18px',
        fontFamily: 'Arial Black',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
    }).setOrigin(0, 0.5);
    
    // Speed Boost UI (hidden initially)
    this.speedBoostUI = this.add.container(20, 85).setVisible(false);
    const speedIcon = this.add.graphics();
    speedIcon.fillStyle(0xffff00);
    speedIcon.fillTriangle(0, 0, 0, 18, 12, 9); // A simple "play" button look-alike for speed
    
    this.speedBoostText = this.add.text(20, 9, '5.0s', {
        fontSize: '18px',
        fontFamily: 'Arial Black',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
    }).setOrigin(0, 0.5);
    
    this.speedBoostUI.add([speedIcon, this.speedBoostText]);
  }
  createMenuButton() {
    const menuButton = this.add.text(1024 - 20, 50, 'MENU', {
        fontSize: '18px',
        fontFamily: 'Arial Black',
        fill: '#ffffff',
        align: 'right'
    }).setOrigin(1, 0.5).setInteractive().setScrollFactor(0);
    menuButton.on('pointerdown', () => {
        this.showMenuModal();
    });
    // Hover effect
    menuButton.on('pointerover', () => menuButton.setFill('#ff6b35'));
    menuButton.on('pointerout', () => menuButton.setFill('#ffffff'));
  }
  showMenuModal() {
    this.isMenuOpen = true;
    this.menuModal = this.add.container(512, 384).setScrollFactor(0).setDepth(20);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.85);
    bg.fillRoundedRect(-180, -150, 360, 300, 15);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeRoundedRect(-180, -150, 360, 300, 15);
    const title = this.add.text(0, -110, 'PAUSED', {
      fontSize: '32px',
      fontFamily: 'Arial Black',
      fill: '#ff6b35'
    }).setOrigin(0.5);
    // Resume Button
    const resumeButton = this.createModalButton(0, -20, 'RESUME GAME', () => this.hideMenuModal());
    // Back to Select Button
    const backButton = this.createModalButton(0, 60, 'EXIT TO MENU', () => {
        // Resume scene before starting another to avoid issues
        this.cameras.main.fadeOut(300, 0, 0, 0, (cam, progress) => {
            if (progress === 1) {
                this.scene.start('CharacterSelectScene');
            }
        });
    });
    this.menuModal.add([bg, title, resumeButton, backButton]);
  }
  hideMenuModal() {
    this.isMenuOpen = false;
    this.menuModal.destroy();
  }
  createModalButton(x, y, text, callback) {
    const button = this.add.text(x, y, text, {
        fontSize: '24px',
        fontFamily: 'Arial Black',
        fill: '#ffffff'
    }).setOrigin(0.5).setInteractive();
    button.on('pointerdown', callback);
    // Hover effect
    button.on('pointerover', () => button.setFill('#ff8855'));
    button.on('pointerout', () => button.setFill('#ffffff'));
    return button;
  }
  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,S,A,D,SPACE');
  }
  createAtmosphere() {
    // Ambient particles for atmosphere
    this.atmosphereParticles = this.add.particles(0, 0, 'explosionEffect', {
      x: { min: 0, max: 1024 },
      y: { min: 0, max: 768 },
      scale: { min: 0.01, max: 0.03 },
      alpha: { min: 0.1, max: 0.3 },
      speed: { min: 10, max: 30 },
      lifespan: 8000,
      frequency: 200,
      tint: 0xff6b35
    });
  }
  update() {
    if (this.gameOver || this.isMenuOpen || this.roundStarting) return;
    
    this.handleInput();
    this.player.update();
    this.enemy.update();
    this.bombManager.update();
    this.physics.add.overlap(this.player.sprite, this.powerUpManager.powerUps, this.powerUpManager.collectPowerUp, null, this.powerUpManager);
    this.checkCollisions();
    this.checkWinCondition();
  }
  handleInput() {
    const speed = this.player.speed;
    // Keyboard Input
    let moved = false;
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      this.player.move(-speed, 0, this.blockManager);
      moved = true;
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      this.player.move(speed, 0, this.blockManager);
      moved = true;
    } else if (this.cursors.up.isDown || this.wasd.W.isDown) {
      this.player.move(0, -speed, this.blockManager);
      moved = true;
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      this.player.move(0, speed, this.blockManager);
      moved = true;
    }
    if (Phaser.Input.Keyboard.JustDown(this.wasd.SPACE)) {
      this.bombManager.placeBomb(this.player.x, this.player.y, 'player');
    }
    // Mobile Input
    if (this.isMobile) {
      if (this.mobileControls.left.isDown) { this.player.move(-speed, 0, this.blockManager); moved = true; }
      else if (this.mobileControls.right.isDown) { this.player.move(speed, 0, this.blockManager); moved = true; }
      else if (this.mobileControls.up.isDown) { this.player.move(0, -speed, this.blockManager); moved = true; }
      else if (this.mobileControls.down.isDown) { this.player.move(0, speed, this.blockManager); moved = true; }
      if (this.mobileControls.bomb.isDown && !this.mobileBombPlaced) {
        this.bombManager.placeBomb(this.player.x, this.player.y, 'player');
        this.mobileBombPlaced = true;
      }
      if (!this.mobileControls.bomb.isDown) {
        this.mobileBombPlaced = false;
      }
    }
    if (!moved) {
        this.player.stop();
    }
  }
  checkCollisions() {
    // Check bomb explosions
    this.bombManager.explosions.forEach(explosion => {
      if (Phaser.Geom.Rectangle.Overlaps(this.player.getBounds(), explosion.getBounds())) {
        this.player.takeDamage(25);
        this.updateHealthBars();
        this.createScreenShake();
      }
      if (Phaser.Geom.Rectangle.Overlaps(this.enemy.getBounds(), explosion.getBounds())) {
        this.enemy.takeDamage(25);
        this.updateHealthBars();
        this.createScreenShake();
      }
      
      // Check block destruction
      this.blockManager.checkExplosionCollision(explosion);
    });
    
    // Power-up collection is now handled in the main update loop
  }
  updateHealthBars() {
    // Player health bar (left side)
    this.playerHealthBar.clear();
    this.playerHealthBar.fillStyle(0x333333);
    this.playerHealthBar.fillRect(20, 20, 200, 20);
    this.playerHealthBar.fillStyle(0xff4444);
    this.playerHealthBar.fillRect(20, 20, (this.player.health / 100) * 200, 20);
    
    // Enemy health bar (right side)
    this.enemyHealthBar.clear();
    this.enemyHealthBar.fillStyle(0x333333);
    this.enemyHealthBar.fillRect(804, 20, 200, 20);
    this.enemyHealthBar.fillStyle(0xff4444);
    this.enemyHealthBar.fillRect(804, 20, (this.enemy.health / 100) * 200, 20);
  }
  updateBombCapacityUI() {
      if (this.bombCapacityText) {
          this.bombCapacityText.setText(`x${this.bombManager.bombCapacity}`);
      }
  }
  updateSpeedBoostUI(remainingTime) {
      if (remainingTime > 0) {
          this.speedBoostUI.setVisible(true);
          this.speedBoostText.setText(`${(remainingTime / 1000).toFixed(1)}s`);
      } else {
          this.speedBoostUI.setVisible(false);
      }
  }
  checkWinCondition() {
    if (this.player.health <= 0) {
      this.endGame(false); // Player lost
    } else if (this.enemy.health <= 0) {
      this.endGame(true); // Player won
    }
  }
  endGame(playerWon) {
    this.gameOver = true;
    let message = '';
    let buttonText = '';
    let nextAction = null;
    const hasNextLevel = this.levelData.currentLevel < this.levelData.opponentList.length - 1;
    if (playerWon) {
        if (hasNextLevel) {
            message = 'YOU WIN!';
            buttonText = 'NEXT FIGHT';
            nextAction = () => {
                this.levelData.currentLevel++;
                this.cameras.main.fadeOut(500, 0, 0, 0, (cam, progress) => {
                    if (progress === 1) this.scene.restart(this.levelData);
                });
            };
        } else {
            message = 'CHAMPION!';
            buttonText = 'PLAY AGAIN';
            nextAction = () => this.scene.start('CharacterSelectScene');
        }
    } else {
        message = 'YOU LOSE!';
        buttonText = 'TRY AGAIN';
        nextAction = () => this.scene.start('CharacterSelectScene');
    }
    this.victoryText.setText(message).setVisible(true);
    this.tweens.add({
        targets: this.victoryText,
        scale: 1.2,
        duration: 500,
        yoyo: true,
        repeat: -1
    });
    this.time.delayedCall(1000, () => {
        this.createEndGameButton(buttonText, nextAction);
    });
  }
  createEndGameButton(text, callback) {
    const buttonY = this.victoryText.y + 100;
    const button = this.add.container(512, buttonY);
    const bg = this.add.graphics();
    const buttonText = this.add.text(0, 0, text, {
        fontSize: '24px',
        fontFamily: 'Arial Black',
        fill: '#ffffff'
    }).setOrigin(0.5);
    const drawButton = (isHover) => {
        bg.clear();
        bg.fillStyle(isHover ? 0xff8855 : 0xff6b35);
        bg.lineStyle(3, 0xffffff);
        bg.fillRoundedRect(-120, -30, 240, 60, 15);
        bg.strokeRoundedRect(-120, -30, 240, 60, 15);
    };
    drawButton(false);
    button.add([bg, buttonText]);
    button.setSize(240, 60).setInteractive();
    button.on('pointerdown', () => {
        this.cameras.main.fadeOut(500, 0, 0, 0, (cam, progress) => {
            if (progress === 1) callback();
        });
    });
    button.on('pointerover', () => drawButton(true));
    button.on('pointerout', () => drawButton(false));
  }
  createScreenShake() {
    this.cameras.main.shake(300, 0.02);
  }
  createMobileControls() {
    if (!this.isMobile) return;
    this.mobileControls = {};
    const dpadX = 120;
    const dpadY = 650;
    const buttonSize = 40;
    const dpadOffset = 60;
    // D-Pad
    this.mobileControls.up = this.createControlButton(dpadX, dpadY - dpadOffset, buttonSize, '⬆');
    this.mobileControls.down = this.createControlButton(dpadX, dpadY + dpadOffset, buttonSize, '⬇');
    this.mobileControls.left = this.createControlButton(dpadX - dpadOffset, dpadY, buttonSize, '⬅');
    this.mobileControls.right = this.createControlButton(dpadX + dpadOffset, dpadY, buttonSize, '➡');
    // Bomb Button
    this.mobileControls.bomb = this.createControlButton(1024 - 120, 650, 55, '💣');
  }
  createControlButton(x, y, radius, text) {
    const buttonContainer = this.add.container(x, y).setScrollFactor(0).setDepth(10);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.4);
    bg.fillCircle(0, 0, radius);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeCircle(0, 0, radius);
    const buttonText = this.add.text(0, 0, text, {
      fontSize: `${radius * 0.8}px`,
      fill: '#ffffff'
    }).setOrigin(0.5);
    buttonContainer.add([bg, buttonText]);
    buttonContainer.setSize(radius * 2, radius * 2).setInteractive();
    // Visual feedback for presses
    buttonContainer.on('pointerdown', () => {
      buttonContainer.setAlpha(0.7);
      buttonContainer.isDown = true;
    });
    buttonContainer.on('pointerup', () => {
      buttonContainer.setAlpha(1);
      buttonContainer.isDown = false;
    });
    buttonContainer.on('pointerout', () => {
      buttonContainer.setAlpha(1);
      buttonContainer.isDown = false;
    });
    return buttonContainer;
  }
  createStoneBlockTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    // Stone block gradient
    const gradient = ctx.createLinearGradient(0, 0, 64, 64);
    gradient.addColorStop(0, '#666666');
    gradient.addColorStop(0.5, '#888888');
    gradient.addColorStop(1, '#444444');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    // Add stone texture lines
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(64, 25);
    ctx.moveTo(0, 45);
    ctx.lineTo(64, 40);
    ctx.stroke();
    
    // Add the texture to Phaser's texture manager
    this.textures.addCanvas('stone-block', canvas);
  }
  showRoundStartAnimation() {
    this.roundStarting = true;
    const container = this.add.container(512, 384).setAlpha(0).setScale(0.5);
    const roundTextContent = `FIGHT ${this.levelData.currentLevel + 1}`;
    const roundText = this.add.text(0, -40, roundTextContent, {
        fontSize: '80px',
        fontFamily: 'Arial Black',
        fill: '#ff6b35',
        stroke: '#000000',
        strokeThickness: 8
    }).setOrigin(0.5);
    const opponentKey = this.levelData.opponentList[this.levelData.currentLevel];
    const opponentName = (characterConfig[opponentKey]?.name || 'UNKNOWN FOE').toUpperCase();
    const opponentNameText = this.add.text(0, 40, opponentName, {
        fontSize: '48px',
        fontFamily: 'Arial Black',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6
    }).setOrigin(0.5);
    container.add([roundText, opponentNameText]);
    
    this.tweens.add({
      targets: container,
      alpha: 1,
      scale: 1,
      duration: 500,
      ease: 'Power2',
      yoyo: true,
      delay: 500,
      hold: 1500,
      onComplete: () => {
        this.roundStarting = false;
        container.destroy();
      }
    });
  }
}