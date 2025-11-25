

export class Grid {
  constructor(scene, width, height, size) {
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.size = size;
    this.graphics = null;
  }
  create() {
    this.graphics = this.scene.add.graphics();
    this.drawGrid();
  }
  drawGrid() {
    this.graphics.lineStyle(1, 0x555577, 0.3);
    
    const startX = 50;
    const startY = 80;
    
    // Draw vertical lines
    for (let i = 0; i <= this.width; i++) {
      const x = startX + i * this.size;
      this.graphics.moveTo(x, startY);
      this.graphics.lineTo(x, startY + this.height * this.size);
    }
    
    // Draw horizontal lines
    for (let i = 0; i <= this.height; i++) {
      const y = startY + i * this.size;
      this.graphics.moveTo(startX, y);
      this.graphics.lineTo(startX + this.width * this.size, y);
    }
    
    this.graphics.strokePath();
    
    // Add arena boundaries with glowing effect
    this.graphics.lineStyle(3, 0xff6b35, 0.6);
    this.graphics.strokeRect(startX - 2, startY - 2, this.width * this.size + 4, this.height * this.size + 4);
  }
}

