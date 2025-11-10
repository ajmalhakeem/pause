document.addEventListener('DOMContentLoaded', () => {
  const screens = [
    document.getElementById('static-screen-1'),
    document.getElementById('static-screen-2'),
    document.getElementById('intro-screen'),
    document.getElementById('breathing-screen'),
    document.getElementById('outro-screen')
  ];

  const circle = document.querySelector('#orb .circle');
  const breathText = document.querySelector('.breath-text');
  const outroText = document.querySelector('.outro-text');

  const canvases = [
    document.getElementById('static-canvas-1'),
    document.getElementById('static-canvas-2')
  ];
  const ctxs = canvases.map(c => c.getContext('2d'));

  let screenIndex = 0;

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

    if (screenIndex >= 1) {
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

  // Idle floating animation
  circle.classList.add('idle');

  let isHovering = false;
  let interruptTimeout = null;
  let breathingStartTime = null;
  let breathingInterval = null;
  /* TWEAK NUMBERS HERE AND HERE ONLY, ADJUST TO MATCH IN style.css */
  const BREATH_DURATION = 22000; // 22s total
  const INHALE_DURATION = 8000; // 8s
  const HOLD_DURATION = 6000; // 6s
  const EXHALE_DURATION = 8000; // 8s

  // Update text based on breathing phase
  function updateBreathText() {
    if (!isHovering || !breathingStartTime) return;
    
    const elapsed = (Date.now() - breathingStartTime) % BREATH_DURATION;
    
    if (elapsed < INHALE_DURATION) {
      breathText.textContent = 'breathe in';
    } else if (elapsed < INHALE_DURATION + HOLD_DURATION) {
      breathText.textContent = 'hold';
    } else {
      breathText.textContent = 'breathe out';
    }
  }

  // Handle hover: start breathing animation
  circle.addEventListener('mouseenter', () => {
    isHovering = true;
    
    // Clear any interrupt timeout
    if (interruptTimeout) {
      clearTimeout(interruptTimeout);
      interruptTimeout = null;
    }
    
    // Remove any previous state classes
    circle.classList.remove('interrupted', 'recovering', 'idle');
    
    // Strip inline styles
    circle.style.animation = '';
    circle.style.transition = '';
    circle.style.transform = '';
    
    // Add breathing animation class
    circle.classList.add('breathing');
    
    // Track breathing start time and update text
    breathingStartTime = Date.now();
    updateBreathText();
    
    // Update text continuously
    breathingInterval = setInterval(updateBreathText, 100);
  });

  // Handle hover out: shake then recover
  circle.addEventListener('mouseleave', () => {
    isHovering = false;
    
    // Clear breathing interval
    if (breathingInterval) {
      clearInterval(breathingInterval);
      breathingInterval = null;
    }
    breathingStartTime = null;
    
    // Reset text
    breathText.textContent = 'hover to breathe';
    
    // Remove breathing animation
    circle.classList.remove('breathing');
    
    // Add interrupted state (shake)
    circle.classList.add('interrupted');
    
    // After shake animation completes (300ms), start recovery
    interruptTimeout = setTimeout(() => {
      if (!isHovering) {
        // Remove interrupted state
        circle.classList.remove('interrupted');
        circle.classList.add('recovering');
        
        // Clean up recovering class after transition and return to idle
        setTimeout(() => {
          if (!isHovering) {
            circle.classList.remove('recovering');
            circle.classList.add('idle');
          }
        }, 500);
      }
    }, 300);
  });

  // Click orb to go to outro
  circle.addEventListener('click', () => {
    screens[screenIndex].style.display = 'none';
    screenIndex = screens.length - 1;
    showScreen(screenIndex);
    setTimeout(() => outroText.classList.add('fade-in'), 100);
  });
});
