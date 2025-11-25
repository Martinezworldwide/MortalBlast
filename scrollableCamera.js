import Phaser from 'phaser';
export function makeCameraScrollable(scene, { contentHeight }) {
  const camera = scene.cameras.main;
  camera.setBounds(0, 0, camera.width, contentHeight);

  let startY = 0;
  let isDown = false;

  scene.input.on('pointerdown', (pointer) => {
    isDown = true;
    startY = pointer.y;
  });

  scene.input.on('pointerup', () => {
    isDown = false;
  });

  scene.input.on('pointerout', () => {
    isDown = false;
  });

  scene.input.on('pointermove', (pointer) => {
    if (isDown) {
      const dy = pointer.y - startY;
      camera.scrollY -= dy;
      startY = pointer.y;
    }
  });
  scene.input.on('wheel', (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
    camera.scrollY += deltaY * 0.5;
  });
}

