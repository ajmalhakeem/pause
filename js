document.addEventListener('DOMContentLoaded', () => {
  const screens = [
    document.getElementById('static-screen-1'),
    document.getElementById('static-screen-2'),
    document.getElementById('intro-screen'),
    document.getElementById('breathing-screen'),
    document.getElementById('outro-screen')
  ];

  const circle = document.querySelector('#orb .circle');
  const outroText = document.querySelector('.outro-text');

  const canvases = [
    document.getElementById('static-canvas-1'),
    document.getElementById('static-canvas-2')
  ];
  const ctxs = canvases.map(c => c.getContext('2d'));

  let screenIndex = 0;
  let breathingInterval = null;
  let isHovering = false;
  let isTransitioning = false;
  let hoverTimeout;

  // Resize canvases
  function resizeAll() {
    canvases.forEach(c => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    });
  }
  window.addEventListener('resize', resizeAll);
  resizeAll();

  // Static noise
  function drawStatic(ctx, canvas) {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const buffer = new Uint32Array(imageData.data.buffer);
    for (let i = 0; i < buffer.length; i++) {
      const grey = Math.random() * 255;
      buffer[i] = (255 << 24) | (grey << 16) | (grey << 8) | grey;
    }
    ctx.putImageData(imageData, 0, 0);
    requestAnimationFrame(() => drawStatic(ctx, canvas));
  }
  ctxs.forEach((ctx, i) => drawStatic(ctx, canvases[i]));

  // Show screen by index
  function showScreen(index) {
    screens.forEach((s, i) => {
      s.classList.remove('active', 'fade-out');
      s.style.display = (i === index) ? 'flex' : 'none';
    });
    screens[index].classList.add('active');
  }

  // Move to next screen
  function nextScreen() {
    const currentScreen = screens[screenIndex];

    if (screenIndex === 1 || screenIndex > 1) {
      currentScreen.classList.add('fade-out');
      setTimeout(() => {
        currentScreen.style.display = 'none';
        screenIndex++;
        if (screenIndex < screens.length) {
          showScreen(screenIndex);
          if (screenIndex === screens.length - 1) {
            setTimeout(() => outroText.classList.add('fade-in'), 100);
          }
        }
      }, 1000);
    } else {
      currentScreen.style.display = 'none';
      screenIndex++;
      if (screenIndex < screens.length) showScreen(screenIndex);
    }
  }

  // Start with first screen
  showScreen(screenIndex);

  // Click to move through static + intro
  screens[0].addEventListener('click', nextScreen);
  screens[1].addEventListener('click', nextScreen);
  screens[2].addEventListener('click', nextScreen);

  // Idle floating
  circle.classList.add('idle');

  // Breathing function
  function breathe() {
    if (isTransitioning) return;
    isTransitioning = true;

    circle.style.transition = 'transform 4s ease-in-out';
    circle.style.transform = 'translate(-50%, -50%) scale(3.9)'; // inhale

    setTimeout(() => {
      circle.style.transition = 'transform 7s linear';
      circle.style.transform = 'translate(-50%, -50%) scale(3.9)'; // hold

      setTimeout(() => {
        circle.style.transition = 'transform 8s ease-in-out';
        circle.style.transform = 'translate(-50%, -50%) scale(1)'; // exhale

        setTimeout(() => { isTransitioning = false; }, 8000);
      }, 7000);
    }, 4000);
  }

  // Hover breathing
  circle.addEventListener('pointerenter', () => {
    if (isHovering || isTransitioning) return;
    isHovering = true;
    clearTimeout(hoverTimeout);
    clearInterval(breathingInterval);

    circle.style.animationPlayState = 'paused';
    circle.classList.remove('idle');

    breathe();
    breathingInterval = setInterval(breathe, 19000);
  });

  circle.addEventListener('pointerleave', () => {
    hoverTimeout = setTimeout(() => {
      isHovering = false;
      clearInterval(breathingInterval);

      circle.style.transition = 'transform 0.6s ease';
      circle.style.transform = 'translate(-50%, -50%) scale(1)';

      circle.style.animationPlayState = 'running';
      circle.classList.add('idle');
      isTransitioning = false;
    }, 200);
  });

  // Click orb to go to outro
  circle.addEventListener('click', () => {
    clearInterval(breathingInterval);
    isHovering = false;
    circle.style.transition = 'transform 0.5s ease';
    circle.style.transform = 'translate(-50%, -50%) scale(1)';
    circle.classList.remove('idle');

    screens[screenIndex].style.display = 'none';
    screenIndex = screens.length - 1;
    showScreen(screenIndex);
    setTimeout(() => outroText.classList.add('fade-in'), 100);
  });
});
