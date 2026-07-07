import { Application } from './engine/core/Application.js';

const canvas = document.querySelector('#gameCanvas');

if (!canvas) {
  throw new Error("Canvas element was not found.");
}

const configureDebugMode = () => {
  if (typeof window !== 'undefined') {
    const debugEnabled = localStorage.getItem('debug') === 'true';
  
    if (debugEnabled) {
      const debugPanel = document.createElement('div');
      debugPanel.classList.add('debug-panel');
      document.body.appendChild(debugPanel);
  
      const originalUpdate = app.update;
  
      app.update = (deltaTime) => {
        const fps = 1 / deltaTime;
  
        originalUpdate(deltaTime);
  
        debugPanel.innerHTML = `
          FPS: ${fps.toFixed(1)}<br>
          Delta: ${deltaTime.toFixed(4)}s<br>
          Time: ${app.time.elapsedTime.toFixed(2)}s<br>
          Canvas: ${canvas.width} x ${canvas.height}<br>
          Mouse: ${app.input.mouse.position[0].toFixed(0)}, ${app.input.mouse.position[1].toFixed(0)}
        `;
      };
    }
  }
};

/**
 * @param {Application} app 
 */
const configureControls = (app) => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (event) => {
      if (event.key === ' ') {
        if (app.running) {
          app.stop();
        } else {
          app.run();
        }
      }
    });
  }
};

const app = new Application({
  canvas,
});

configureDebugMode();
// configureControls(app);

try {
  await app.load();
  app.run();

  window.addEventListener("beforeunload", () => {
    app.destroy();
  });
} catch (error) {
  console.error(error);
}
