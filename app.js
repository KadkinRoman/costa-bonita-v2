(function () {
  'use strict';

  var WA_NUMBER = '543541208728';
  var WA_BASE = 'https://wa.me/' + WA_NUMBER;
  var root = document.documentElement;

  /* Year */
  var yearEl = document.getElementById('yearNow');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     1. FULL-BLEED CINEMATIC HERO STORYTELLING (AUTO-PLAY + TAP TIMELINE)
     ======================================================================== */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var tlItems = Array.prototype.slice.call(document.querySelectorAll('.tl-item'));
  var currentSlide = 0;
  var SLIDE_MS = 5200;
  var slideTimer = 0;
  var preloadTimer = 0;

  function playSlideVideo(slideEl) {
    if (!slideEl) return;
    var vid = slideEl.querySelector('video');
    if (vid) {
      if (vid.preload === 'none') {
        vid.preload = 'auto';
        vid.load();
      }
      try {
        vid.currentTime = 0;
      } catch (e) {}
      var pr = vid.play();
      if (pr && typeof pr.catch === 'function') {
        pr.catch(function () {});
      }
    }
  }

  function warmNextSlide(nextIdx) {
    var nextSlide = slides[(nextIdx + slides.length) % slides.length];
    if (!nextSlide) return;
    var nextVid = nextSlide.querySelector('video');
    if (nextVid && nextVid.preload === 'none') {
      nextVid.preload = 'auto';
      nextVid.load();
    }
  }

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, idx) {
      var active = idx === currentSlide;
      slide.classList.toggle('is-active', active);
      var vid = slide.querySelector('video');
      if (vid) {
        if (active) {
          playSlideVideo(slide);
        } else {
          vid.pause();
        }
      }
    });

    tlItems.forEach(function (item, idx) {
      item.classList.remove('is-active', 'is-done');
      item.setAttribute('aria-selected', idx === currentSlide ? 'true' : 'false');
      if (idx < currentSlide) {
        item.classList.add('is-done');
      } else if (idx === currentSlide) {
        /* Force reflow so progress bar restarts cleanly */
        void item.offsetWidth;
        item.classList.add('is-active');
      }
    });

    window.clearTimeout(preloadTimer);
    preloadTimer = window.setTimeout(function () {
      warmNextSlide(currentSlide + 1);
    }, 2400);

    window.clearTimeout(slideTimer);
    slideTimer = window.setTimeout(function () {
      showSlide(currentSlide + 1);
    }, SLIDE_MS);
  }

  tlItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-goto-slide'), 10) || 0;
      showSlide(idx);
    });
  });

  if (slides.length) {
    showSlide(0);
  }

  /* ========================================================================
     2. HEADER, MOBILE MENU & SCROLL-DRIVEN CINEMA + STACKING + MANIFESTO
     ======================================================================== */
  var header = document.getElementById('siteHeader');
  var burgerBtn = document.getElementById('burgerBtn');
  var mobileNav = document.getElementById('mobileNav');

  function setMobileNav(open) {
    if (!burgerBtn || !mobileNav) return;
    burgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    burgerBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileNav.hidden = !open;
  }

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener('click', function () {
      setMobileNav(mobileNav.hidden);
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMobileNav(false); });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !mobileNav.hidden) {
        setMobileNav(false);
        burgerBtn.focus();
      }
    });
  }

  /* Split kinetic manifesto into words */
  var manifestoEl = document.getElementById('kineticManifesto');
  var manifestoWords = [];
  if (manifestoEl) {
    var rawText = manifestoEl.textContent.trim().replace(/\s+/g, ' ');
    manifestoEl.textContent = '';
    rawText.split(' ').forEach(function (word) {
      var sp = document.createElement('span');
      sp.className = 'k-word';
      sp.textContent = word;
      manifestoEl.appendChild(sp);
      manifestoWords.push(sp);
    });
  }

  /* Scroll-scrubbed Iris Cinema */
  var irisStory = document.getElementById('historia');
  var irisStepTag = document.getElementById('irisStepTag');
  var irisStepDesc = document.getElementById('irisStepDesc');
  var irisDots = Array.prototype.slice.call(document.querySelectorAll('[data-iris-dot]'));
  var irisCopyStates = [
    {
      tag: '01 / 03 · EL ENTORNO',
      desc: 'A minutos del centro de Villa Carlos Paz, la ciudad baja el ritmo y el lago se abre entre las sierras.'
    },
    {
      tag: '02 / 03 · TU TERRAZA REAL',
      desc: 'Una hamaca frente al San Roque, el verde de la arboleda y el sonido tranquilo de Villa del Lago.'
    },
    {
      tag: '03 / 03 · ADENTRO DEL PREDIO',
      desc: 'Ventanales panorámicos en el Club House, dos piletas, spa y aparts listos para tu escapada.'
    }
  ];
  var lastIrisStage = -1;

  /* Stacking cards */
  var stackCards = Array.prototype.slice.call(document.querySelectorAll('.stack-card'));

  var rafId = 0;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /* Visibility flags so scroll math only runs for visible sections (60 FPS mobile) */
  var heroEl = document.getElementById('hero');
  var marqueeSection = document.getElementById('recorrido');
  var stackSection = document.getElementById('alojamientos');
  var irisActiveInView = true;
  var manifestoActiveInView = true;
  var stackActiveInView = true;

  if ('IntersectionObserver' in window) {
    var perfObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var t = entry.target;
          var vis = entry.isIntersecting;
          if (t === irisStory) irisActiveInView = vis;
          if (t === manifestoEl) manifestoActiveInView = vis;
          if (t === stackSection) stackActiveInView = vis;
          if (t === marqueeSection) {
            marqueeSection.classList.toggle('is-offscreen', !vis);
          }
          if (t === heroEl) {
            var activeVid = slides[currentSlide] ? slides[currentSlide].querySelector('video') : null;
            if (activeVid) {
              if (vis) {
                var pr = activeVid.play();
                if (pr && typeof pr.catch === 'function') pr.catch(function () {});
              } else {
                activeVid.pause();
              }
            }
          }
        });
      },
      { rootMargin: '120px 0px' }
    );
    [irisStory, manifestoEl, stackSection, marqueeSection, heroEl].forEach(function (el) {
      if (el) perfObs.observe(el);
    });
  }

  function onScrollFrame() {
    rafId = 0;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var scrollP = docH > 0 ? clamp01(scrollY / docH) : 0;
    root.style.setProperty('--scroll-p', scrollP.toFixed(4));

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }

    var vh = window.innerHeight || 800;

    /* Iris scroll scrub (only when visible) */
    if (irisStory && irisActiveInView) {
      var rect = irisStory.getBoundingClientRect();
      var travel = Math.max(1, irisStory.offsetHeight - vh);
      var p = clamp01(-rect.top / travel);
      var p1 = clamp01(p / 0.45);
      var p2 = clamp01((p - 0.14) / 0.36);
      var p3 = clamp01((p - 0.56) / 0.36);

      irisStory.style.setProperty('--p1', p1.toFixed(3));
      irisStory.style.setProperty('--p2', p2.toFixed(3));
      irisStory.style.setProperty('--p3', p3.toFixed(3));

      var stageIdx = p < 0.32 ? 0 : p < 0.72 ? 1 : 2;
      if (stageIdx !== lastIrisStage) {
        lastIrisStage = stageIdx;
        if (irisStepTag) irisStepTag.textContent = irisCopyStates[stageIdx].tag;
        if (irisStepDesc) irisStepDesc.textContent = irisCopyStates[stageIdx].desc;
        irisDots.forEach(function (dot, i) {
          dot.classList.toggle('is-on', i === stageIdx);
        });
      }
    }

    /* Kinetic word-by-word highlight (only when visible) */
    if (manifestoEl && manifestoWords.length && manifestoActiveInView) {
      var mRect = manifestoEl.getBoundingClientRect();
      var progress = clamp01((vh * 0.85 - mRect.top) / (vh * 0.62 + mRect.height * 0.35));
      var litCount = Math.round(progress * manifestoWords.length);
      for (var i = 0; i < manifestoWords.length; i++) {
        manifestoWords[i].classList.toggle('is-lit', i < litCount);
      }
    }

    /* Sticky stacking cards depth compression (pure GPU scale, only when visible) */
    if (stackCards.length > 1 && stackActiveInView) {
      for (var s = 0; s < stackCards.length - 1; s++) {
        var nextRect = stackCards[s + 1].getBoundingClientRect();
        var currRect = stackCards[s].getBoundingClientRect();
        var overlap = clamp01((currRect.bottom - nextRect.top) / Math.max(1, currRect.height * 0.85));
        var scale = 1 - overlap * 0.05;
        stackCards[s].style.setProperty('--stack-scale', scale.toFixed(4));
      }
    }
  }

  function scheduleScroll() {
    if (!rafId) {
      rafId = window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  onScrollFrame();

  /* ========================================================================
     3. SCROLL REVEALS, ANIMATED COUNTERS & CENTERED FLOATING DOCK
     ======================================================================== */
  var revealNodes = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window && revealNodes.length) {
    var revObs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach(function (n) { revObs.observe(n); });
  } else {
    revealNodes.forEach(function (n) { n.classList.add('is-in'); });
  }

  /* Animated numeric counters */
  var countNodes = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && countNodes.length) {
    var countObs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseFloat(el.getAttribute('data-count')) || 0;
          var dec = parseInt(el.getAttribute('data-dec'), 10) || 0;
          var startTime = performance.now();
          var duration = 950;
          function tick(now) {
            var t = clamp01((now - startTime) / duration);
            var eased = 1 - Math.pow(1 - t, 3);
            var val = target * eased;
            el.textContent = dec > 0 ? val.toFixed(dec).replace('.', ',') : String(Math.round(val));
            if (t < 1) {
              window.requestAnimationFrame(tick);
            }
          }
          window.requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    countNodes.forEach(function (el) { countObs.observe(el); });
  }

  /* Floating dock visibility: hidden on Hero, Iris cinema & Inquiry */
  var dock = document.getElementById('floatingDock');
  var dockLink = document.getElementById('dockLink');
  var inquiryEl = document.getElementById('consulta');
  var heroVisible = true;
  var irisVisible = false;
  var inquiryVisible = false;

  function syncDock() {
    if (!dock || !dockLink) return;
    var show = !heroVisible && !irisVisible && !inquiryVisible;
    dock.classList.toggle('is-visible', show);
    dock.setAttribute('aria-hidden', show ? 'false' : 'true');
    dockLink.tabIndex = show ? 0 : -1;
  }

  if ('IntersectionObserver' in window && heroEl && inquiryEl) {
    var zoneObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === heroEl) heroVisible = entry.isIntersecting;
          if (entry.target === irisStory) irisVisible = entry.isIntersecting;
          if (entry.target === inquiryEl) inquiryVisible = entry.isIntersecting;
        });
        syncDock();
      },
      { threshold: 0.08 }
    );
    zoneObs.observe(heroEl);
    if (irisStory) zoneObs.observe(irisStory);
    zoneObs.observe(inquiryEl);
  }

  /* ========================================================================
     4. INTERACTIVE LIQUID-CURTAIN COMPARE (EXTERIOR <-> CLIMATIZADA Y SPA)
     ======================================================================== */
  var waterStage = document.getElementById('agua');
  var curtainBox = document.getElementById('curtainBox');
  var curtainRange = document.getElementById('curtainRange');
  var moodBtns = document.querySelectorAll('[data-mood-btn]');

  function setCurtainSplit(pct, animate) {
    if (!curtainBox || !curtainRange) return;
    var val = Math.max(5, Math.min(95, pct));
    curtainBox.classList.toggle('is-animating', Boolean(animate));
    curtainBox.style.setProperty('--split', val + '%');
    curtainRange.value = String(val);

    var mood = val >= 50 ? 'exterior' : 'interior';
    if (waterStage) waterStage.setAttribute('data-mood', mood);
    moodBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-mood-btn') === mood;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  if (curtainRange) {
    curtainRange.addEventListener('input', function () {
      setCurtainSplit(parseInt(curtainRange.value, 10) || 50, false);
    });
  }

  moodBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-mood-btn');
      setCurtainSplit(mode === 'interior' ? 14 : 84, true);
    });
  });

  /* ========================================================================
     5. LIGHTBOX
     ======================================================================== */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCaption = document.getElementById('lbCaption');
  var lbClose = document.getElementById('lbClose');
  var lastTrigger = null;

  function openLightbox(src, cap, trigger) {
    if (!lightbox || !lbImg) return;
    lastTrigger = trigger || document.activeElement;
    lbImg.src = src;
    lbImg.alt = cap || 'Fotografía de Costa Bonita Aparts & Spa';
    if (lbCaption) lbCaption.textContent = cap || '';
    if (typeof lightbox.showModal === 'function') {
      lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
    }
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === 'function') {
      lightbox.close();
    } else {
      lightbox.removeAttribute('open');
    }
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-lb]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightbox(btn.getAttribute('data-lb'), btn.getAttribute('data-cap'), btn);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', function () {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });
  }

  /* ========================================================================
     5B. ZERO-COST INTERACTIVE GOOGLE MAP FACADE
     ======================================================================== */
  var loadMapBtn = document.getElementById('loadMapBtn');
  var mapFrame = document.getElementById('mapFrame');
  if (loadMapBtn && mapFrame) {
    loadMapBtn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.title = 'Mapa interactivo de Costa Bonita Aparts & Spa en Villa Carlos Paz';
      iframe.loading = 'eager';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.src = 'https://maps.google.com/maps?q=Costa+Bonita+Aparts+%26+Spa,+Elpidio+Gonz%C3%A1lez+180,+Villa+Carlos+Paz&t=&z=15&ie=UTF8&iwloc=&output=embed';
      mapFrame.innerHTML = '';
      mapFrame.appendChild(iframe);
    });
  }

  /* ========================================================================
     6. WHATSAPP BOOKING BUILDER (CORDOBA TIMEZONE + PRESETS + VALIDATION)
     ======================================================================== */
  var form = document.getElementById('bookingForm');
  var inEl = document.getElementById('f-in');
  var outEl = document.getElementById('f-out');
  var paxEl = document.getElementById('f-pax');
  var paxMinus = document.getElementById('paxMinus');
  var paxPlus = document.getElementById('paxPlus');
  var catEl = document.getElementById('f-cat');
  var nameEl = document.getElementById('f-name');
  var photosEl = document.getElementById('f-photos');
  var notesEl = document.getElementById('f-notes');
  var previewEl = document.getElementById('waPreview');
  var statusEl = document.getElementById('formStatus');
  var copyBtn = document.getElementById('copyBtn');

  var errIn = document.getElementById('err-in');
  var errOut = document.getElementById('err-out');
  var errPax = document.getElementById('err-pax');

  function getCordobaTodayISO() {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Argentina/Cordoba',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      if (map.year && map.month && map.day) {
        return map.year + '-' + map.month + '-' + map.day;
      }
    } catch (e) {}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function addDaysISO(iso, days) {
    var p = String(iso).split('-').map(Number);
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    return dt.toISOString().slice(0, 10);
  }

  function formatDateAR(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function calcNights(a, b) {
    if (!a || !b) return 0;
    var t1 = Date.parse(a + 'T00:00:00Z');
    var t2 = Date.parse(b + 'T00:00:00Z');
    if (isNaN(t1) || isNaN(t2) || t2 <= t1) return 0;
    return Math.round((t2 - t1) / 86400000);
  }

  function setFieldError(input, errNode, msg) {
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (errNode) errNode.textContent = msg || '';
  }

  function parseValidPax() {
    var raw = paxEl ? String(paxEl.value).trim() : '';
    if (!/^\d+$/.test(raw)) return null;
    var n = parseInt(raw, 10);
    return n >= 1 && n <= 20 ? n : null;
  }

  function buildMessage() {
    var lines = [];
    var name = nameEl ? nameEl.value.trim() : '';
    lines.push(name ? 'Hola, Costa Bonita. Soy ' + name + '.' : 'Hola, Costa Bonita.');
    lines.push('Quisiera consultar disponibilidad y tarifa para:');

    var arrival = inEl ? inEl.value : '';
    var departure = outEl ? outEl.value : '';
    var nights = calcNights(arrival, departure);

    if (arrival && departure && nights > 0) {
      lines.push('• Fechas: ' + formatDateAR(arrival) + ' al ' + formatDateAR(departure) + ' (' + nights + (nights === 1 ? ' noche)' : ' noches)'));
    } else if (arrival) {
      lines.push('• Llegada estimada: ' + formatDateAR(arrival));
    } else {
      lines.push('• Fechas: a definir');
    }

    var pax = parseValidPax();
    if (pax !== null) {
      lines.push('• Huéspedes: ' + pax + (pax === 1 ? ' persona' : ' personas'));
    }

    var cat = catEl ? catEl.value : 'Sin preferencia';
    lines.push(cat && cat !== 'Sin preferencia' ? '• Categoría de interés: ' + cat : '• Categoría de interés: a definir según disponibilidad');

    if (photosEl && photosEl.checked) {
      lines.push(
        cat && cat !== 'Sin preferencia'
          ? '• ¿Me podrían compartir fotos reales de ' + cat + '?'
          : '• ¿Me podrían compartir fotos reales de las unidades disponibles?'
      );
    }

    var notes = notesEl ? notesEl.value.trim() : '';
    if (notes) lines.push('• Comentario: ' + notes);

    lines.push('¡Muchas gracias!');
    return lines.join('\n');
  }

  function refreshPreview() {
    if (previewEl) previewEl.textContent = buildMessage();
  }

  function validateForm() {
    var today = getCordobaTodayISO();
    var ok = true;
    var firstBad = null;
    var arrival = inEl ? inEl.value : '';
    var departure = outEl ? outEl.value : '';

    if (!arrival) {
      setFieldError(inEl, errIn, 'Elegí una fecha de llegada.');
      ok = false;
      firstBad = firstBad || inEl;
    } else if (arrival < today) {
      setFieldError(inEl, errIn, 'La llegada no puede ser anterior a hoy.');
      ok = false;
      firstBad = firstBad || inEl;
    } else {
      setFieldError(inEl, errIn, '');
    }

    if (!departure) {
      setFieldError(outEl, errOut, 'Elegí una fecha de salida.');
      ok = false;
      firstBad = firstBad || outEl;
    } else if (arrival && departure <= arrival) {
      setFieldError(outEl, errOut, 'La salida tiene que ser posterior a la llegada.');
      ok = false;
      firstBad = firstBad || outEl;
    } else {
      setFieldError(outEl, errOut, '');
    }

    if (parseValidPax() === null) {
      setFieldError(paxEl, errPax, 'Ingresá un número entero entre 1 y 20 huéspedes.');
      ok = false;
      firstBad = firstBad || paxEl;
    } else {
      setFieldError(paxEl, errPax, '');
    }

    if (!ok && firstBad && typeof firstBad.focus === 'function') firstBad.focus();
    return ok;
  }

  if (form && inEl && outEl) {
    var todayISO = getCordobaTodayISO();
    inEl.min = todayISO;
    outEl.min = addDaysISO(todayISO, 1);

    inEl.addEventListener('change', function () {
      if (inEl.value) {
        outEl.min = addDaysISO(inEl.value, 1);
        if (!outEl.value || outEl.value <= inEl.value) {
          outEl.value = addDaysISO(inEl.value, 2);
        }
      } else {
        outEl.min = addDaysISO(getCordobaTodayISO(), 1);
      }
      setFieldError(inEl, errIn, '');
      setFieldError(outEl, errOut, '');
      refreshPreview();
    });

    outEl.addEventListener('change', function () {
      setFieldError(outEl, errOut, '');
      refreshPreview();
    });

    if (paxEl) {
      paxEl.addEventListener('input', function () {
        setFieldError(paxEl, errPax, '');
        refreshPreview();
      });
    }

    function stepPax(delta) {
      if (!paxEl) return;
      var cur = parseValidPax();
      var next = cur === null ? 2 : Math.max(1, Math.min(20, cur + delta));
      paxEl.value = String(next);
      setFieldError(paxEl, errPax, '');
      refreshPreview();
    }

    if (paxMinus) paxMinus.addEventListener('click', function () { stepPax(-1); });
    if (paxPlus) paxPlus.addEventListener('click', function () { stepPax(1); });

    [catEl, nameEl, photosEl, notesEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', refreshPreview);
      el.addEventListener('change', refreshPreview);
    });

    /* Quick Argentine getaway presets (next Friday / weekend) */
    function getNextFridayISO(baseIso) {
      var p = baseIso.split('-').map(Number);
      var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      var day = dt.getUTCDay(); // 5 = Friday
      var diff = (5 - day + 7) % 7;
      if (diff === 0) diff = 7;
      dt.setUTCDate(dt.getUTCDate() + diff);
      return dt.toISOString().slice(0, 10);
    }

    var presetBtns = document.querySelectorAll('[data-preset]');
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-preset');
        var fri = getNextFridayISO(getCordobaTodayISO());
        if (mode === 'finde') {
          inEl.value = fri;
          outEl.min = addDaysISO(fri, 1);
          outEl.value = addDaysISO(fri, 2);
          if (paxEl) paxEl.value = '2';
          if (catEl) catEl.value = 'Lofts 101 y 201';
        } else if (mode === 'familia') {
          inEl.value = fri;
          outEl.min = addDaysISO(fri, 1);
          outEl.value = addDaysISO(fri, 3);
          if (paxEl) paxEl.value = '4';
          if (catEl) catEl.value = 'Apart Familiar';
        } else if (mode === 'semana') {
          var mon = addDaysISO(fri, 3);
          inEl.value = mon;
          outEl.min = addDaysISO(mon, 1);
          outEl.value = addDaysISO(mon, 4);
          if (paxEl) paxEl.value = '2';
          if (catEl) catEl.value = 'Apart con cocina';
        }
        presetBtns.forEach(function (b) { b.classList.toggle('is-picked', b === btn); });
        setFieldError(inEl, errIn, '');
        setFieldError(outEl, errOut, '');
        setFieldError(paxEl, errPax, '');
        refreshPreview();
      });
    });

    document.querySelectorAll('.pick-unit').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-category') || 'Sin preferencia';
        if (catEl) catEl.value = cat;
        if (photosEl) photosEl.checked = cat === 'Apart Superior Vista al Lago';
        refreshPreview();
        if (statusEl) {
          statusEl.classList.remove('is-error');
          statusEl.textContent = 'Categoría cargada: ' + cat + '. Elegí tus fechas abajo.';
        }
        var target = document.getElementById('consulta');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        if (inEl) window.setTimeout(function () { inEl.focus({ preventScroll: true }); }, 280);
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = buildMessage();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = '¡Copiado!';
            window.setTimeout(function () { copyBtn.textContent = 'Copiar texto'; }, 2000);
          });
        }
      });
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!validateForm()) {
        if (statusEl) {
          statusEl.classList.add('is-error');
          statusEl.textContent = 'Revisá los campos marcados antes de abrir WhatsApp.';
        }
        return;
      }
      var url = WA_BASE + '?text=' + encodeURIComponent(buildMessage());
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Borrador listo. Abriendo WhatsApp con recepción…';
      }
      window.open(url, '_blank', 'noopener');
    });

    refreshPreview();
  }
})();
