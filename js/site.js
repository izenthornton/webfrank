  function toggleMenu() {
    document.getElementById('mobileMenu').classList.toggle('open');
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Email buttons: keep native mailto, but always give visible feedback by
  // copying the address to the clipboard (handles machines with no mail client).
  (function () {
    let toast;
    let hideTimer;
    function showToast(msg) {
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      void toast.offsetWidth; // force reflow so the transition plays
      toast.classList.add('show');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      link.addEventListener('click', () => {
        const addr = link.getAttribute('href').replace('mailto:', '').split('?')[0];
        // Always give feedback (surfaces the address even if nothing else works).
        showToast(addr);
        // Upgrade the message if we can copy to the clipboard.
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(addr)
            .then(() => showToast('Copied to clipboard: ' + addr))
            .catch(() => {});
        }
        // Native mailto still fires for anyone with a mail client set up.
      });
    });
  })();

  // Films marked data-autoplay play while they are on screen and pause when
  // they leave it. Visitors who ask for less motion get the poster and controls.
  (function () {
    const films = document.querySelectorAll('video[data-autoplay]');
    if (!films.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const watch = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { const p = e.target.play(); if (p) p.catch(() => {}); }
        else e.target.pause();
      });
    }, { threshold: 0.5 });
    films.forEach(v => watch.observe(v));
  })();

  // Rover viewer: a thumbnail swaps its view into the stage. Without script
  // each thumbnail is a plain link to its picture.
  (function () {
    const strip = document.getElementById('viewerStrip');
    const stage = document.getElementById('viewerImg');
    const label = document.getElementById('viewerLabel');
    if (!strip || !stage) return;
    const thumbs = Array.from(strip.querySelectorAll('.viewer-thumb'));
    function show(t) {
      const next = new Image();
      stage.classList.add('swapping');
      next.onload = () => {
        stage.src = t.href;
        stage.alt = t.dataset.alt;
        label.textContent = t.dataset.label;
        stage.classList.remove('swapping');
      };
      next.src = t.href;
      thumbs.forEach(o => { o.classList.toggle('is-on', o === t); o.removeAttribute('aria-current'); });
      t.setAttribute('aria-current', 'true');
    }
    thumbs.forEach((t, i) => {
      t.addEventListener('click', (ev) => { ev.preventDefault(); show(t); });
      t.addEventListener('keydown', (ev) => {
        const step = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        ev.preventDefault();
        const n = thumbs[(i + step + thumbs.length) % thumbs.length];
        n.focus(); show(n);
      });
    });
  })();
