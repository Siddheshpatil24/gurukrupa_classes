/* ==========================================================================
   Gurukrupa Classes — Interactive Animations & UI Orchestration
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Book Opening Preloader
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");
  const hidePreloader = () => {
    if (!preloader) return;
    preloader.classList.add("hidden");
  };

  window.addEventListener("load", () => {
    setTimeout(hidePreloader, prefersReducedMotion ? 50 : 1450);
  });
  // Safety fallback in case external fonts take longer
  setTimeout(hidePreloader, 2400);

  /* ------------------------------------------------------------------------
     2. Hero Ambient Golden Dust / Starlight Canvas
     ------------------------------------------------------------------------ */
  function initHeroParticles() {
    const canvas = document.getElementById("heroParticles");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

    const colors = [
      "rgba(181, 94, 21, 0.35)",
      "rgba(212, 162, 76, 0.45)",
      "rgba(27, 50, 82, 0.22)"
    ];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(48, Math.max(22, Math.floor(width / 28)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.4 + 1.1,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -(Math.random() * 0.38 + 0.12),
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2
      }));
    }

    canvas.parentElement.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    let rafId = null;
    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.15;
        p.y += p.vy;

        // Gentle cursor breeze
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0) {
          const force = (110 - dist) / 110;
          p.x += (dx / dist) * force * 0.9;
          p.y += (dy / dist) * force * 0.9;
        }

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    tick();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        tick();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar, Header Glass & Back-to-Top Ring
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgressBar = document.getElementById("scrollProgressBar");
  const backToTopBtn = document.getElementById("backToTop");
  const progressRingFill = document.getElementById("progressRingFill");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const ringCircumference = 2 * Math.PI * 20;

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${progress * 100}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 28);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollTop > 420);
    }

    if (progressRingFill) {
      progressRingFill.style.strokeDashoffset = ringCircumference * (1 - progress);
    }

    // Active Nav Spy
    const offset = 130;
    let currentId = "";
    for (const sec of sections) {
      if (scrollTop + offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    for (const link of navLinks) {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (mobileToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileToggle.classList.remove("open");
      mobileDrawer.classList.remove("open");
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileDrawer.setAttribute("aria-hidden", "true");
    };

    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileToggle.classList.toggle("open", isOpen);
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     5. IntersectionObserver: Scroll Reveals, SVG Path Draw & Counters
     ------------------------------------------------------------------------ */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target || "0", 10);
    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = String(target);
      }
    }

    requestAnimationFrame(frame);
  }

  const revealTargets = document.querySelectorAll(".reveal-up, .reveal-scale");
  const svgDrawTargets = document.querySelectorAll(".svg-draw-on-scroll");
  const counterTargets = document.querySelectorAll(".counter");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = parseInt(entry.target.dataset.delay || "0", 10);
          setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    const svgObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("drawn");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    svgDrawTargets.forEach((el) => svgObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counterTargets.forEach((el) => counterObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
    svgDrawTargets.forEach((el) => el.classList.add("drawn"));
    counterTargets.forEach((el) => (el.textContent = el.dataset.target || "0"));
  }

  /* ------------------------------------------------------------------------
     6. Cursor Spotlight & 3D Perspective Tilt + Magnetic Buttons
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      const intensity = parseFloat(card.dataset.tiltIntensity || "6");
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * intensity).toFixed(2)}deg) rotateY(${(x * intensity).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Testimonial Carousel
     ------------------------------------------------------------------------ */
  const track = document.getElementById("carouselTrack");
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("prevTestimonial");
  const nextBtn = document.getElementById("nextTestimonial");
  const carouselEl = document.getElementById("testimonialCarousel");

  if (track && dotsWrap) {
    const slides = Array.from(track.children);
    let activeIdx = 0;
    let autoTimer = null;

    const dots = slides.map((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
      dot.setAttribute("aria-label", `Show testimonial ${idx + 1}`);
      dot.addEventListener("click", () => goTo(idx));
      dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      activeIdx = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${activeIdx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === activeIdx));
    }

    function startAuto() {
      if (prefersReducedMotion) return;
      stopAuto();
      autoTimer = setInterval(() => goTo(activeIdx + 1), 5500);
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(activeIdx + 1));

    if (carouselEl) {
      carouselEl.addEventListener("mouseenter", stopAuto);
      carouselEl.addEventListener("mouseleave", startAuto);
    }

    startAuto();
  }

  /* ------------------------------------------------------------------------
     10. Smooth FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        const q = other.querySelector(".faq-question");
        if (q) q.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Automatic Folder-Based Gallery & Results Loader (Photos & Videos)
     ------------------------------------------------------------------------ */
  const galleryCards = Array.from(document.querySelectorAll(".gallery-card[data-album]"));
  const lightbox = document.getElementById("galleryLightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxVisual = document.getElementById("lightboxVisual");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxThumbs = document.getElementById("lightboxThumbs");
  const resultsThumbsGrid = document.getElementById("resultsThumbsGrid");
  const openResultsAlbumBtn = document.getElementById("openResultsAlbumBtn");

  const IMAGE_EXT_RE = /\.(jpg|jpeg|png|webp|gif)$/i;
  const VIDEO_EXT_RE = /\.(mp4|webm|mov)$/i;

  const ALBUM_CONFIG = {
    classrooms: {
      title: "Classrooms & Parents Meeting",
      folder: "Gurukrupa/classroom & Parents meeting"
    },
    gunagaurav: {
      title: "Gunagaurav sohla",
      folder: "Gurukrupa/Gunagaurav sohla"
    },
    diwali: {
      title: "Diwali camp",
      folder: "Gurukrupa/Diwali Camp"
    },
    glimpse: {
      title: "Glimpse",
      folder: "Gurukrupa/Glimse"
    },
    results: {
      title: "Student Results",
      folder: "Gurukrupa/Student Results"
    }
  };

  const GALLERY_ALBUMS = {};

  function encodePathSegments(folder, filename) {
    const parts = folder.split("/");
    if (filename) parts.push(filename);
    return parts.map((seg) => encodeURIComponent(seg)).join("/");
  }

  function buildMediaItems(albumKey, folder, files) {
    const title = ALBUM_CONFIG[albumKey]?.title || albumKey;
    return files
      .filter((name) => IMAGE_EXT_RE.test(name) || VIDEO_EXT_RE.test(name))
      .map((name, idx) => {
        const url = encodePathSegments(folder, name);
        const isVideo = VIDEO_EXT_RE.test(name);
        return {
          ...(isVideo ? { video: url } : { src: url }),
          alt: `${title} - ${idx + 1}`,
          caption: `${title} (${idx + 1} / ${files.length})`
        };
      });
  }

  function seedFromManifest() {
    const manifest = window.GURUKRUPA_GALLERY_MANIFEST || {};
    Object.keys(ALBUM_CONFIG).forEach((key) => {
      const cfg = ALBUM_CONFIG[key];
      const entry = manifest[key];
      const files = Array.isArray(entry?.files) ? entry.files : [];
      GALLERY_ALBUMS[key] = {
        title: cfg.title,
        folder: cfg.folder,
        items: buildMediaItems(key, cfg.folder, files)
      };
    });
  }

  async function discoverFolderFiles(folder) {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
      return null;
    }

    try {
      const dirUrl = `${encodePathSegments(folder)}/`;
      const res = await fetch(dirUrl, { cache: "no-store" });
      if (!res.ok) return null;

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("text/html") && !contentType.includes("application/json")) {
        return null;
      }

      if (contentType.includes("application/json")) {
        const jsonList = await res.json();
        return Array.isArray(jsonList)
          ? jsonList.filter((n) => IMAGE_EXT_RE.test(n) || VIDEO_EXT_RE.test(n))
          : null;
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const found = new Set();

      doc.querySelectorAll("a[href]").forEach((anchor) => {
        const rawHref = anchor.getAttribute("href") || "";
        if (!rawHref || rawHref.startsWith("?") || rawHref.startsWith("#") || rawHref.endsWith("/")) {
          return;
        }
        const cleanPath = rawHref.split("?")[0].split("#")[0];
        const rawName = cleanPath.split("/").filter(Boolean).pop();
        if (!rawName) return;

        let decodedName = rawName;
        try {
          decodedName = decodeURIComponent(rawName);
        } catch {
          decodedName = rawName;
        }

        if (IMAGE_EXT_RE.test(decodedName) || VIDEO_EXT_RE.test(decodedName)) {
          found.add(decodedName);
        }
      });

      const sorted = Array.from(found).sort((a, b) => a.localeCompare(b));
      return sorted.length > 0 ? sorted : null;
    } catch {
      return null;
    }
  }

  function formatAlbumCount(items) {
    const videos = items.filter((i) => i.video || i.youtube).length;
    const photos = items.length - videos;
    const parts = [];
    if (photos > 0) parts.push(`${photos} Photo${photos > 1 ? "s" : ""}`);
    if (videos > 0) parts.push(`${videos} Video${videos > 1 ? "s" : ""}`);
    return parts.length ? parts.join(" • ") : "View Album";
  }

  function renderCategoryCovers() {
    galleryCards.forEach((card) => {
      const key = card.dataset.album;
      const album = GALLERY_ALBUMS[key];
      const artBox = card.querySelector(".gallery-art");
      if (!album || !artBox) return;

      const items = album.items || [];
      const firstPhoto = items.find((i) => i.src);
      const firstVideo = items.find((i) => i.video);
      const countLabel = formatAlbumCount(items);

      let mediaMarkup = "";
      if (firstPhoto) {
        mediaMarkup = `<img src="${firstPhoto.src}" alt="${album.title}" class="gallery-cover-img" loading="lazy" />`;
      } else if (firstVideo) {
        mediaMarkup = `
          <video class="gallery-cover-video" muted playsinline preload="metadata">
            <source src="${firstVideo.video}#t=0.5" type="video/mp4" />
          </video>
          <span class="gallery-play-overlay" aria-hidden="true">▶</span>`;
      }

      artBox.innerHTML = `${mediaMarkup}<span class="gallery-count-pill">${countLabel}</span>`;
    });
  }

  function renderResultsStrip() {
    if (!resultsThumbsGrid) return;
    const resultsAlbum = GALLERY_ALBUMS.results;
    const items = resultsAlbum?.items || [];
    resultsThumbsGrid.innerHTML = "";

    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "result-thumb-btn";
      btn.setAttribute("aria-label", `View Student Result ${idx + 1}`);
      btn.innerHTML = item.src
        ? `<img src="${item.src}" alt="${item.alt}" loading="lazy" />`
        : `<video muted playsinline preload="metadata"><source src="${item.video}#t=0.5" /></video>`;
      btn.addEventListener("click", () => openAlbum("results", idx));
      resultsThumbsGrid.appendChild(btn);
    });
  }

  let currentAlbumKey = null;
  let currentMediaIdx = 0;

  function stopActiveMedia() {
    if (!lightboxVisual) return;
    lightboxVisual.querySelectorAll("video").forEach((vid) => {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    });
    lightboxVisual.innerHTML = "";
  }

  function isVideoItem(item) {
    return Boolean(item && (item.video || item.youtube));
  }

  function renderAlbumSlide() {
    if (!currentAlbumKey || !GALLERY_ALBUMS[currentAlbumKey]) return;
    const album = GALLERY_ALBUMS[currentAlbumKey];
    const items = album.items;
    if (!items.length) return;

    currentMediaIdx = (currentMediaIdx + items.length) % items.length;
    const item = items[currentMediaIdx];

    stopActiveMedia();

    const kindLabel = isVideoItem(item) ? "Video" : "Photo";
    lightboxTitle.textContent = album.title;
    lightboxCounter.textContent = `${kindLabel} ${currentMediaIdx + 1} of ${items.length}`;
    lightboxCaption.textContent = item.caption || "";

    if (item.video) {
      const mimeType = item.video.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4";
      lightboxVisual.innerHTML = `
        <video controls autoplay playsinline preload="metadata">
          <source src="${item.video}" type="${mimeType}" />
          Your browser does not support HTML5 video playback.
        </video>`;
    } else if (item.src) {
      lightboxVisual.innerHTML = `<img src="${item.src}" alt="${item.alt || album.title}" />`;
    }

    Array.from(lightboxThumbs.children).forEach((thumb, idx) => {
      thumb.classList.toggle("active", idx === currentMediaIdx);
    });
  }

  function openAlbum(albumKey, startIdx = 0) {
    const album = GALLERY_ALBUMS[albumKey];
    if (!album || !album.items.length || !lightbox) return;
    currentAlbumKey = albumKey;
    currentMediaIdx = startIdx;

    lightboxThumbs.innerHTML = "";
    album.items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lightbox-thumb" + (idx === startIdx ? " active" : "");
      btn.setAttribute("aria-label", `View ${isVideoItem(item) ? "video" : "photo"} ${idx + 1}`);

      if (isVideoItem(item)) {
        btn.innerHTML = `<div class="thumb-video-box" aria-hidden="true">▶</div>`;
      } else if (item.src) {
        btn.innerHTML = `<img src="${item.src}" alt="" loading="lazy" />`;
      }

      btn.addEventListener("click", () => {
        currentMediaIdx = idx;
        renderAlbumSlide();
      });
      lightboxThumbs.appendChild(btn);
    });

    renderAlbumSlide();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    stopActiveMedia();
    lightbox.hidden = true;
    document.body.style.overflow = "";
    currentAlbumKey = null;
  }

  const TEAM_FOLDER = "Gurukrupa/Team";
  const teamCards = Array.from(document.querySelectorAll(".team-card[data-team-match]"));
  const NO_PHOTO_SVG = `<svg class="team-no-photo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.14 0-7.5 2.24-7.5 5v1h15v-1c0-2.76-3.36-5-7.5-5Z" /></svg>`;

  function normalizeToken(str) {
    return String(str || "")
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function renderTeamAvatars(files) {
    if (!teamCards.length) return;
    const imageFiles = (files || []).filter((name) => IMAGE_EXT_RE.test(name));

    teamCards.forEach((card) => {
      const avatarEl = card.querySelector(".team-avatar");
      const nameEl = card.querySelector("h3");
      const tokens = (card.dataset.teamMatch || "")
        .split(",")
        .map((t) => normalizeToken(t))
        .filter(Boolean);

      if (!avatarEl || !tokens.length) return;

      const matchedFile = imageFiles.find((file) => {
        const stem = normalizeToken(file);
        return tokens.some((tok) => stem.includes(tok) || tok.includes(stem));
      });

      if (matchedFile) {
        const src = encodePathSegments(TEAM_FOLDER, matchedFile);
        const alt = nameEl ? nameEl.textContent.trim() : "Team Member";
        avatarEl.classList.remove("no-photo");
        avatarEl.innerHTML = `<img src="${src}" alt="${alt}" loading="lazy" />`;
      } else {
        avatarEl.classList.add("no-photo");
        avatarEl.innerHTML = NO_PHOTO_SVG;
      }
    });
  }

  // 1) Render immediately from manifest fallback
  seedFromManifest();
  renderCategoryCovers();
  renderResultsStrip();
  renderTeamAvatars(window.GURUKRUPA_GALLERY_MANIFEST?.team?.files || []);

  // 2) Live auto-discovery on HTTP servers (e.g. VS Code Live Server) so newly added/changed files appear automatically
  Promise.all(
    Object.keys(ALBUM_CONFIG).map(async (key) => {
      const cfg = ALBUM_CONFIG[key];
      const liveFiles = await discoverFolderFiles(cfg.folder);
      if (liveFiles && liveFiles.length > 0) {
        GALLERY_ALBUMS[key] = {
          title: cfg.title,
          folder: cfg.folder,
          items: buildMediaItems(key, cfg.folder, liveFiles)
        };
        return true;
      }
      return false;
    })
  ).then((updatedFlags) => {
    if (updatedFlags.some(Boolean)) {
      renderCategoryCovers();
      renderResultsStrip();
    }
  });

  discoverFolderFiles(TEAM_FOLDER).then((liveTeamFiles) => {
    if (liveTeamFiles && liveTeamFiles.length > 0) {
      renderTeamAvatars(liveTeamFiles);
    }
  });

  if (openResultsAlbumBtn) {
    openResultsAlbumBtn.addEventListener("click", () => openAlbum("results", 0));
  }

  if (lightbox && lightboxVisual && lightboxTitle && lightboxCaption) {
    galleryCards.forEach((card) => {
      const trigger = () => openAlbum(card.dataset.album, 0);
      card.addEventListener("click", trigger);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () => {
        currentMediaIdx -= 1;
        renderAlbumSlide();
      });
    }

    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => {
        currentMediaIdx += 1;
        renderAlbumSlide();
      });
    }

    if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        currentMediaIdx -= 1;
        renderAlbumSlide();
      }
      if (e.key === "ArrowRight") {
        currentMediaIdx += 1;
        renderAlbumSlide();
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. Click-to-Copy Contact Numbers
     ------------------------------------------------------------------------ */
  const copyButtons = Array.from(document.querySelectorAll(".copy-phone-btn[data-copy]"));
  const copyToast = document.getElementById("copyToast");
  let toastTimer = null;

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } finally {
      document.body.removeChild(area);
    }
  }

  function showCopyToast(number) {
    if (!copyToast) return;
    copyToast.textContent = `Number copied: ${number}`;
    copyToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      copyToast.classList.remove("show");
    }, 2000);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const number = btn.dataset.copy;
      if (!number) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(number);
        } else {
          fallbackCopy(number);
        }
      } catch {
        fallbackCopy(number);
      }

      const stateEl = btn.querySelector(".copy-state");
      btn.classList.add("copied");
      if (stateEl) stateEl.textContent = "Copied ✓";
      showCopyToast(number);

      clearTimeout(btn._copyReset);
      btn._copyReset = setTimeout(() => {
        btn.classList.remove("copied");
        if (stateEl) stateEl.textContent = "Copy";
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     13. Theme-Adaptive Tab Favicon (Light vs Dark View Mode)
     ------------------------------------------------------------------------ */
  const dynamicFavicon = document.getElementById("dynamicFavicon");
  const colorSchemeQuery = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");

  function syncTabFavicon(isDark) {
    if (!dynamicFavicon) return;
    dynamicFavicon.setAttribute("href", isDark ? "logo-white.png" : "logo-removebg-preview.png");
  }

  if (colorSchemeQuery) {
    syncTabFavicon(colorSchemeQuery.matches);
    if (typeof colorSchemeQuery.addEventListener === "function") {
      colorSchemeQuery.addEventListener("change", (event) => syncTabFavicon(event.matches));
    } else if (typeof colorSchemeQuery.addListener === "function") {
      colorSchemeQuery.addListener((event) => syncTabFavicon(event.matches));
    }
  }

  /* ------------------------------------------------------------------------
     14. Init Hero Particles
     ------------------------------------------------------------------------ */
  initHeroParticles();
})();
