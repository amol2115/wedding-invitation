(() => {
  const $ = s => document.querySelector(s), intro = $('#intro'), body = document.body;

  
/* ---------- Keep screen awake during invitation ---------- */

let wakeLock = null;

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      console.log('Screen Wake Lock activated');

      wakeLock.addEventListener('release', () => {
        console.log('Screen Wake Lock released');
        wakeLock = null;
      });
    }
  } catch (error) {
    console.log('Wake Lock unavailable:', error);
  }
}

async function releaseWakeLock() {
  if (wakeLock) {
    await wakeLock.release();
    wakeLock = null;
  }
}

// Reacquire wake lock when the user returns to the page
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible') {
    await requestWakeLock();
  }
});


  /* ---------- Intro timeline (one pausable clock drives every scene) ---------- */
  const STEPS = [[0, 's1'], [5000, 's2'], [7500, 's3'], [10500, 's4'], [14500, 's5'], [18200, 'end']];
  const CLS = ['done', 'end', 'paused', 'rp', 's1', 's2', 's3', 's4', 's5'];
  let t = 0, last = 0, idx = 0, raf = 0, hold = false, hid = false, active = false, endT = 0;
  const isPaused = () => hold || hid;
  const sync = () => intro.classList.toggle('paused', isPaused());

  function tick(now) {
    if (!active) return;
    if (!isPaused()) t += Math.min(now - last, 100);   // clock stops while paused
    last = now;
    while (idx < STEPS.length && t >= STEPS[idx][0]) {
      const c = STEPS[idx++][1];
      if (c === 'end') return finish(true);
      intro.classList.add(c);
    }
    raf = requestAnimationFrame(tick);
  }
  function finish(soft) {
    active = false; cancelAnimationFrame(raf); clearTimeout(endT);
    /*const close = () => {
      intro.classList.remove('end', 'paused', 'rp'); intro.classList.add('done');
      body.classList.remove('lock'); window.scrollTo(0, 0);
    };*/
    const close = () => {
  intro.classList.remove('end', 'paused', 'rp');
  intro.classList.add('done');
  body.classList.remove('lock');
  window.scrollTo(0, 0);

  // Automatically move to wedding details after 10 seconds
  clearTimeout(autoScrollTimer);

  autoScrollTimer = setTimeout(() => {
    document.querySelector('#details').scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, 10000);
};
    if (soft) { intro.classList.remove('paused'); intro.classList.add('end'); endT = setTimeout(close, 1400); }
    else close();
  }
  function play() {
    requestWakeLock();
    clearTimeout(endT); cancelAnimationFrame(raf);
    intro.classList.remove(...CLS); void intro.offsetWidth;
    body.classList.add('lock'); window.scrollTo(0, 0);
    intro.classList.add('rp');
    t = 0; idx = 0; hold = false; active = true; last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  /* touch-and-hold pause: Pointer Events, no preventDefault, scrolling unaffected */
  intro.addEventListener('pointerdown', e => { if (!active || e.target.closest('button')) return; hold = true; sync(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => intro.addEventListener(n, () => { hold = false; sync(); }));
  intro.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('blur', () => { hold = false; sync(); });

  $('#skip').addEventListener('click', () => finish(false));
  document.querySelectorAll('[data-replay]').forEach(b => b.addEventListener('click', play));

  /* ambient particles */
  const parts = $('.parts');
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;--d:${7 + Math.random() * 7}s;--l:${-Math.random() * 12}s;width:${2 + Math.random() * 3}px;height:${2 + Math.random() * 3}px`;
    parts.appendChild(p);
  }

  /* scroll reveal */
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  
/* ---------- Auto-scroll from invitation to wedding details ---------- */

let autoScrollTimer;

function startInviteAutoScroll() {
  clearTimeout(autoScrollTimer);

  autoScrollTimer = setTimeout(() => {
    const details = document.querySelector('#details');

    if (details && !intro.classList.contains('done')) {
      return;
    }

    if (details) {
      details.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, 10000);
}

// Start the timer after the introduction finishes
const originalFinish = finish;


  /* ---------- Music: starts when the page opens; browsers that block sound start it on the first touch/tap/key ---------- */
/*const mb = $('#music'), au = new Audio('assets/bansuri.mp3');
au.loop = true; au.volume = .55; au.preload = 'auto';
let want = true, playing = false;*/

const mb = $('#music'), au = new Audio('assets/bansuri.mp3');
const musicPrompt = $('#musicPrompt');
const playMusic = $('#playMusic');

//alu
if (!musicPrompt || !playMusic || !mb) {
  console.warn('Music activation elements are missing.');
}

au.loop = true;
au.volume = .55;
au.preload = 'auto';

let want = true, playing = false;

/*function hideMusicPrompt() {
  musicPrompt.classList.add('hidden');
}*/

function hideMusicPrompt() {
  musicPrompt.classList.add('hidden');
  musicPrompt.setAttribute('aria-hidden', 'true');
}

/*playMusic.addEventListener('click', () => {
  want = true;
  label();
  start();
});*/

playMusic.addEventListener('click', async () => {
  want = true;
  label();

  // Hide music prompt immediately
  hideMusicPrompt();

  // Start introduction animation
  if (!active) {
    play();
  }

  // Start music
  try {
    await au.play();
  } catch (error) {
    console.log('Music playback was blocked:', error);
  }
});

const GEST = ['pointerup', 'touchend', 'click', 'keydown'];
const start = () => au.play().catch(() => {});
const label = () => { mb.setAttribute('aria-pressed', want); mb.setAttribute('aria-label', want ? 'Turn music off' : 'Turn music on'); };
function onGesture(e) { if (want && !playing && !mb.contains(e.target)) start(); }
//au.addEventListener('playing', () => { playing = true; GEST.forEach(g => document.removeEventListener(g, onGesture)); });
au.addEventListener('playing', () => {
  playing = true;

  hideMusicPrompt();

  GEST.forEach(g => document.removeEventListener(g, onGesture));
});

au.addEventListener('pause', () => { playing = false; });
GEST.forEach(g => document.addEventListener(g, onGesture));
/*mb.addEventListener('click', () => {
  if (want && !playing) return start();          // autoplay was blocked: first tap starts it
  want = !want; label(); want ? start() : au.pause();
});*/

javascript
mb.addEventListener('click', () => {
  if (want && !playing) {
    start();
    return;
  }

  want = !want;
  label();

  if (want) {
    start();
  } else {
    au.pause();
  }
});

document.addEventListener('visibilitychange', () => {
  hid = document.hidden; sync();
  if (hid) au.pause(); else if (want) start();
});
start();

/* start */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish(false); else play();
})();
