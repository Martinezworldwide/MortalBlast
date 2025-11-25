import Phaser from 'phaser';
import { makeCameraScrollable } from 'scrollableCamera';
import { characterConfig } from 'characterConfig';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterSelectScene' });
    this.selectedPlayer = 'samurai';
    this.selectedEnemy = 'knucklehead';
    this.playerPulseTween = null;
    this.enemyPulseTween = null;
  }
  preload() {
    Object.entries(characterConfig).forEach(([key, config]) => {
      this.load.image(key, config.assetUrl);
    });
    this.load.image('arena', 'https://play.rosebud.ai/assets/arenaBackground.png?O2Xq');
    this.load.image('bomb', 'https://play.rosebud.ai/assets/bombWeapon.png?JblS');
    this.load.image('explosionEffect', 'https://play.rosebud.ai/assets/explosionEffect.png?GJgO');
  }
  create() {
    this.setupBackground();
    this.createTitle();
    this.createPlayerSelection();
    this.createEnemySelection();
    this.createStartButton();
    this.createDivider();
    this.setupInput();
    this.setupScrolling();
  }
  setupBackground() {
    this.background = this.add.image(512, 384, 'arena');
    this.background.setScale(1.2);
    this.background.setTint(0x1a1a2e);
    
    // Dark overlay
    this.overlay = this.add.graphics();
    this.overlay.fillStyle(0x000000, 0.7);
    this.overlay.fillRect(0, 0, 1024, 768);
  }
  createTitle() {
    this.add.text(512, 80, 'SELECT YOUR FIGHTERS', {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      fill: '#ff6b35',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
  }
  createPlayerSelection() {
    this.add.text(256, 150, 'PLAYER', {
      fontSize: '28px',
      fontFamily: 'Arial Black',  
      fill: '#4488ff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const playerOptions = Object.entries(characterConfig)
      .filter(([key, config]) => config.type === 'player')
      .map(([key, config]) => ({ key, name: config.name }));
    this.playerCards = [];
    playerOptions.forEach((option, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 166 + col * 180;
      const y = 270 + row * 220;
      
      const card = this.createCharacterCard(x, y, option.key, option.name, 'player');
      this.playerCards.push(card);
    });
    this.selectPlayerCard(this.playerCards[0]);
  }
  createEnemySelection() {
    this.add.text(768, 150, 'COMPUTER', {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      fill: '#ff4444',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    const enemyOptions = Object.entries(characterConfig)
      .filter(([key, config]) => config.type === 'enemy')
      .map(([key, config]) => ({ key, name: config.name }));
    this.enemyCards = [];
    enemyOptions.forEach((option, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 688 + col * 180;
      const y = 270 + row * 220;
      
      const card = this.createCharacterCard(x, y, option.key, option.name, 'enemy');
      this.enemyCards.push(card);
    });
    this.selectEnemyCard(this.enemyCards[0]);
  }
  createCharacterCard(x, y, characterKey, name, type) {
    const card = this.add.container(x, y);
    
    // Card background
    const bg = this.add.graphics();
    bg.fillStyle(0x1a1a1a, 0.9);
    bg.lineStyle(3, 0x666666);
    bg.fillRoundedRect(-80, -100, 160, 200, 10);
    bg.strokeRoundedRect(-80, -100, 160, 200, 10);
    
    // Character image
    const character = this.add.image(0, -15, characterKey);
    character.setScale(0.09);
    
    // Character name with text wrapping
    const nameText = this.add.text(0, 70, name, {
      fontSize: '14px',
      fontFamily: 'Arial Black',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
      align: 'center',
      wordWrap: { width: 140, useAdvancedWrap: true }
    }).setOrigin(0.5);
    
    // Add a name background for better readability (make it taller for wrapped text)
    const nameBg = this.add.graphics();
    nameBg.fillStyle(0x000000, 0.7);
    nameBg.fillRoundedRect(-70, 50, 140, 45, 5);
    
    card.add([bg, character, nameBg, nameText]);
    card.characterKey = characterKey;
    card.type = type;
    card.bg = bg;
    
    // Make interactive
    card.setSize(160, 200);
    card.setInteractive();
    
    card.on('pointerdown', () => {
      const isNewSelection = (type === 'player' && this.selectedPlayer !== characterKey) || (type === 'enemy' && this.selectedEnemy !== characterKey);
      
      if (type === 'player') {
        this.selectPlayerCard(card);
      } else {
        this.selectEnemyCard(card);
      }
      
      if(isNewSelection) {
      }
    });
    
    // Hover effects
    card.on('pointerover', () => {
      this.tweens.add({
        targets: card,
        scale: 1.05,
        duration: 150,
        ease: 'Power2'
      });
    });
    
    card.on('pointerout', () => {
      this.tweens.add({
        targets: card,
        scale: 1,
        duration: 150,
        ease: 'Power2'
      });
    });
    
    return card;
  }
  selectPlayerCard(card) {
    if (this.playerPulseTween && this.playerPulseTween.isPlaying()) {
      const previousCard = this.playerPulseTween.targets[0];
      this.playerPulseTween.stop();
      // Ensure the previously selected card is reset if not hovered
      if (previousCard && previousCard !== card) {
          previousCard.setScale(1);
      }
    }
    
    // Deselect all player cards visually
    this.playerCards.forEach(c => {
      c.bg.lineStyle(3, 0x666666);
      c.bg.strokeRoundedRect(-80, -100, 160, 200, 10);
    });
    
    // Select this card
    card.bg.lineStyle(4, 0x4488ff);
    card.bg.strokeRoundedRect(-80, -100, 160, 200, 10);
    this.selectedPlayer = card.characterKey;
    
    // Add selection particle effect
    const particles = this.add.particles(card.x, card.y, 'explosionEffect', {
      speed: { min: 50, max: 150 },
      scale: { start: 0.1, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 400,
      tint: 0x4488ff, // Player color
      quantity: 15,
      emitting: false
    });
    particles.explode(15);
    this.time.delayedCall(500, () => particles.destroy());
    // Add selection flash effect
    const flash = this.add.graphics();
    flash.fillStyle(0xffffff, 0.9);
    flash.fillRoundedRect(card.x - 80, card.y - 100, 160, 200, 10);
    flash.setAlpha(0);
    this.tweens.add({
        targets: flash,
        alpha: 1,
        duration: 100,
        ease: 'Cubic.easeIn',
        yoyo: true,
        onComplete: () => flash.destroy()
    });
    // Create new pulse tween
    this.playerPulseTween = this.tweens.add({
        targets: card,
        scale: 1.05,
        ease: 'Sine.easeInOut',
        duration: 500,
        yoyo: true,
        repeat: -1
    });
  }
  selectEnemyCard(card) {
    if (this.enemyPulseTween && this.enemyPulseTween.isPlaying()) {
        const previousCard = this.enemyPulseTween.targets[0];
        this.enemyPulseTween.stop();
        // Ensure the previously selected card is reset if not hovered
        if (previousCard && previousCard !== card) {
            previousCard.setScale(1);
        }
    }
    // Deselect all enemy cards visually
    this.enemyCards.forEach(c => {
      c.bg.lineStyle(3, 0x666666);
      c.bg.strokeRoundedRect(-80, -100, 160, 200, 10);
    });
    
    // Select this card
    card.bg.lineStyle(4, 0xff4444);
    card.bg.strokeRoundedRect(-80, -100, 160, 200, 10);
    this.selectedEnemy = card.characterKey;
    
    // Add selection particle effect
    const particles = this.add.particles(card.x, card.y, 'explosionEffect', {
        speed: { min: 50, max: 150 },
        scale: { start: 0.1, end: 0 },
        alpha: { start: 0.8, end: 0 },
        lifespan: 400,
        tint: 0xff4444, // Enemy color
        quantity: 15,
        emitting: false
    });
    particles.explode(15);
    this.time.delayedCall(500, () => particles.destroy());
    // Add selection flash effect
    const flash = this.add.graphics();
    flash.fillStyle(0xffffff, 0.9);
    flash.fillRoundedRect(card.x - 80, card.y - 100, 160, 200, 10);
    flash.setAlpha(0);
    this.tweens.add({
        targets: flash,
        alpha: 1,
        duration: 100,
        ease: 'Cubic.easeIn',
        yoyo: true,
        onComplete: () => flash.destroy()
    });
    // Create new pulse tween
    this.enemyPulseTween = this.tweens.add({
        targets: card,
        scale: 1.05,
        ease: 'Sine.easeInOut',
        duration: 500,
        yoyo: true,
        repeat: -1
    });
  }
  createStartButton() {
    // Calculate dynamic button position based on number of character rows
    const playerRows = Math.ceil(this.playerCards.length / 2);
    const enemyRows = Math.ceil(this.enemyCards.length / 2);
    const maxRows = Math.max(playerRows, enemyRows);
    
    // card base y is 270, card row height is 220. Button Y should be below the last row.
    // Last card center y = 270 + (maxRows - 1) * 220
    // Last card bottom edge = last card center y + 100 (half card height)
    // Add some padding for the button
    const buttonY = 270 + (maxRows - 1) * 220 + 100 + 40;
    
    const button = this.add.container(512, buttonY);
    
    const bg = this.add.graphics();
    bg.fillStyle(0xff6b35);
    bg.lineStyle(3, 0xffffff);
    bg.fillRoundedRect(-100, -30, 200, 60, 15);
    bg.strokeRoundedRect(-100, -30, 200, 60, 15);
    
    const text = this.add.text(0, 0, 'START BATTLE!', {
      fontSize: '24px',
      fontFamily: 'Arial Black',
      fill: '#ffffff'
    }).setOrigin(0.5);
    
    button.add([bg, text]);
    button.setSize(200, 60);
    button.setInteractive();
    
    // Hover effects
    button.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0xff8855);
      bg.lineStyle(3, 0xffffff);
      bg.fillRoundedRect(-100, -30, 200, 60, 15);
      bg.strokeRoundedRect(-100, -30, 200, 60, 15);
    });
    
    button.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0xff6b35);
      bg.lineStyle(3, 0xffffff);
      bg.fillRoundedRect(-100, -30, 200, 60, 15);
      bg.strokeRoundedRect(-100, -30, 200, 60, 15);
    });
    
    button.on('pointerdown', () => {
      this.startGame();
    });
  }
  createDivider() {
    const divider = this.add.graphics();
    const startY = 130;
    const endY = 700;
    // Background glow for the line
    divider.lineStyle(5, 0xffffff, 0.2);
    divider.lineBetween(512, startY, 512, endY);
    
    // Foreground line
    divider.lineStyle(2, 0xffffff, 0.5);
    divider.lineBetween(512, startY, 512, endY);
    
    // Top and bottom caps
    divider.fillStyle(0xffffff, 0.8);
    divider.fillCircle(512, startY, 4);
    divider.fillCircle(512, endY, 4);
  }
  setupScrolling() {
    const playerRows = Math.ceil(this.playerCards.length / 2);
    const enemyRows = Math.ceil(this.enemyCards.length / 2);
    const maxRows = Math.max(playerRows, enemyRows);
    
    // Calculate content height based on the position of the start button
    const buttonY = 270 + (maxRows - 1) * 220 + 100 + 40;
    const contentHeight = buttonY + 80; // Button Y + half button height + padding
    if (contentHeight > this.cameras.main.height) {
        makeCameraScrollable(this, { contentHeight });
    }
  }
  setupInput() {
    this.input.keyboard.on('keydown-ENTER', () => {
      this.startGame();
    });
  }
  startGame() {
    // Fade out before starting the game
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, (cam, effect) => {
      // Pass selected characters to game scene
      // Create the list of opponents to fight through
      const enemyKeys = Object.entries(characterConfig)
        .filter(([key, config]) => config.type === 'enemy')
        .map(([key]) => key);
      // Start the opponent list with the player's selection
      const opponentList = [this.selectedEnemy, ...enemyKeys.filter(key => key !== this.selectedEnemy)];
      this.scene.start('GameScene', {
        playerCharacter: this.selectedPlayer,
        opponentList: opponentList,
        currentLevel: 0 // Start at level 0
      });
    });
  }
}