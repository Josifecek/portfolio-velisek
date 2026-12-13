gsap.registerPlugin(ScrollTrigger);

    // plynulý scroll propojený s GSAP
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('.modal').forEach((modal) => {
      modal.addEventListener('show.bs.modal', () => lenis.stop());
      modal.addEventListener('hidden.bs.modal', () => lenis.start());
    });

    ScrollTrigger.create({
    trigger: 'footer',
    start: 'top 90%',              
    toggleClass: { targets: 'body', className: 'dark' }
    });

    // blur pozadí navigace po odscrollování
    ScrollTrigger.create({
      start: 10,
      end: 'max',
      toggleClass: { targets: '.navbar', className: 'scrolled' }
    });

    // odkrytí obrázků
    document.querySelectorAll('.reveal').forEach((box) => {
    const delay = parseFloat(box.dataset.delay) || 0;

    gsap.fromTo(box,
      { y: 80, opacity: 0, filter: 'blur(12px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.2,
        ease: 'power3.out',
        delay: delay,
        scrollTrigger: { trigger: box, start: 'top 85%' }
      });
    });

    // jemný parallax
    document.querySelectorAll('.parallax img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // layout-4 – zvětšení menšího boxu po najetí myší
    const canHover = window.matchMedia('(hover: hover) and (min-width: 481px)');
    const GOLDEN = 1.618;

    // poměr stran obsahu boxu (obrázek nebo video)
    const mediaRatio = (box) => {
      const media = box.querySelector('img, video');
      if (!media) return 0;
      const w = media.naturalWidth || media.videoWidth;
      const h = media.naturalHeight || media.videoHeight;
      return w && h ? w / h : 0;
    };

    document.querySelectorAll('.layout-4 .col-gr').forEach((row) => {
      const isInverse = row.classList.contains('inverse');
      const smallBox = isInverse ? row.firstElementChild : row.lastElementChild;
      const bigBox = isInverse ? row.lastElementChild : row.firstElementChild;

      smallBox.addEventListener('mouseenter', () => {
        if (!canHover.matches || row.classList.contains('is-expanded')) return;

        const rowHeight = row.offsetHeight;
        const totalWidth = smallBox.offsetWidth + bigBox.offsetWidth;
        const smallWidth = totalWidth / (1 + GOLDEN);
        const bigWidth = totalWidth - smallWidth;

        // šířka obsahu při výšce řádku, max. šířka většího boxu
        const targetWidth = Math.min(rowHeight * mediaRatio(smallBox), bigWidth);
        if (targetWidth <= smallWidth + 1) return;

        // převod na fr ve stejném měřítku jako výchozí 1.618fr / 1fr (kvůli plynulé animaci)
        const toFr = (width) => (width / totalWidth) * (1 + GOLDEN);
        const targetFr = toFr(targetWidth);
        const restFr = toFr(totalWidth - targetWidth);
        row.style.setProperty('--col-first', `${isInverse ? targetFr : restFr}fr`);
        row.style.setProperty('--col-second', `${isInverse ? restFr : targetFr}fr`);
        row.style.height = `${rowHeight}px`;
        row.classList.add('is-expanded');
      });

      smallBox.addEventListener('mouseleave', () => {
        row.classList.remove('is-expanded');
      });

      row.addEventListener('transitionend', (e) => {
        if (e.target === row && !row.classList.contains('is-expanded')) {
          row.style.removeProperty('--col-first');
          row.style.removeProperty('--col-second');
          row.style.height = '';
        }
      });
    });

    // videa – nepřetržité přehrávání bez možnosti zastavit
    const videos = document.querySelectorAll('.video-fill');
    const visibleVideos = new Set();

    const keepPlaying = (video) => {
      if (video.ended || video.currentTime >= video.duration - 0.05) {
        video.currentTime = 0;
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
    };

    // přehrávat jen videa na obrazovce (iOS videa mimo obrazovku samo zastavuje)
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          visibleVideos.add(target);
          keepPlaying(target);
        } else {
          visibleVideos.delete(target);
        }
      });
    });

    videos.forEach((video) => {
      video.addEventListener('ended', () => keepPlaying(video));
      videoObserver.observe(video);
    });

    // pojistka pro iOS – pravidelná kontrola, jestli se viditelné video nezastavilo
    setInterval(() => visibleVideos.forEach(keepPlaying), 500);

    MouseFollower.registerGSAP(gsap);
    const cursor = new MouseFollower({
      visible: false,
      visibleOnState: true,
      speed: 0.55
    });