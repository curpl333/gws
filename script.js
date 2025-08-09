// ---- Year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Loader logic + background video safe hide
const loader = document.getElementById('loader');
const bgVideo = document.getElementById('bg-video');
let loaded = false;
function hideLoader(){
  if (loaded) return;
  loaded = true;
  loader.classList.add('hide');
  if (bgVideo && !bgVideo.paused) bgVideo.classList.add('playing');
  setTimeout(()=> loader.remove(), 900);
}
if (bgVideo){
  bgVideo.addEventListener('canplaythrough', hideLoader, {once:true});
  bgVideo.addEventListener('error', ()=> setTimeout(hideLoader, 900));
  // safety timeout
  setTimeout(hideLoader, 3500);
} else {
  setTimeout(hideLoader, 900);
}

// ---- Step dropdowns with smooth height animation
document.querySelectorAll('.step').forEach(step => {
  const prompt = step.querySelector('.prompt');
  const details = step.querySelector('.details');

  // If details empty, skip (shouldn't be)
  if (!details) return;

  prompt.addEventListener('click', () => {
    const isOpen = details.classList.contains('open');

    if (isOpen) {
      // close
      details.style.maxHeight = details.scrollHeight + 'px'; // set to current to enable transition
      requestAnimationFrame(()=> {
        details.style.maxHeight = '0px';
        details.classList.remove('open');
      });
    } else {
      // open — set to natural scrollHeight
      details.classList.add('open');
      details.style.maxHeight = details.scrollHeight + 'px';
      // clear max-height after transition so it can adapt if window resized
      details.addEventListener('transitionend', function te(){
        if (details.classList.contains('open')) details.style.maxHeight = 'none';
        details.removeEventListener('transitionend', te);
      });
    }
  });

  // initialize details text -> store text from HTML (so we can reuse)
  // nothing else needed here
});

// ---- Circular inverted cursor overlay (smooth follow + fade)
const invert = document.getElementById('invertCircle');
let fadeTimeout = null;
let lastMove = 0;

// update CSS variables with mouse position
function moveInvert(x,y){
  invert.style.setProperty('--x', x + 'px');
  invert.style.setProperty('--y', y + 'px');
  invert.style.setProperty('--r', '110px'); // size; tweak if needed
  invert.style.opacity = '1';
  // tiny scale pop for responsiveness
  invert.style.transform = 'translateZ(0) scale(1.02)';
  lastMove = Date.now();
  // clear previous fade timer and schedule fade out
  if (fadeTimeout) clearTimeout(fadeTimeout);
  fadeTimeout = setTimeout(()=> {
    // fade after 700ms of inactivity
    invert.style.opacity = '0';
  }, 700);
}

// pointer move (works for mouse & touch when dragging)
document.addEventListener('pointermove', e => {
  moveInvert(e.clientX, e.clientY);
});

// also show on pointerdown then hide slowly on up
document.addEventListener('pointerdown', e => {
  moveInvert(e.clientX, e.clientY);
});
document.addEventListener('pointerup', ()=> {
  if (fadeTimeout) clearTimeout(fadeTimeout);
  fadeTimeout = setTimeout(()=> invert.style.opacity = '0', 300);
});

// hide overlay on leaving window
window.addEventListener('mouseleave', () => invert.style.opacity = '0');

// ---- Accessibility: keyboard toggle for steps (Enter/Space opens focused step)
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('step')) {
    e.preventDefault();
    document.activeElement.querySelector('.prompt').click();
  }
});

// Make each step focusable for keyboard navigation
document.querySelectorAll('.step').forEach(s => s.setAttribute('tabindex','0'));
