import Phaser from 'phaser';
import { makeCameraScrollable } from 'scrollableCamera';
import { CharacterSelectScene } from 'characterSelect';
import { GameScene } from 'gameScene';
// Main config
const config = {
  type: Phaser.AUTO,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: 'phaser-game-container',
    width: 1024,
    height: 768
  },
  backgroundColor: '#1a1a2e',
  input: {
    vr: false,
    sensors: false
  },
  scene: [CharacterSelectScene, GameScene]
};
new Phaser.Game(config);