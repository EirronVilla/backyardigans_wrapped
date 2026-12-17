/* ==========================================================================
   Backyardingans Wrapped — Diseño Editorial Minimalista + Scroll Scrubbing 60fps
   - Íconos SVG geométricos personalizados con grano risográfico (cero emojis genéricos en UI)
   - Tarjetas despejadas (1 por fila en Awards, máx 2 por fila en Momentos y General)
   - Animación continua proporcional al scroll (requestAnimationFrame + lerp)
   ========================================================================== */
(function () {
  "use strict";

  const CSV_FILES = [
    "periods_summary.csv",
    "participants_stats.csv",
    "monthly_stats.csv",
    "heatmap_24x7.csv",
    "top_stickers.csv",
    "peak_days.csv",
    "group_names.csv",
    "duos_domains_emojis.csv",
    "awards.csv",
    "award_evidence.csv",
    "inside_jokes.csv",
    "member_ownership.csv",
    "moments.csv",
    "debates_topics.csv",
    "crazy_stories.csv"
  ];

  const STATE = {
    db: {},
    memberMeta: {},
    activeTab: "awards",
    momentCategory: "Todos",
    expandedMoments: {},
    momentMediaIdx: {},
    overallPeriod: "overall",
    leaderboardMetric: "messages",
    pptSlideIdx: 1
  };

  const PPT_SLIDES = [
    { num: 1, src: "assets/ppt/slide_1.jpg", caption: "Portada · Top 5 teorías conspirativas que creo que son ciertas" },
    { num: 2, src: "assets/ppt/slide_2.jpg", caption: "01 · Estados Unidos y el control del clima en Irán" },
    { num: 3, src: "assets/ppt/slide_3.jpg", caption: "02 · El Titanic lo hundieron a propósito (“se hundió el barquito”)" },
    { num: 4, src: "assets/ppt/slide_4.jpg", caption: "03 · El océano profundo (“estamos mamando > salir del planeta”)" },
    { num: 5, src: "assets/ppt/slide_5.jpg", caption: "04 · Las guerras existen para gastar recursos" },
    { num: 6, src: "assets/ppt/slide_6.jpg", caption: "05 · Reconstrucción del Tercer Templo de Jerusalén" }
  ];

  const STORY_CHAPTERS = [
    {
      id: "cap-stickers",
      num: "01",
      shortNav: "01 · Stickers",
      category: "Stickers & Brainrot",
      headline: "Escribir palabras estaba sobrevalorado.",
      narrative:
        "El 78.6% de todos los archivos del historial no fueron fotos ni documentos: fueron 18,825 stickers. Cuatro integrantes llevaron esta economía visual al extremo.",
      art: "assets/art/art_stickers.jpg",
      tiles: ["#ff2e93", "#22d3ee", "#facc15"]
    },
    {
      id: "cap-podcast",
      num: "02",
      shortNav: "02 · Podcast",
      category: "Podcast Sin Licencia",
      headline: "Ochenta minutos que pudieron ser un texto.",
      narrative:
        "Desde audiolibros de casi dos minutos hasta ruidos críptidos de un segundo donde solo suena aire, más un misterioso archivo MP3 único en toda la historia.",
      art: "assets/art/art_podcast.jpg",
      tiles: ["#10b981", "#f59e0b", "#3b82f6"]
    },
    {
      id: "cap-oficina",
      num: "03",
      shortNav: "03 · Oficina",
      category: "Recursos Humanos & Oficina",
      headline: "Señora, esto es un grupo de amigos.",
      narrative:
        "Una presentación completa de PowerPoint sobre teorías conspirativas, 47 tarjetas de contacto sin contexto y casi un gigabyte subido por una sola persona.",
      art: "assets/art/art_office.jpg",
      tiles: ["#ff6b00", "#3b82f6", "#facc15"]
    },
    {
      id: "cap-fisica",
      num: "04",
      shortNav: "04 · Física Social",
      category: "Física Social Brutal",
      headline: "Silencios largos, madrugadas y fantasmas.",
      narrative:
        "Las leyes invisibles del chat: quién apaga la conversación en pleno día, quién la revive de la nada, quién manda 53 archivos sola y quiénes empataron a 573 mensajes en todo el año.",
      art: "assets/art/art_social.jpg",
      tiles: ["#a855f7", "#ff6b00", "#22d3ee"]
    },
    {
      id: "cap-crimen",
      num: "05",
      shortNav: "05 · Evidencia",
      category: "Escena del Crimen Lingüístico",
      headline: "Mensajes borrados, ediciones y comedia.",
      narrative:
        "Censura administrativa en vivo, 149 mensajes reescritos, 331 'jaja' de cuatro letras, democracia vía encuestas y quien más carcajadas reales provocó en los demás.",
      art: "assets/art/art_crime.jpg",
      tiles: ["#a3e635", "#ff2e93", "#8b5cf6"]
    }
  ];

  /* ==========================================================================
     SISTEMA DE ÍCONOS GEOMÉTRICOS PERSONALIZADOS (Estética Risográfica con Grano)
     ========================================================================== */
  const GEO_SHAPES = {
    brand: `<circle cx="15" cy="20" r="10" fill="#ff2e93" opacity="0.9"/><path d="M19 10 A10 10 0 0 1 29 20 L29 30 L19 30 Z" fill="#8b5cf6" opacity="0.88"/><circle cx="25" cy="14" r="5" fill="#a3e635"/>`,
    sticker_king: `<rect x="7" y="9" width="17" height="17" rx="5" fill="#ff2e93"/><rect x="16" y="14" width="17" height="17" rx="5" fill="#22d3ee" opacity="0.88"/><polygon points="20,6 23,12 17,12" fill="#facc15"/>`,
    sticker_ratio: `<circle cx="20" cy="20" r="13" fill="#8b5cf6"/><path d="M20 7 A13 13 0 0 1 33 20 L20 20 Z" fill="#facc15"/><circle cx="15" cy="23" r="4" fill="#ff2e93"/>`,
    three_stickers: `<circle cx="12" cy="23" r="6.5" fill="#ff6b00"/><circle cx="20" cy="14" r="6.5" fill="#ff2e93" opacity="0.9"/><circle cx="28" cy="23" r="6.5" fill="#22d3ee" opacity="0.9"/>`,
    sticker_thief: `<path d="M8 22 C8 13 32 13 32 22 L28 28 L12 28 Z" fill="#14b8a6"/><circle cx="15" cy="20" r="3.2" fill="#0d0f17"/><circle cx="25" cy="20" r="3.2" fill="#0d0f17"/><polygon points="20,7 24,13 16,13" fill="#facc15"/>`,
    podcast_host: `<rect x="15" y="7" width="10" height="17" rx="5" fill="#10b981"/><path d="M11 19 A9 9 0 0 0 29 19" fill="none" stroke="#ff6b00" stroke-width="3.2" stroke-linecap="round"/><rect x="18" y="28" width="4" height="6" fill="#22d3ee"/>`,
    longest_audio: `<rect x="6" y="17" width="4" height="8" rx="2" fill="#22d3ee"/><rect x="12" y="11" width="4" height="20" rx="2" fill="#10b981"/><rect x="18" y="7" width="4" height="26" rx="2" fill="#facc15"/><rect x="24" y="13" width="4" height="16" rx="2" fill="#ff2e93"/><rect x="30" y="16" width="4" height="10" rx="2" fill="#8b5cf6"/>`,
    cryptid_audio: `<circle cx="20" cy="20" r="4.5" fill="#a3e635"/><circle cx="20" cy="20" r="10" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-dasharray="4 4"/><polygon points="20,4 23,9 17,9" fill="#ff2e93"/>`,
    platinum_mp3: `<circle cx="20" cy="20" r="13" fill="#f59e0b"/><circle cx="20" cy="20" r="7" fill="#ff2e93" opacity="0.85"/><circle cx="20" cy="20" r="2.8" fill="#0d0f17"/>`,
    lone_pptx: `<polygon points="20,6 34,31 6,31" fill="#ff6b00"/><circle cx="20" cy="22" r="5" fill="#22d3ee"/><circle cx="20" cy="22" r="2" fill="#0d0f17"/>`,
    vcf_dealer: `<rect x="7" y="10" width="26" height="20" rx="4" fill="#3b82f6"/><circle cx="15" cy="20" r="4.5" fill="#facc15"/><rect x="22" y="16" width="7" height="3" rx="1.5" fill="#ff2e93"/><rect x="22" y="22" width="5" height="3" rx="1.5" fill="#a3e635"/>`,
    storage_hog: `<rect x="9" y="23" width="22" height="9" rx="3" fill="#ff2e93"/><rect x="11" y="15" width="18" height="9" rx="3" fill="#8b5cf6" opacity="0.92"/><rect x="14" y="8" width="12" height="8" rx="2.5" fill="#22d3ee"/>`,
    vibe_killer: `<polygon points="20,6 32,20 20,34 8,20" fill="#38bdf8"/><rect x="11" y="18.5" width="18" height="3" fill="#0d0f17"/><circle cx="20" cy="20" r="4" fill="#8b5cf6"/>`,
    necromancer: `<polygon points="22,5 10,22 19,22 17,35 30,18 21,18" fill="#facc15"/><circle cx="27" cy="11" r="4" fill="#ff2e93" opacity="0.88"/>`,
    monologue: `<rect x="7" y="8" width="19" height="6" rx="3" fill="#ff6b00"/><rect x="7" y="17" width="24" height="6" rx="3" fill="#ff2e93"/><rect x="7" y="26" width="15" height="6" rx="3" fill="#facc15"/>`,
    goblin_3am: `<path d="M24 8 A12 12 0 1 0 32 26 A9.5 9.5 0 1 1 24 8 Z" fill="#8b5cf6"/><circle cx="25" cy="16" r="2.8" fill="#ff6b00"/><circle cx="31" cy="20" r="2.2" fill="#22d3ee"/>`,
    paid_spectator: `<ellipse cx="14" cy="20" rx="5.5" ry="7" fill="#22d3ee"/><ellipse cx="26" cy="20" rx="5.5" ry="7" fill="#a3e635"/><circle cx="15" cy="20" r="2.4" fill="#0d0f17"/><circle cx="25" cy="20" r="2.4" fill="#0d0f17"/>`,
    deleted_king: `<rect x="9" y="11" width="22" height="18" rx="4" fill="#ff2e93"/><line x1="7" y1="31" x2="33" y2="9" stroke="#a3e635" stroke-width="3.8" stroke-linecap="round"/>`,
    view_once: `<circle cx="20" cy="20" r="12" fill="none" stroke="#ff2e93" stroke-width="3" stroke-dasharray="5 3.5"/><circle cx="20" cy="20" r="5.5" fill="#8b5cf6"/>`,
    history_editor: `<polygon points="9,31 14,29 29,14 25,10 10,25" fill="#22d3ee"/><polygon points="25,10 29,14 32,11 28,7" fill="#ff6b00"/><rect x="9" y="31" width="22" height="2.5" fill="#a3e635"/>`,
    fake_laugh: `<path d="M8 18 A12 12 0 0 0 32 18 Z" fill="#a3e635"/><rect x="11" y="11" width="6" height="3" rx="1.5" fill="#ff2e93"/><rect x="23" y="11" width="6" height="3" rx="1.5" fill="#22d3ee"/>`,
    ignored_links: `<circle cx="15" cy="20" r="7" fill="none" stroke="#3b82f6" stroke-width="3.2"/><circle cx="25" cy="20" r="7" fill="none" stroke="#ff6b00" stroke-width="3.2"/>`,
    poll_queen: `<rect x="8" y="21" width="6" height="11" rx="2" fill="#22d3ee"/><rect x="17" y="10" width="6" height="22" rx="2" fill="#a3e635"/><rect x="26" y="15" width="6" height="17" rx="2" fill="#ff2e93"/>`,
    comedian: `<polygon points="20,5 23.5,15 34,15.5 25.5,22 28.5,32.5 20,26.5 11.5,32.5 14.5,22 6,15.5 16.5,15" fill="#facc15"/><circle cx="20" cy="20" r="5" fill="#ff2e93" opacity="0.88"/>`,
    topic_poop_work: `<rect x="8" y="12" width="24" height="19" rx="4" fill="#ff6b00"/><rect x="15" y="7" width="10" height="6" rx="2" fill="#8b5cf6"/><circle cx="20" cy="21.5" r="5.5" fill="#a3e635"/><circle cx="20" cy="21.5" r="2.2" fill="#0d0f17"/>`,
    topic_poop_dark: `<circle cx="18" cy="20" r="12" fill="#8b5cf6"/><circle cx="22" cy="18" r="9.5" fill="#0d0f17"/><polygon points="22,19 35,12 35,26" fill="#facc15" opacity="0.9"/><circle cx="14" cy="14" r="3" fill="#ff2e93"/>`,
    topic_poop_types: `<polygon points="20,6 28,17 12,17" fill="#ff2e93"/><rect x="11" y="19" width="18" height="6" rx="3" fill="#ff6b00"/><path d="M9 28 C9 25 31 25 31 28 L29 33 L11 33 Z" fill="#a3e635"/>`,
    topic_wyr_fluids: `<polygon points="7,15 19,8 19,13 31,13 31,17 19,17 19,22" fill="#22d3ee"/><polygon points="33,26 21,19 21,24 9,24 9,28 21,28 21,33" fill="#ff2e93"/><circle cx="20" cy="20.5" r="3.5" fill="#facc15"/>`,
    topic_wyr_chaos: `<rect x="8" y="12" width="24" height="3.5" rx="1.7" transform="rotate(-12 20 14)" fill="#ff6b00"/><polygon points="20,13 25,32 15,32" fill="#8b5cf6"/><circle cx="10" cy="23" r="5" fill="#a3e635"/><circle cx="30" cy="19" r="5" fill="#ff2e93"/>`,
    topic_therians: `<polygon points="9,27 11,9 19,18" fill="#ff2e93"/><polygon points="31,27 29,9 21,18" fill="#8b5cf6"/><rect x="9" y="18" width="22" height="14" rx="7" fill="#ff6b00"/><circle cx="15.5" cy="24.5" r="2.3" fill="#a3e635"/><circle cx="24.5" cy="24.5" r="2.3" fill="#a3e635"/>`,
    topic_absurd_census: `<circle cx="16" cy="19" r="10" fill="#22d3ee" opacity="0.9"/><circle cx="25" cy="21" r="10" fill="#ff2e93" opacity="0.85"/><rect x="17" y="29" width="6" height="5" rx="2" fill="#a3e635"/>`,
    story_beirut_jail: `<path d="M11 24 A9 9 0 0 1 29 24 Z" fill="#ff2e93"/><rect x="9" y="24" width="22" height="5" rx="2.5" fill="#8b5cf6"/><polygon points="20,5 22,12 18,12" fill="#ff6b00"/><polygon points="9,10 14,15 11,17" fill="#22d3ee"/><polygon points="31,10 26,15 29,17" fill="#a3e635"/>`,
    story_yogurt_soap: `<rect x="12" y="13" width="16" height="20" rx="4" fill="#22d3ee"/><rect x="15" y="8" width="10" height="5" rx="2" fill="#ff6b00"/><circle cx="27" cy="10" r="3.5" fill="#ff2e93"/><circle cx="31" cy="17" r="2.5" fill="#a3e635"/><circle cx="20" cy="23" r="4.5" fill="#8b5cf6"/>`,
    story_self_robbery: `<rect x="7" y="12" width="26" height="17" rx="4" fill="#8b5cf6"/><rect x="7" y="16" width="26" height="4" fill="#0d0f17"/><circle cx="25" cy="24" r="3.5" fill="#a3e635"/><polygon points="20,5 24,11 16,11" fill="#ff2e93"/>`,
    story_wedding_fb: `<rect x="7" y="11" width="26" height="18" rx="3.5" fill="#ff6b00"/><polygon points="7,12 20,22 33,12" fill="#ff2e93"/><circle cx="29" cy="11" r="4.5" fill="#22d3ee"/>`,
    story_panama_secret: `<circle cx="15" cy="20" r="8.5" fill="#8b5cf6"/><circle cx="25" cy="20" r="8.5" fill="#facc15" opacity="0.9"/><polygon points="20,6 23,12 17,12" fill="#ff2e93"/>`,
    story_stalker_7yrs: `<path d="M5 20 Q20 8 35 20 Q20 32 5 20 Z" fill="#ff2e93"/><circle cx="20" cy="20" r="6" fill="#22d3ee"/><circle cx="20" cy="20" r="2.6" fill="#0d0f17"/>`,
    story_daily_chaos: `<polygon points="22,5 11,21 19,21 17,35 29,19 21,19" fill="#a3e635"/><circle cx="11" cy="12" r="4" fill="#ff6b00"/><circle cx="29" cy="29" r="4" fill="#8b5cf6"/>`,
    lore_default: `<rect x="8" y="8" width="15" height="15" rx="4" fill="#8b5cf6"/><circle cx="25" cy="25" r="8.5" fill="#ff6b00" opacity="0.9"/><circle cx="26" cy="13" r="4" fill="#a3e635"/>`
  };

  const EMPTY_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

  const ANIMATED_STICKER_BASES = new Set([
    "irina_1", "irina_2", "luis_1",
    "sticker_04", "sticker_06", "sticker_07", "sticker_09", "sticker_11",
    "sticker_14", "sticker_17", "sticker_18", "sticker_19", "sticker_20",
    "sticker_21", "sticker_23", "sticker_24",
    "stolen_2", "stolen_3"
  ]);

  const PORTRAIT_MOMENT_SRCS = new Set([
    "assets/moments/moment_10.jpg"
  ]);
  const LANDSCAPE_VIDEO_SRCS = new Set([
    "assets/moments/gym_cris.mp4"
  ]);

  let lazyImgObserver = null;
  let stickerViewportObserver = null;

  function setupLazyMediaObservers() {
    if (!("IntersectionObserver" in window)) return;

    if (!lazyImgObserver) {
      lazyImgObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            const src = img.getAttribute("data-lazy-src");
            if (src) {
              img.src = src;
              img.removeAttribute("data-lazy-src");
            }
            obs.unobserve(img);
          });
        },
        { rootMargin: "260px 0px" }
      );
    }

    if (!stickerViewportObserver) {
      stickerViewportObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) return;
            // Liberar RAM en móviles cuando un sticker animado sale de pantalla
            const wrap = entry.target;
            if (wrap.classList.contains("is-playing")) {
              const img = wrap.querySelector("img[data-static-src]");
              if (img) {
                img.src = img.getAttribute("data-static-src");
              }
              wrap.classList.remove("is-playing");
            }
          });
        },
        { rootMargin: "120px 0px" }
      );
    }
  }

  function observeLazyMedia(scope) {
    const root = scope || document;
    setupLazyMediaObservers();
    const lazyImgs = root.querySelectorAll("img[data-lazy-src]");
    if (!lazyImgObserver) {
      lazyImgs.forEach((img) => {
        img.src = img.getAttribute("data-lazy-src");
        img.removeAttribute("data-lazy-src");
      });
      return;
    }
    lazyImgs.forEach((img) => lazyImgObserver.observe(img));
    if (stickerViewportObserver) {
      root.querySelectorAll(".sticker-anim-wrap").forEach((wrap) => stickerViewportObserver.observe(wrap));
    }
  }

  function renderLazyImg(src, altText, eager, extraAttrs) {
    const attrs = extraAttrs ? " " + extraAttrs : "";
    if (eager) {
      return `<img src="${esc(src)}" alt="${esc(altText)}" decoding="async"${attrs} />`;
    }
    return `<img src="${EMPTY_PIXEL}" data-lazy-src="${esc(src)}" alt="${esc(altText)}" decoding="async"${attrs} />`;
  }

  function renderStickerMediaHtml(assetPath, altText) {
    const pathStr = String(assetPath || "");
    const m = pathStr.match(/([^/\\]+)\.webp$/i);
    const base = m ? m[1].toLowerCase() : "";
    if (base && ANIMATED_STICKER_BASES.has(base)) {
      const staticPath = pathStr.replace(/\.webp$/i, "_static.webp");
      return `
        <div class="sticker-anim-wrap" data-toggle-sticker="true" title="Toca para animar sticker">
          <img src="${EMPTY_PIXEL}" data-lazy-src="${esc(staticPath)}" data-static-src="${esc(staticPath)}" data-anim-src="${esc(pathStr)}" alt="${esc(altText)}" decoding="async" />
          <span class="sticker-gif-badge">GIF</span>
        </div>`;
    }
    return renderLazyImg(pathStr, altText, false);
  }

  function getVideoPosterSrc(mp4Path) {
    return String(mp4Path || "").replace(/\.mp4$/i, "_poster.jpg");
  }

  function renderVideoFacadeHtml(mp4Path, label, eager) {
    const posterSrc = getVideoPosterSrc(mp4Path);
    return `
      <div class="video-poster-facade" data-play-video="${esc(mp4Path)}" data-video-poster="${esc(posterSrc)}">
        ${renderLazyImg(posterSrc, label || "Vista previa de video", Boolean(eager))}
        <span class="video-play-pill">▶ Reproducir video</span>
      </div>`;
  }

  function renderGeoIcon(key) {
    const shapes = GEO_SHAPES[key] || GEO_SHAPES.lore_default;
    return `<div class="custom-geo-icon" aria-hidden="true"><svg viewBox="0 0 40 40">${shapes}</svg></div>`;
  }

  function renderArtBento(imgSrc, altText, tiles, eager) {
    const [c1, c2, c3] = tiles || ["#ff2e93", "#8b5cf6", "#a3e635"];
    return `
      <div class="art-bento-figure scrub-art-parallax">
        <div class="art-bento-main">
          ${renderLazyImg(imgSrc, altText, Boolean(eager))}
        </div>
        <div class="art-geo-tile art-tile-top" style="background:${c1}"></div>
        <div class="art-geo-tile art-tile-mid" style="background:${c2}"></div>
        <div class="art-geo-tile art-tile-bot" style="background:${c3}"></div>
      </div>
    `;
  }

  /* ==========================================================================
     MOTOR SCROLL-SCRUBBING CONTINUO A 60FPS (Proporcional al scroll del usuario)
     ========================================================================== */
  const SCRUB = {
    items: [],
    arts: [],
    hero: null,
    rafId: 0,
    running: false,
    reducedMotion: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function collectScrubTargets() {
    const root = document.getElementById("tab-content");
    if (!root || SCRUB.reducedMotion) return;

    SCRUB.items = Array.from(root.querySelectorAll(".scrub-item")).map((el) => ({
      el,
      cur: 0,
      target: 0
    }));

    SCRUB.arts = Array.from(root.querySelectorAll(".scrub-art-parallax")).map((el) => ({
      el,
      chapter: el.closest(".story-chapter") || el,
      cur: 0.5,
      target: 0.5
    }));

    const heroEl = root.querySelector(".scrub-hero");
    SCRUB.hero = heroEl ? { el: heroEl, cur: 0, target: 0 } : null;

    computeScrubTargets(true);
    requestScrubTick();
  }

  function computeScrubTargets(instant) {
    if (SCRUB.reducedMotion) return;
    const vh = window.innerHeight || 800;
    const maxScrollLeft = Math.max(0, document.documentElement.scrollHeight - (window.scrollY + vh));
    const bottomBoost = clamp01(1 - maxScrollLeft / Math.max(1, vh * 0.42));

    // 1. Cada tarjeta / sección aparece gradualmente desde que entra abajo (96% vh) hasta asentarse
    for (let i = 0; i < SCRUB.items.length; i++) {
      const it = SCRUB.items[i];
      const rect = it.el.getBoundingClientRect();
      const startY = vh * 0.97;
      const endY = vh * (0.54 + 0.4 * bottomBoost);
      let p = (startY - rect.top) / Math.max(1, startY - endY);
      if (rect.top <= endY) p = 1;
      it.target = clamp01(p);
      if (instant) {
        it.cur = it.target;
        const settled = it.cur >= 0.998;
        it.el.classList.toggle("scrub-settled", settled);
        if (!settled) {
          it.el.style.setProperty("--p", it.cur.toFixed(3));
        }
      }
    }

    // 2. Parallax continuo y rotación suave del arte risográfico a lo largo de su capítulo
    for (let i = 0; i < SCRUB.arts.length; i++) {
      const ar = SCRUB.arts[i];
      const rect = ar.chapter.getBoundingClientRect();
      const span = Math.max(1, rect.height + vh * 0.6);
      const p = (vh * 0.85 - rect.top) / span;
      ar.target = clamp01(p);
      if (instant) {
        ar.cur = ar.target;
        ar.el.style.setProperty("--ap", ar.cur.toFixed(3));
      }
    }

    // 3. Hero se repliega gradualmente al iniciar el descenso
    if (SCRUB.hero) {
      const rect = SCRUB.hero.el.getBoundingClientRect();
      const hp = rect.top < 0 ? clamp01(-rect.top / Math.max(1, rect.height * 0.85)) : 0;
      SCRUB.hero.target = hp;
      if (instant) {
        SCRUB.hero.cur = hp;
        SCRUB.hero.el.style.setProperty("--hp", hp.toFixed(3));
      }
    }

    // Actualizar riel activo de capítulos
    const navLinks = document.querySelectorAll(".chapter-jump");
    if (navLinks.length > 0) {
      const chapters = document.querySelectorAll(".story-chapter[id], #hero-top");
      let activeId = "hero-top";
      chapters.forEach((ch) => {
        const r = ch.getBoundingClientRect();
        if (r.top <= vh * 0.38) activeId = ch.getAttribute("id");
      });
      navLinks.forEach((lnk) => {
        lnk.classList.toggle("active", lnk.getAttribute("href") === "#" + activeId);
      });
    }
  }

  function scrubLoop() {
    let stillMoving = false;
    const ease = 0.16;

    for (let i = 0; i < SCRUB.items.length; i++) {
      const it = SCRUB.items[i];
      const diff = it.target - it.cur;
      if (Math.abs(diff) > 0.0015) {
        it.cur += diff * ease;
        stillMoving = true;
      } else {
        it.cur = it.target;
      }
      const settled = it.cur >= 0.998 && it.target >= 0.998;
      if (settled) {
        if (!it.el.classList.contains("scrub-settled")) {
          it.el.classList.add("scrub-settled");
        }
      } else {
        if (it.el.classList.contains("scrub-settled")) {
          it.el.classList.remove("scrub-settled");
        }
        it.el.style.setProperty("--p", it.cur.toFixed(3));
      }
    }

    for (let i = 0; i < SCRUB.arts.length; i++) {
      const ar = SCRUB.arts[i];
      const diff = ar.target - ar.cur;
      if (Math.abs(diff) > 0.0015) {
        ar.cur += diff * ease;
        stillMoving = true;
      } else {
        ar.cur = ar.target;
      }
      ar.el.style.setProperty("--ap", ar.cur.toFixed(3));
    }

    if (SCRUB.hero) {
      const diff = SCRUB.hero.target - SCRUB.hero.cur;
      if (Math.abs(diff) > 0.0015) {
        SCRUB.hero.cur += diff * ease;
        stillMoving = true;
      } else {
        SCRUB.hero.cur = SCRUB.hero.target;
      }
      SCRUB.hero.el.style.setProperty("--hp", SCRUB.hero.cur.toFixed(3));
    }

    if (stillMoving) {
      SCRUB.rafId = requestAnimationFrame(scrubLoop);
    } else {
      SCRUB.running = false;
    }
  }

  function requestScrubTick() {
    if (SCRUB.reducedMotion) return;
    computeScrubTargets(false);
    if (!SCRUB.running) {
      SCRUB.running = true;
      SCRUB.rafId = requestAnimationFrame(scrubLoop);
    }
  }

  /* ---------- Parser CSV RFC-4180 ---------- */
  function parseCsv(text) {
    if (!text) return [];
    const rows = [];
    let cur = "";
    let row = [];
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < text.length && text[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(cur);
          cur = "";
        } else if (ch === "\n") {
          row.push(cur);
          rows.push(row);
          row = [];
          cur = "";
        } else if (ch !== "\r") {
          cur += ch;
        }
      }
    }
    if (cur.length > 0 || row.length > 0) {
      row.push(cur);
      rows.push(row);
    }
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    const out = [];
    for (let r = 1; r < rows.length; r++) {
      if (rows[r].length === 1 && rows[r][0].trim() === "") continue;
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = rows[r][c] !== undefined ? rows[r][c] : "";
      }
      out.push(obj);
    }
    return out;
  }

  const TAB_CSVS = {
    core: ["member_ownership.csv", "participants_stats.csv"],
    awards: [
      "awards.csv",
      "award_evidence.csv",
      "debates_topics.csv",
      "crazy_stories.csv",
      "inside_jokes.csv",
      "top_stickers.csv",
      "peak_days.csv",
      "group_names.csv"
    ],
    moments: ["moments.csv"],
    overall: [
      "periods_summary.csv",
      "monthly_stats.csv",
      "heatmap_24x7.csv",
      "duos_domains_emojis.csv"
    ],
    members: []
  };

  const loadedCsvSet = new Set();
  let localBundlePromise = null;

  function ensureLocalBundleLoaded() {
    if (window.BACKYARDIGANS_CSV_BUNDLE) return Promise.resolve();
    if (localBundlePromise) return localBundlePromise;
    localBundlePromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "js/csv_bundle.js";
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
    return localBundlePromise;
  }

  async function loadSingleCsv(filename) {
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (isHttp) {
      try {
        const res = await fetch("./data/" + filename);
        if (res.ok) return parseCsv(await res.text());
      } catch (_) {}
    }
    await ensureLocalBundleLoaded();
    if (window.BACKYARDIGANS_CSV_BUNDLE && window.BACKYARDIGANS_CSV_BUNDLE[filename]) {
      return parseCsv(window.BACKYARDIGANS_CSV_BUNDLE[filename]);
    }
    return [];
  }

  async function ensureTabDataLoaded(tabId) {
    const needed = [...TAB_CSVS.core, ...(TAB_CSVS[tabId] || TAB_CSVS.overall)].filter((fn) => !loadedCsvSet.has(fn));
    if (needed.length === 0) return;

    await Promise.all(
      needed.map(async (fn) => {
        STATE.db[fn.replace(".csv", "")] = await loadSingleCsv(fn);
        loadedCsvSet.add(fn);
      })
    );

    if (needed.includes("member_ownership.csv")) {
      (STATE.db.member_ownership || []).forEach((m) => {
        STATE.memberMeta[m.name] = m;
      });
    }
  }

  /* ---------- Utilidades ---------- */
  const numFmt = new Intl.NumberFormat("es-CR");
  function fmtInt(v) {
    return numFmt.format(Math.round(Number(v) || 0));
  }
  function fmtDec(v, digits = 1) {
    return (Number(v) || 0).toLocaleString("es-CR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function initials(name) {
    if (!name) return "?";
    const clean = name.replace(/[^\p{L}\p{N}\s]/gu, "").trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return name.slice(0, 2).toUpperCase();
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  function formatMonthCode(ym) {
    if (!ym || !ym.includes("-")) return ym || "—";
    const [y, m] = ym.split("-");
    const names = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    return `${names[Number(m)] || m} ${y}`;
  }
  function formatIsoDate(iso) {
    if (!iso || !iso.includes("-")) return iso || "—";
    const [y, m, d] = iso.split("-");
    const names = ["", "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return `${Number(d)} ${names[Number(m)] || m} ${y}`;
  }

  /* ---------- Marca Minimalista ---------- */
  function renderBrandMark() {
    const brandMark = document.getElementById("brand-mark");
    if (brandMark) brandMark.innerHTML = renderGeoIcon("brand");
  }

  /* ---------- Modales con Animación de Apertura y Cierre ---------- */
  let modalCloseTimer = null;

  function openModal(isWideLightbox) {
    const backdrop = document.getElementById("member-modal-backdrop");
    const body = document.getElementById("member-modal-body");
    if (!backdrop || !body) return;
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    body.classList.toggle("ppt-lightbox", Boolean(isWideLightbox));
    body.scrollTop = 0;
    requestAnimationFrame(() => {
      backdrop.classList.add("open");
    });
  }

  function closeModal() {
    const backdrop = document.getElementById("member-modal-backdrop");
    const body = document.getElementById("member-modal-body");
    if (!backdrop || !body) return;
    backdrop.classList.remove("open");
    if (modalCloseTimer) clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(() => {
      if (!backdrop.classList.contains("open")) {
        body.classList.remove("ppt-lightbox");
      }
      modalCloseTimer = null;
    }, 300);
  }

  function openMemberModal(name) {
    const meta = STATE.memberMeta[name] || {};
    const stats = (STATE.db.participants_stats || []).find((r) => r.period === "overall" && r.name === name);
    if (!stats) return;

    const body = document.getElementById("member-modal-body");
    const audioMin = (Number(stats.audio_seconds) || 0) / 60;

    body.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr auto; align-items:center;">
        <span class="eyebrow-minimal">Expediente Individual · #${esc(stats.rank)}</span>
        <button class="modal-close" type="button" id="close-member-modal">Cerrar</button>
      </div>

      <div>
        <h2 id="modal-member-name" style="margin:0;font-size:1.5rem;font-weight:800;letter-spacing:-0.03em;">${esc(name)}</h2>
        <p style="margin:0.25rem 0 0;font-size:0.9rem;font-weight:600;color:var(--text-secondary);">${esc(meta.crown_title || "Integrante del Grupo")}</p>
        <p style="margin:0.15rem 0 0;font-size:0.8rem;color:var(--text-muted);">${esc(meta.crown_stat || "")}</p>
      </div>

      <div class="kpi-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
        <div class="kpi-card">
          <span class="kpi-label">Mensajes</span>
          <span class="kpi-value">${fmtInt(stats.messages)}</span>
          <span class="kpi-owner">${esc(stats.share_pct)}% del grupo</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Palabras</span>
          <span class="kpi-value">${fmtInt(stats.words)}</span>
          <span class="kpi-owner">${esc(stats.avg_words)} pal/msg</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Stickers</span>
          <span class="kpi-value">${fmtInt(stats.stickers)}</span>
          <span class="kpi-owner">${fmtInt(stats.unique_stickers)} únicos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Memoria</span>
          <span class="kpi-value">${fmtDec(stats.media_mb, 1)} MB</span>
          <span class="kpi-owner">${fmtInt(stats.photos)} fotos · ${fmtInt(stats.videos)} videos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Notas de Voz</span>
          <span class="kpi-value">${fmtDec(audioMin, 1)} min</span>
          <span class="kpi-owner">${fmtInt(stats.audios)} audios</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Risas Provocadas</span>
          <span class="kpi-value">${fmtInt(stats.laughs_received)}</span>
          <span class="kpi-owner">${esc(stats.comedy_per_100)} por 100 msgs</span>
        </div>
      </div>

      <div style="padding-top:0.75rem;border-top:1px solid var(--border);font-size:0.82rem;color:var(--text-secondary);display:grid;gap:0.35rem;">
        <div>Constancia: <strong>${fmtInt(stats.active_days)} días activo</strong> · Racha máxima de <strong>${fmtInt(stats.longest_streak_days)} días</strong></div>
        <div>Actividad: <strong>${fmtInt(stats.edited)}</strong> editados · <strong>${fmtInt(stats.deleted_self)}</strong> eliminados · <strong>${fmtInt(stats.polls)}</strong> encuestas</div>
        <div>Dijo “mae” <strong>${fmtInt(stats.mae_count)}</strong> veces · Etiquetado <strong>@${fmtInt(stats.mentions_received)}</strong> veces</div>
      </div>
    `;

    openModal(false);
    document.getElementById("close-member-modal").addEventListener("click", closeModal);
  }

  function openPhotoLightbox(title, badge, src, quote) {
    const body = document.getElementById("member-modal-body");

    body.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr auto;align-items:center;gap:0.5rem;">
        <span class="eyebrow-minimal">${esc(badge)}</span>
        <button class="modal-close" type="button" id="close-photo-modal">Cerrar</button>
      </div>
      <div style="width:100%;max-height:72vh;background:#090b10;border-radius:16px;overflow:hidden;display:grid;place-items:center;">
        <img src="${esc(src)}" alt="${esc(title)}" style="max-width:100%;max-height:72vh;object-fit:contain;display:block;" />
      </div>
      <div>
        <h3 style="margin:0;font-size:1.1rem;font-weight:700;">${esc(title)}</h3>
        ${quote ? `<p style="margin:0.3rem 0 0;font-size:0.88rem;color:var(--text-muted);font-style:italic;">${esc(quote)}</p>` : ""}
      </div>
    `;

    openModal(true);
    document.getElementById("close-photo-modal").addEventListener("click", closeModal);
  }

  /* ==========================================================================
     PESTAÑA 1: BACKYARDINGANS AWARDS — SCROLLYTELLING MINIMALISTA Y GRADUAL
     ========================================================================== */
  function renderAwardsTab() {
    const awards = STATE.db.awards || [];
    const debates = STATE.db.debates_topics || [];
    const stories = STATE.db.crazy_stories || [];
    const jokes = STATE.db.inside_jokes || [];
    const stickers = STATE.db.top_stickers || [];
    const peakDays = (STATE.db.peak_days || []).slice(0, 6);
    const groupNames = STATE.db.group_names || [];

    const evidenceByAward = {};
    (STATE.db.award_evidence || []).forEach((ev) => {
      if (!evidenceByAward[ev.award_id]) evidenceByAward[ev.award_id] = [];
      evidenceByAward[ev.award_id].push(ev);
    });

    function stripEmojiText(str) {
      return String(str || "").replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, "").trim();
    }

    function buildCleanEvidenceHtml(awardId) {
      if (awardId === "lone_pptx") {
        const curSlide = PPT_SLIDES[STATE.pptSlideIdx - 1] || PPT_SLIDES[0];
        return `
          <div class="ppt-viewer" data-ppt-widget="true">
            <div class="ppt-screen-wrap" data-ppt-zoom="true" title="Ampliar diapositiva">
              ${renderLazyImg(curSlide.src, "Diapositiva " + curSlide.num, false, "data-ppt-img")}
              <span class="ppt-zoom-hint">Ampliar</span>
            </div>
            <div style="font-size:0.8rem;color:var(--text-secondary);font-weight:600;text-align:center;" data-ppt-caption>
              ${esc(curSlide.caption)}
            </div>
            <div class="ppt-controls">
              <button class="ppt-nav-btn" type="button" data-ppt-dir="-1">Anterior</button>
              <span class="ppt-counter" data-ppt-counter>${curSlide.num} / ${PPT_SLIDES.length}</span>
              <button class="ppt-nav-btn" type="button" data-ppt-dir="1">Siguiente</button>
            </div>
          </div>`;
      }

      const items = (evidenceByAward[awardId] || []).slice().sort((x, y) => Number(x.seq) - Number(y.seq));
      if (items.length === 0) return "";

      const stItems = items.filter((i) => i.kind === "sticker");
      const auItems = items.filter((i) => i.kind === "audio");
      const qtItems = items.filter((i) => i.kind === "quote");

      let out = "";

      if (stItems.length > 0) {
        out += `
          <div class="clean-stickers-trio">
            ${stItems
              .map(
                (st) => `
                <div class="clean-sticker-slot">
                  ${renderStickerMediaHtml(st.asset_path, st.label)}
                  <div class="clean-sticker-caption">${esc(st.label)} · ${esc(st.meta)}</div>
                </div>`
              )
              .join("")}
          </div>`;
      }

      if (auItems.length > 0) {
        out += `
          <div class="clean-audio-list">
            ${auItems
              .slice(0, 2)
              .map(
                (au) => `
                  <div class="clean-audio-item">
                    <div class="clean-audio-top">
                      <span>${esc(stripEmojiText(au.label))}</span>
                      <span>${esc(au.meta)}</span>
                    </div>
                    <div class="lazy-audio-slot">
                      <button class="lazy-audio-trigger" type="button" data-play-audio="${esc(au.asset_path)}">
                        ▶ Reproducir audio
                      </button>
                    </div>
                    ${au.content ? `<div class="clean-audio-note">${esc(au.content)}</div>` : ""}
                  </div>`
              )
              .join("")}
          </div>`;
      }

      if (qtItems.length > 0) {
        out += `
          <div class="clean-quotes-list">
            ${qtItems
              .slice(0, 2)
              .map(
                (q) => `
                <div class="clean-quote-row">
                  <div class="clean-quote-text">${esc(stripEmojiText(q.content))}</div>
                  <div class="clean-quote-meta">${esc(q.label)}${q.meta ? " · " + esc(q.meta) : ""}</div>
                </div>`
              )
              .join("")}
          </div>`;
      }

      return out;
    }

    const chaptersHtml = STORY_CHAPTERS.map((chap) => {
      const chapAwards = awards.filter((a) => a.category === chap.category);
      const cardsHtml = chapAwards
        .map(
          (a) => `
          <article class="clean-award-card scrub-item">
            <div class="clean-award-head">
              ${renderGeoIcon(a.id)}
              <div>
                <h3 class="clean-award-title">${esc(a.title)}</h3>
                <p class="clean-award-sub">${esc(a.category)}</p>
              </div>
            </div>

            <div class="clean-winner-block">
              <div class="clean-winner-name">${esc(a.winner)}</div>
              <div class="clean-winner-stat">${esc(a.stat_main)}</div>
            </div>

            <p class="clean-award-story">${esc(a.description)}</p>
            ${buildCleanEvidenceHtml(a.id)}
            <div class="clean-runner-note">${esc(a.runner_up)}</div>
          </article>`
        )
        .join("");

      return `
        <section class="story-chapter split-chapter" id="${chap.id}">
          <div class="chapter-sticky-col">
            <div>
              <span class="chapter-index">Capítulo ${chap.num}</span>
              <h2 class="chapter-headline">${esc(chap.headline)}</h2>
              <p class="chapter-narrative">${esc(chap.narrative)}</p>
            </div>
            ${renderArtBento(chap.art, chap.headline, chap.tiles)}
          </div>

          <div class="chapter-stream-col">
            ${cardsHtml}
          </div>
        </section>
      `;
    }).join("");

    // Top 12 stickers en grilla aireada (4 por fila máx en desktop)
    const stickersHtml = stickers
      .slice(0, 12)
      .map(
        (s) => `
        <div class="sticker-card scrub-item">
          <div style="width:100%;display:flex;justify-content:space-between;font-size:0.76rem;color:var(--text-muted);font-weight:600;">
            <span>#${esc(s.rank)}</span>
            <span>${fmtInt(s.count)} usos</span>
          </div>
          <div class="sticker-img-wrap">
            ${renderStickerMediaHtml(s.asset_file, "Sticker #" + s.rank)}
          </div>
          <div style="font-size:0.78rem;color:var(--text-secondary);">
            <strong style="color:var(--text);display:block;">${esc(s.top_sender)}</strong>
            ${fmtInt(s.top_sender_count)} envíos (${esc(s.top_sender_pct)}%)
          </div>
        </div>`
      )
      .join("");

    // Chistes internos (máximo 2 tarjetas por fila, limpias)
    const jokesHtml = jokes
      .map(
        (j) => `
        <article class="card scrub-item">
          <div class="clean-award-head">
            ${renderGeoIcon("lore_default")}
            <div>
              <h3 class="clean-award-title">${esc(j.title)}</h3>
              <p class="clean-award-sub">${esc(j.badge)}</p>
            </div>
          </div>
          <p class="clean-award-story">${esc(j.story)}</p>
          <div class="clean-quote-row">
            <div class="clean-quote-text">${esc(j.quote)}</div>
            <div class="clean-quote-meta">${esc(j.protagonists)}</div>
          </div>
        </article>`
      )
      .join("");

    const peakDaysHtml = peakDays
      .map(
        (d) => `
        <div style="padding:0.8rem 0;border-bottom:1px solid var(--border);display:grid;gap:0.2rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.9rem;font-weight:700;">
            <span>#${esc(d.rank)} · ${esc(d.nice_date)}</span>
            <span>${fmtInt(d.messages)} msgs</span>
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);">
            Lideró ${esc(d.top_sender)} (${fmtInt(d.top_sender_msgs)}) · Hora pico ${esc(d.peak_hour)} · <em>${esc(d.topic_clue)}</em>
          </div>
        </div>`
      )
      .join("");

    const namesTimelineHtml = groupNames
      .slice()
      .reverse()
      .map(
        (g) => `
        <div class="name-event">
          <div class="name-date">${esc(formatIsoDate(g.date))}</div>
          <div>
            <div class="name-title">“${esc(g.new_name)}”</div>
            <div class="name-author">${esc(g.changed_by)} · ${fmtDec(g.days_active, 1)} días</div>
          </div>
        </div>`
      )
      .join("");

    function formatDebateQuoteRow(rawQuote) {
      const txt = String(rawQuote || "").trim();
      if (!txt) return "";
      const lastDash = txt.lastIndexOf(" — ");
      if (lastDash > 0 && !txt.slice(lastDash + 3).includes("“")) {
        const body = txt.slice(0, lastDash).trim();
        const meta = txt.slice(lastDash + 3).trim();
        return `
          <div class="clean-quote-row">
            <div class="clean-quote-text">${esc(body)}</div>
            <div class="clean-quote-meta">${esc(meta)}</div>
          </div>`;
      }
      return `
        <div class="clean-quote-row">
          <div class="clean-quote-text">${esc(txt)}</div>
        </div>`;
    }

    function buildNarrativeTopicCards(rows) {
      return rows
        .map((d) => {
          const quotesHtml = [d.quote_1, d.quote_2, d.quote_3].map(formatDebateQuoteRow).filter(Boolean).join("");
          return `
            <article class="clean-award-card scrub-item">
              <div class="clean-award-head">
                ${renderGeoIcon(d.icon || d.id)}
                <div>
                  <h3 class="clean-award-title">${esc(d.title)}</h3>
                  <p class="clean-award-sub">${esc(d.tag)}</p>
                </div>
              </div>

              <div class="clean-winner-block">
                <div class="clean-winner-name" style="font-size:1.28rem;line-height:1.25;">${esc(d.headline)}</div>
                <div class="clean-winner-stat">${esc(d.protagonists)}</div>
              </div>

              <p class="clean-award-story">${esc(d.story)}</p>
              ${quotesHtml ? `<div class="clean-quotes-list">${quotesHtml}</div>` : ""}
            </article>`;
        })
        .join("");
    }

    const debatesCardsHtml = buildNarrativeTopicCards(debates);
    const storiesCardsHtml = buildNarrativeTopicCards(stories);

    const debatesChapterHtml =
      debates.length > 0
        ? `
        <section class="story-chapter split-chapter" id="cap-debates">
          <div class="chapter-sticky-col">
            <div>
              <span class="chapter-index">Capítulo 06</span>
              <h2 class="chapter-headline">Conversaciones que jamás debieron salir a la luz.</h2>
              <p class="chapter-narrative">
                513 mensajes sobre ir al baño —en el trabajo, a oscuras o saliendo enjabonado de la ducha—, 52 dilemas de “¿Qué prefieren?” y las obsesiones filosóficas más absurdas del grupo.
              </p>
            </div>
            ${renderArtBento("assets/art/art_topics.jpg", "Grandes debates filosóficos del grupo", ["#8b5cf6", "#ff6b00", "#a3e635"])}
          </div>

          <div class="chapter-stream-col">
            ${debatesCardsHtml}
          </div>
        </section>`
        : "";

    const storiesChapterHtml =
      stories.length > 0
        ? `
        <section class="story-chapter split-chapter" id="cap-historias">
          <div class="chapter-sticky-col">
            <div>
              <span class="chapter-index">Capítulo 07</span>
              <h2 class="chapter-headline">“La cosa es que...”: historias que parecen inventadas.</h2>
              <p class="chapter-narrative">
                Desde cuatro días arrestado por militares en Beirut por seguir Google Maps hasta venganzas con jabón en la refrigeradora de la oficina, auto-robos bancarios y dramas familiares dignos de Netflix.
              </p>
            </div>
            ${renderArtBento("assets/art/art_stories.jpg", "Historias surreales y anécdotas del grupo", ["#ff2e93", "#22d3ee", "#ff6b00"])}
          </div>

          <div class="chapter-stream-col">
            ${storiesCardsHtml}
          </div>
        </section>`
        : "";

    const railHtml = [
      `<a class="chapter-jump active" href="#hero-top">Inicio</a>`,
      ...STORY_CHAPTERS.map((c) => `<a class="chapter-jump" href="#${c.id}">${esc(c.shortNav)}</a>`),
      ...(debates.length > 0 ? [`<a class="chapter-jump" href="#cap-debates">06 · Debates</a>`] : []),
      ...(stories.length > 0 ? [`<a class="chapter-jump" href="#cap-historias">07 · Historias</a>`] : []),
      `<a class="chapter-jump" href="#cap-lore">Lore</a>`
    ].join("");

    const root = document.getElementById("tab-content");
    root.innerHTML = `
      <div class="story-landing">
        <nav class="chapter-rail" aria-label="Capítulos">
          ${railHtml}
        </nav>

        <!-- HERO EDITORIAL MINIMALISTA -->
        <section class="landing-hero scrub-hero" id="hero-top">
          <div class="landing-hero-copy">
            <span class="eyebrow-minimal">Backyardingans Awards · Edición Histórica</span>
            <h2 class="display-headline">
              Tres años de amistad, cero filtro y 5.1 GB de evidencia.
            </h2>
            <p class="landing-lead">
              Una radiografía honesta de nuestras costumbres grupales: desplázate hacia abajo para descubrir cada capítulo a tu propio ritmo.
            </p>

            <div class="hero-metrics-clean">
              <div>
                <span class="hero-metric-num">146,680</span>
                <span class="hero-metric-lbl">Mensajes enviados</span>
              </div>
              <div>
                <span class="hero-metric-num">18,825</span>
                <span class="hero-metric-lbl">Stickers (78.6% de archivos)</span>
              </div>
              <div>
                <span class="hero-metric-num">5,163</span>
                <span class="hero-metric-lbl">Veces que dijimos “mae”</span>
              </div>
              <div>
                <span class="hero-metric-num">36</span>
                <span class="hero-metric-lbl">Nombres distintos del grupo</span>
              </div>
            </div>
          </div>

          ${renderArtBento("assets/art/art_hero.jpg", "Arte geométrico risográfico Backyardingans", ["#ff2e93", "#8b5cf6", "#a3e635"], true)}
        </section>

        <!-- CAPÍTULOS SCROLLYTELLING (1 sola tarjeta por fila en el flujo derecho) -->
        ${chaptersHtml}
        ${debatesChapterHtml}
        ${storiesChapterHtml}

        <!-- GALERÍA TOP 12 STICKERS (Máx 4 por fila, limpia) -->
        <section class="story-chapter" id="cap-museo">
          <div class="section-header scrub-item">
            <span class="eyebrow-minimal">Archivo Visual</span>
            <h2 class="chapter-headline">Los 12 stickers más repetidos del grupo</h2>
            <p class="section-sub">De 2,320 diseños únicos en el respaldo, estos dominaron el chat.</p>
          </div>
          <div class="stickers-grid">${stickersHtml}</div>
        </section>

        <!-- EPÍLOGO: LORE Y CRONOLOGÍA (Máx 2 columnas) -->
        <section class="story-chapter" id="cap-lore" style="border-bottom:none;">
          <div class="section-header scrub-item">
            <span class="eyebrow-minimal">Epílogo · Lore Canónico</span>
            <h2 class="chapter-headline">Chistes internos y momentos que definieron al grupo</h2>
          </div>

          <div class="spacious-two-grid">${jokesHtml}</div>

          <div class="spacious-two-grid">
            <div class="card scrub-item">
              <h3 class="section-title">Días récord de actividad</h3>
              <p class="section-sub">Las seis fechas en que más mensajes cruzamos en 24 horas.</p>
              <div>${peakDaysHtml}</div>
            </div>

            <div class="card scrub-item">
              <h3 class="section-title">Los ${groupNames.length} nombres del grupo</h3>
              <p class="section-sub">Del más reciente al nombre fundacional de enero de 2024.</p>
              <div class="names-timeline">${namesTimelineHtml}</div>
            </div>
          </div>

          <div class="hero-card scrub-item" style="text-align:center;justify-items:center;padding:2.75rem 1.5rem;">
            <span class="eyebrow-minimal">Siguiente Sección</span>
            <h3 class="hero-title">Más allá de las bromas, los recuerdos que importan</h3>
            <p class="hero-desc">
              Dos compromisos de matrimonio, una maestría celebrada en vivo, viajes y las mascotas del grupo.
            </p>
            <button class="tab-btn active" type="button" id="cta-go-moments" style="padding:0.65rem 1.4rem;margin-top:0.35rem;">
              Abrir álbum de Momentos →
            </button>
          </div>
        </section>
      </div>
    `;

    bindPptControls(root);
    root.querySelectorAll(".chapter-jump[href^='#']").forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href");
        const targetEl = targetId ? document.querySelector(targetId) : null;
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
    const goMomentsBtn = document.getElementById("cta-go-moments");
    if (goMomentsBtn) {
      goMomentsBtn.addEventListener("click", () => switchToTab("moments"));
    }
    observeLazyMedia(root);
    collectScrubTargets();
  }

  /* ==========================================================================
     PESTAÑA 2: MOMENTOS (Máximo 2 tarjetas por fila, calmadas, con video y galerías)
     ========================================================================== */
  function parseMomentGallery(m) {
    const raw = String(m.gallery || "").trim();
    if (!raw) {
      return [
        {
          label: m.title,
          src: m.photo,
          isVideo: /\.mp4$/i.test(m.photo) || m.media_type === "video"
        }
      ];
    }
    return raw
      .split("|")
      .map((part) => {
        const idx = part.indexOf("::");
        const label = idx >= 0 ? part.slice(0, idx).trim() : m.title;
        const src = idx >= 0 ? part.slice(idx + 2).trim() : part.trim();
        return {
          label,
          src,
          isVideo: /\.mp4$/i.test(src)
        };
      })
      .filter((it) => it.src);
  }

  function openMomentLightbox(momentId) {
    const moments = STATE.db.moments || [];
    const m = moments.find((x) => x.id === momentId);
    if (!m) return;
    const items = parseMomentGallery(m).filter((it) => !it.isVideo);
    if (items.length === 0) return;

    let idx = Math.max(0, Math.min(items.length - 1, Number(STATE.momentMediaIdx[momentId]) || 0));
    const normCat = (c) => String(c || "").replace(/[^\p{L}\p{N}\s&]/gu, "").trim();
    const badge = `${normCat(m.category)} · ${m.nice_date}`;

    const body = document.getElementById("member-modal-body");

    function paintModal() {
      const cur = items[idx];
      body.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr auto;align-items:center;gap:0.5rem;">
          <span class="eyebrow-minimal">${esc(badge)}</span>
          <button class="modal-close" type="button" id="close-photo-modal">Cerrar</button>
        </div>
        <div style="width:100%;max-height:70vh;background:#090b10;border-radius:16px;overflow:hidden;display:grid;place-items:center;">
          <img src="${esc(cur.src)}" alt="${esc(cur.label)}" style="max-width:100%;max-height:70vh;object-fit:contain;display:block;" />
        </div>
        <div style="display:grid;gap:0.55rem;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.75rem;flex-wrap:wrap;">
            <h3 style="margin:0;font-size:1.06rem;font-weight:700;">${esc(m.title)}</h3>
            ${items.length > 1 ? `<span style="font-size:0.82rem;color:var(--text-secondary);font-weight:600;">${esc(cur.label)}</span>` : ""}
          </div>
          ${m.short_quote ? `<p style="margin:0;font-size:0.86rem;color:var(--text-muted);font-style:italic;">${esc(m.short_quote)}</p>` : ""}
          ${
            items.length > 1
              ? `<div class="ppt-controls">
                  <button class="ppt-nav-btn" type="button" id="mom-lb-prev">Anterior</button>
                  <span class="ppt-counter">${idx + 1} / ${items.length}</span>
                  <button class="ppt-nav-btn" type="button" id="mom-lb-next">Siguiente</button>
                </div>`
              : ""
          }
        </div>
      `;

      document.getElementById("close-photo-modal").addEventListener("click", closeModal);

      if (items.length > 1) {
        document.getElementById("mom-lb-prev").addEventListener("click", () => {
          idx = (idx - 1 + items.length) % items.length;
          STATE.momentMediaIdx[momentId] = idx;
          updateMomentCardMediaDom(momentId);
          paintModal();
        });
        document.getElementById("mom-lb-next").addEventListener("click", () => {
          idx = (idx + 1) % items.length;
          STATE.momentMediaIdx[momentId] = idx;
          updateMomentCardMediaDom(momentId);
          paintModal();
        });
      }
    }

    paintModal();
    openModal(true);
  }

  function mountVideoInWrap(wrap, src, posterSrc) {
    pauseAllActiveMedia();
    wrap.innerHTML = `<video class="moment-video-el" src="${esc(src)}" poster="${esc(posterSrc)}" controls autoplay playsinline></video>`;
    const vid = wrap.querySelector("video");
    if (vid) {
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function updateMomentCardMediaDom(momentId, autoPlayVideo) {
    const card = document.querySelector(`[data-moment-card="${momentId}"]`);
    if (!card) return;
    const moments = STATE.db.moments || [];
    const m = moments.find((x) => x.id === momentId);
    if (!m) return;

    const items = parseMomentGallery(m);
    const curIdx = Math.max(0, Math.min(items.length - 1, Number(STATE.momentMediaIdx[momentId]) || 0));
    const curItem = items[curIdx];

    const wrap = card.querySelector(".moment-photo-wrap");
    if (wrap) {
      const oldVideo = wrap.querySelector("video");
      if (oldVideo) {
        try { oldVideo.pause(); } catch (_) {}
      }
      const isLandscapeVid = curItem.isVideo && LANDSCAPE_VIDEO_SRCS.has(curItem.src);
      const isPortraitImg =
        !curItem.isVideo && ((items.length > 1 && curIdx > 0) || PORTRAIT_MOMENT_SRCS.has(curItem.src));
      wrap.classList.toggle("is-video", curItem.isVideo);
      wrap.classList.toggle("is-landscape-video", isLandscapeVid);
      wrap.classList.toggle("is-portrait-slide", isPortraitImg);
      if (curItem.isVideo) {
        wrap.removeAttribute("data-moment-toggle");
        if (autoPlayVideo) {
          mountVideoInWrap(wrap, curItem.src, getVideoPosterSrc(curItem.src));
        } else {
          wrap.innerHTML = renderVideoFacadeHtml(curItem.src, curItem.label || m.title, true);
        }
      } else {
        wrap.setAttribute("data-moment-toggle", m.id);
        wrap.innerHTML = `<img src="${esc(curItem.src)}" alt="${esc(curItem.label || m.title)}" decoding="async" />`;
      }
    }

    const cap = card.querySelector(`[data-mom-caption="${momentId}"]`);
    if (cap) {
      cap.innerHTML = `<strong>${curIdx + 1} / ${items.length}</strong> · ${esc(curItem.label)}`;
    }

    card.querySelectorAll(`[data-mom-select="${momentId}"]`).forEach((chip) => {
      const cIdx = Number(chip.getAttribute("data-mom-idx")) || 0;
      chip.classList.toggle("active", cIdx === curIdx);
    });
  }

  function renderMomentsTab() {
    const moments = STATE.db.moments || [];
    const normCat = (c) => String(c || "").replace(/[^\p{L}\p{N}\s&]/gu, "").trim();
    const categories = ["Todos", ...Array.from(new Set(moments.map((m) => normCat(m.category))))];

    const filtered =
      STATE.momentCategory === "Todos"
        ? moments
        : moments.filter((m) => normCat(m.category) === STATE.momentCategory);

    const pillsHtml = categories
      .map(
        (cat) => `
        <button class="pill-btn ${STATE.momentCategory === cat ? "active" : ""}" type="button" data-mom-cat="${esc(cat)}">
          ${esc(cat)}${cat === "Todos" ? ` (${moments.length})` : ""}
        </button>`
      )
      .join("");

    function buildMomentCardHtml(m, cardOrderIdx) {
      const isExp = Boolean(STATE.expandedMoments[m.id]);
      const cleanCat = normCat(m.category);
      const items = parseMomentGallery(m);
      const curIdx = Math.max(0, Math.min(items.length - 1, Number(STATE.momentMediaIdx[m.id]) || 0));
      const curItem = items[curIdx];
      const hasMulti = items.length > 1;
      const isAboveFold = cardOrderIdx < 2;
      const expandLabel = hasMulti
        ? m.media_type === "video"
          ? `Leer historia y ver los ${items.length} videos`
          : `Leer historia y ver las ${items.length - 1} fotos`
        : "Leer historia y reacciones";

      const isLandscapeVid = curItem.isVideo && LANDSCAPE_VIDEO_SRCS.has(curItem.src);
      const isPortraitImg =
        !curItem.isVideo && ((hasMulti && curIdx > 0) || PORTRAIT_MOMENT_SRCS.has(curItem.src));

      return `
        <article class="moment-card scrub-item ${isExp ? "expanded" : ""}" data-moment-card="${esc(m.id)}">
          ${
            curItem.isVideo
              ? `<div class="moment-photo-wrap is-video ${isLandscapeVid ? "is-landscape-video" : ""}">
                  ${renderVideoFacadeHtml(curItem.src, curItem.label || m.title, isAboveFold)}
                </div>`
              : `<div class="moment-photo-wrap ${isPortraitImg ? "is-portrait-slide" : ""}" data-moment-toggle="${esc(m.id)}">
                  ${renderLazyImg(curItem.src, curItem.label || m.title, isAboveFold)}
                </div>`
          }

          ${
            hasMulti
              ? `<div class="moment-media-bar">
                  <button class="moment-nav-btn" type="button" data-mom-nav="${esc(m.id)}" data-mom-dir="-1" aria-label="Anterior">‹</button>
                  <span class="moment-media-caption" data-mom-caption="${esc(m.id)}">
                    <strong>${curIdx + 1} / ${items.length}</strong> · ${esc(curItem.label)}
                  </span>
                  <button class="moment-nav-btn" type="button" data-mom-nav="${esc(m.id)}" data-mom-dir="1" aria-label="Siguiente">›</button>
                </div>`
              : ""
          }

          <div class="moment-body">
            <div class="moment-meta-line">
              <span>${esc(cleanCat)} · ${esc(m.protagonists)}</span>
              <span>${esc(m.nice_date)}</span>
            </div>

            <h3 class="moment-title">${esc(m.title)}</h3>
            <blockquote class="moment-quote">${esc(m.short_quote)}</blockquote>

            <button class="moment-expand-btn" type="button" data-moment-toggle="${esc(m.id)}" data-expand-label="${esc(expandLabel)}" aria-expanded="${isExp}">
              <span>${isExp ? "Ocultar historia" : esc(expandLabel)}</span>
              <span>${isExp ? "−" : "+"}</span>
            </button>

            <div class="moment-drawer">
              <div class="moment-drawer-inner">
                <div class="moment-drawer-content">
                  <p style="margin:0;color:var(--text);line-height:1.6;">${esc(m.full_story)}</p>
                  ${
                    hasMulti
                      ? `<div class="moment-gallery-selector">
                          <span class="moment-selector-label">${
                            m.media_type === "video" ? "Videos enviados al chat:" : "Galería individual del momento:"
                          }</span>
                          <div class="moment-gallery-pills">
                            ${items
                              .map(
                                (it, idx) => `
                                <button class="pill-btn moment-chip ${idx === curIdx ? "active" : ""}" type="button" data-mom-select="${esc(m.id)}" data-mom-idx="${idx}">
                                  ${esc(it.label)}
                                </button>`
                              )
                              .join("")}
                          </div>
                        </div>`
                      : ""
                  }
                  <div class="clean-quote-row">
                    <div class="clean-quote-text">${esc(m.chat_reactions)}</div>
                    <div class="clean-quote-meta">Mensajes reales en el chat</div>
                  </div>
                  ${
                    m.media_type !== "video"
                      ? `<button
                          class="pill-btn"
                          style="width:fit-content;"
                          type="button"
                          data-moment-lightbox="${esc(m.id)}"
                        >
                          ${hasMulti ? "Abrir galería en pantalla completa" : "Ver foto completa"}
                        </button>`
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    }

    let sectionsHtml = "";
    if (STATE.momentCategory === "Todos") {
      const iconicos = filtered.filter((m) => normCat(m.category) === "Icónicos");
      const postales = filtered.filter((m) => normCat(m.category) !== "Icónicos");
      sectionsHtml = `
        <div class="section-header scrub-item">
          <span class="eyebrow-minimal">Dinámicas Colectivas</span>
          <h3 class="section-title">Sagas Icónicas del Grupo</h3>
          <p class="section-sub">Videos y cadenas fotográficas donde todo el chat entró en el mismo papel al mismo tiempo.</p>
        </div>
        <section class="spacious-two-grid">
          ${iconicos.map((m, i) => buildMomentCardHtml(m, i)).join("")}
        </section>

        <div class="section-header scrub-item">
          <span class="eyebrow-minimal">Recuerdos & Postales</span>
          <h3 class="section-title">Hitos, Viajes, Compromisos y Mascotas</h3>
          <p class="section-sub">Los instantes cotidianos y grandes noticias que compartimos durante el año.</p>
        </div>
        <section class="spacious-two-grid">
          ${postales.map((m, i) => buildMomentCardHtml(m, i + iconicos.length)).join("")}
        </section>
      `;
    } else {
      sectionsHtml = `
        <section class="spacious-two-grid">
          ${filtered.map((m, i) => buildMomentCardHtml(m, i)).join("")}
        </section>
      `;
    }

    const root = document.getElementById("tab-content");
    root.innerHTML = `
      <div id="moments-view-root" style="display:contents;">
        <section class="hero-card scrub-item">
          <span class="eyebrow-minimal">Álbum del Grupo · Momentos</span>
          <h2 class="hero-title">Las historias que construyeron nuestra amistad</h2>
          <p class="hero-desc">
            Desde batallas de aura en cámara lenta, solidaridad saca-mocos y fiestas obligatorias de pelucas hasta compromisos, graduaciones, viajes y mascotas.
          </p>
          <div class="subfilter-bar">${pillsHtml}</div>
        </section>

        ${sectionsHtml}

        <section class="hero-card scrub-item" style="text-align:center;justify-items:center;padding:2.75rem 1.5rem;">
          <span class="eyebrow-minimal">Siguiente Sección</span>
          <h3 class="hero-title">Los números detrás de toda esta historia</h3>
          <p class="hero-desc">
            146,680 mensajes, récords del grupo, rankings por métrica, mapa de calor 24×7 y el rol de cada integrante.
          </p>
          <button class="tab-btn active" type="button" id="cta-go-overall" style="padding:0.65rem 1.4rem;margin-top:0.35rem;">
            Explorar resumen General →
          </button>
        </section>
      </div>
    `;

    const viewRoot = document.getElementById("moments-view-root");
    const goOverallBtn = document.getElementById("cta-go-overall");
    if (goOverallBtn) {
      goOverallBtn.addEventListener("click", () => switchToTab("overall"));
    }

    viewRoot.querySelectorAll("[data-mom-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.momentCategory = btn.getAttribute("data-mom-cat");
        renderMomentsTab();
      });
    });

    viewRoot.addEventListener("click", (e) => {
      const vidFacade = e.target.closest("[data-play-video]");
      if (vidFacade) {
        e.stopPropagation();
        const wrap = vidFacade.closest(".moment-photo-wrap");
        if (wrap) {
          mountVideoInWrap(
            wrap,
            vidFacade.getAttribute("data-play-video"),
            vidFacade.getAttribute("data-video-poster")
          );
        }
        return;
      }

      const navBtn = e.target.closest("[data-mom-nav]");
      if (navBtn) {
        e.stopPropagation();
        const id = navBtn.getAttribute("data-mom-nav");
        const dir = Number(navBtn.getAttribute("data-mom-dir")) || 1;
        const m = moments.find((x) => x.id === id);
        if (!m) return;
        const items = parseMomentGallery(m);
        const cur = Number(STATE.momentMediaIdx[id]) || 0;
        STATE.momentMediaIdx[id] = (cur + dir + items.length) % items.length;
        updateMomentCardMediaDom(id, false);
        return;
      }

      const selBtn = e.target.closest("[data-mom-select]");
      if (selBtn) {
        e.stopPropagation();
        const id = selBtn.getAttribute("data-mom-select");
        const idx = Number(selBtn.getAttribute("data-mom-idx")) || 0;
        STATE.momentMediaIdx[id] = idx;
        updateMomentCardMediaDom(id, true);
        return;
      }

      const lbBtn = e.target.closest("[data-moment-lightbox]");
      if (lbBtn) {
        e.stopPropagation();
        openMomentLightbox(lbBtn.getAttribute("data-moment-lightbox"));
        return;
      }

      const toggleEl = e.target.closest("[data-moment-toggle]");
      if (toggleEl) {
        const id = toggleEl.getAttribute("data-moment-toggle");
        STATE.expandedMoments[id] = !STATE.expandedMoments[id];
        const card = viewRoot.querySelector(`[data-moment-card="${id}"]`);
        if (card) {
          const nowExp = Boolean(STATE.expandedMoments[id]);
          card.classList.toggle("expanded", nowExp);
          const btn = card.querySelector(".moment-expand-btn");
          if (btn) {
            const closedLabel = btn.getAttribute("data-expand-label") || "Leer historia y reacciones";
            btn.setAttribute("aria-expanded", String(nowExp));
            btn.innerHTML = `<span>${nowExp ? "Ocultar historia" : esc(closedLabel)}</span><span>${nowExp ? "−" : "+"}</span>`;
          }
          setTimeout(requestScrubTick, 380);
        }
      }
    });

    observeLazyMedia(viewRoot);
    collectScrubTargets();
  }

  /* ---------- Controles PowerPoint ---------- */
  function updatePptDom(container) {
    const curSlide = PPT_SLIDES[STATE.pptSlideIdx - 1] || PPT_SLIDES[0];
    const img = container.querySelector("[data-ppt-img]");
    const cap = container.querySelector("[data-ppt-caption]");
    const cnt = container.querySelector("[data-ppt-counter]");
    if (img) {
      img.removeAttribute("data-lazy-src");
      img.src = curSlide.src;
      img.alt = "Diapositiva " + curSlide.num;
    }
    if (cap) cap.textContent = curSlide.caption;
    if (cnt) cnt.textContent = `${curSlide.num} / ${PPT_SLIDES.length}`;
  }

  function bindPptControls(scope) {
    scope.querySelectorAll("[data-ppt-dir]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const dir = Number(btn.getAttribute("data-ppt-dir")) || 1;
        STATE.pptSlideIdx = ((STATE.pptSlideIdx - 1 + dir + PPT_SLIDES.length) % PPT_SLIDES.length) + 1;
        document.querySelectorAll("[data-ppt-widget]").forEach(updatePptDom);
      });
    });

    scope.querySelectorAll("[data-ppt-zoom]").forEach((wrap) => {
      wrap.addEventListener("click", () => openPptLightbox());
    });
  }

  function openPptLightbox() {
    const body = document.getElementById("member-modal-body");
    const curSlide = PPT_SLIDES[STATE.pptSlideIdx - 1] || PPT_SLIDES[0];

    body.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr auto;align-items:center;gap:0.5rem;">
        <span class="eyebrow-minimal">PPT Steph.pptx · 23 de mayo de 2026</span>
        <button class="modal-close" type="button" id="close-ppt-modal">Cerrar</button>
      </div>
      <div data-ppt-widget="true" style="display:grid;gap:0.75rem;">
        <div style="width:100%;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden;">
          <img src="${esc(curSlide.src)}" alt="Diapositiva ${curSlide.num}" data-ppt-img style="width:100%;height:100%;object-fit:contain;display:block;" />
        </div>
        <div style="font-size:0.88rem;font-weight:600;text-align:center;" data-ppt-caption>${esc(curSlide.caption)}</div>
        <div class="ppt-controls">
          <button class="ppt-nav-btn" type="button" data-ppt-dir="-1">Anterior</button>
          <span class="ppt-counter" data-ppt-counter>${curSlide.num} / ${PPT_SLIDES.length}</span>
          <button class="ppt-nav-btn" type="button" data-ppt-dir="1">Siguiente</button>
        </div>
      </div>
    `;

    openModal(true);
    bindPptControls(body);
    document.getElementById("close-ppt-modal").addEventListener("click", closeModal);
  }

  /* ==========================================================================
     ANALÍTICAS Y PROPIEDAD (General, 2024, 2025, 2026 — Máx 2 tarjetas por fila, simples)
     ========================================================================== */
  function buildOwnershipHighlights(participants, summary) {
    const active = participants.filter((p) => Number(p.messages) > 0);
    if (active.length === 0) return "";

    const byDesc = (key, minMsgs = 0) =>
      active
        .filter((p) => Number(p.messages) >= minMsgs)
        .slice()
        .sort((a, b) => Number(b[key]) - Number(a[key]))[0];

    const byAsc = (key, minMsgs = 1) =>
      active
        .filter((p) => Number(p.messages) >= minMsgs)
        .slice()
        .sort((a, b) => Number(a[key]) - Number(b[key]))[0];

    const mostMsgs = byDesc("messages");
    const leastCore = byAsc("messages", 200) || byAsc("messages", 1);
    const mostWordsPerMsg = byDesc("avg_words", 100) || byDesc("avg_words", 1);
    const mostStickers = byDesc("stickers");
    const mostPhotos = byDesc("photos");
    const mostMb = byDesc("media_mb");
    const mostAudio = byDesc("audio_seconds");
    const mostStreak = byDesc("longest_streak_days");
    const mostComedian = byDesc("laughs_received");
    const mostMentions = byDesc("mentions_received");

    const cards = [
      {
        icon: "comedian",
        cat: "Mayor volumen de mensajes",
        person: mostMsgs.name,
        stat: `${fmtInt(mostMsgs.messages)} mensajes (${mostMsgs.share_pct}%)`,
        note: `De un total de ${fmtInt(summary.total_messages)} mensajes en el periodo.`
      },
      {
        icon: "paid_spectator",
        cat: "Participación más silenciosa",
        person: leastCore.name,
        stat: `${fmtInt(leastCore.messages)} mensajes (${leastCore.share_pct}%)`,
        note: `Activo durante ${fmtInt(leastCore.active_days)} días distintos.`
      },
      {
        icon: "history_editor",
        cat: "Mensajes más extensos",
        person: mostWordsPerMsg.name,
        stat: `${fmtDec(mostWordsPerMsg.avg_words, 2)} palabras por mensaje`,
        note: `${fmtInt(mostWordsPerMsg.words)} palabras acumuladas.`
      },
      {
        icon: "sticker_king",
        cat: "Más stickers enviados",
        person: mostStickers.name,
        stat: `${fmtInt(mostStickers.stickers)} stickers (${fmtInt(mostStickers.unique_stickers)} únicos)`,
        note: `El grupo compartió ${fmtInt(summary.stickers)} stickers.`
      },
      {
        icon: "storage_hog",
        cat: "Mayor peso multimedia",
        person: mostMb.name,
        stat: `${fmtDec(mostMb.media_mb, 1)} MB (${fmtInt(mostMb.media_files)} archivos)`,
        note: `Más fotos enviadas: ${mostPhotos.name} (${fmtInt(mostPhotos.photos)} fotos).`
      },
      {
        icon: "podcast_host",
        cat: "Más tiempo en notas de voz",
        person: mostAudio.name,
        stat: `${fmtDec(Number(mostAudio.audio_seconds) / 60, 1)} min (${fmtInt(mostAudio.audios)} audios)`,
        note: `Total grupal: ${fmtDec(summary.audio_minutes, 1)} minutos grabados.`
      },
      {
        icon: "necromancer",
        cat: "Racha diaria más larga",
        person: mostStreak.name,
        stat: `${fmtInt(mostStreak.longest_streak_days)} días consecutivos`,
        note: `Racha del grupo sin días en silencio: ${fmtInt(summary.longest_streak_days)} días.`
      },
      {
        icon: "fake_laugh",
        cat: "Más risas provocadas & menciones",
        person: mostComedian.name,
        stat: `${fmtInt(mostComedian.laughs_received)} risas generadas`,
        note: `Persona más etiquetada (@): ${mostMentions.name} (${fmtInt(mostMentions.mentions_received)} veces).`
      }
    ];

    return cards
      .map(
        (c) => `
        <article class="clean-award-card scrub-item">
          <div class="clean-award-head">
            ${renderGeoIcon(c.icon)}
            <div>
              <h3 class="clean-award-title">${esc(c.cat)}</h3>
            </div>
          </div>
          <div class="clean-winner-block" style="padding:0.85rem 0;">
            <div class="clean-winner-name" style="font-size:1.4rem;">${esc(c.person)}</div>
            <div class="clean-winner-stat">${esc(c.stat)}</div>
          </div>
          <div class="clean-runner-note">${esc(c.note)}</div>
        </article>`
      )
      .join("");
  }

  const LEADERBOARD_METRICS = [
    { key: "messages", label: "Mensajes", unit: "msgs", dec: 0 },
    { key: "words", label: "Palabras", unit: "palabras", dec: 0 },
    { key: "stickers", label: "Stickers", unit: "stickers", dec: 0 },
    { key: "media_mb", label: "Memoria (MB)", unit: "MB", dec: 1 },
    { key: "photos", label: "Fotos", unit: "fotos", dec: 0 },
    { key: "audio_seconds", label: "Audio (seg)", unit: "s", dec: 0 },
    { key: "laughs_received", label: "Risas", unit: "risas", dec: 0 },
    { key: "longest_streak_days", label: "Racha", unit: "días", dec: 0 }
  ];

  function buildLeaderboardRowsHtml(participants) {
    const curMeta = LEADERBOARD_METRICS.find((m) => m.key === STATE.leaderboardMetric) || LEADERBOARD_METRICS[0];
    const sorted = participants
      .filter((p) => Number(p.messages) > 0 || Number(p.active_days) > 0)
      .slice()
      .sort((a, b) => Number(b[curMeta.key]) - Number(a[curMeta.key]));

    const maxVal = Math.max(1, ...sorted.map((p) => Number(p[curMeta.key]) || 0));

    return sorted
      .map((p, idx) => {
        const val = Number(p[curMeta.key]) || 0;
        const pctWidth = Math.max(2, Math.round((val / maxVal) * 100));
        const formatted = curMeta.dec > 0 ? fmtDec(val, curMeta.dec) : fmtInt(val);
        return `
          <div class="lb-row" data-open-member="${esc(p.name)}" style="cursor:pointer;">
            <div class="lb-rank">#${idx + 1}</div>
            <div class="lb-main">
              <div class="lb-name-line">
                <span>${esc(p.name)}</span>
                <span class="lb-meta">${esc(p.share_pct)}% · ${fmtInt(p.active_days)}d</span>
              </div>
              <div class="lb-bar-track"><div class="lb-bar-fill" style="width:${pctWidth}%"></div></div>
            </div>
            <div class="lb-num">${formatted} <span style="font-weight:400;font-size:0.72rem;color:var(--text-muted);">${curMeta.unit}</span></div>
          </div>`;
      })
      .join("");
  }

  function buildLeaderboardCard(participants) {
    const curMeta = LEADERBOARD_METRICS.find((m) => m.key === STATE.leaderboardMetric) || LEADERBOARD_METRICS[0];

    const pills = LEADERBOARD_METRICS.map(
      (m) => `
        <button class="pill-btn ${m.key === curMeta.key ? "active" : ""}" type="button" data-lb-metric="${m.key}">
          ${esc(m.label)}
        </button>`
    ).join("");

    return `
      <section class="card scrub-item" data-leaderboard-card="true">
        <h3 class="section-title">Participación de mayor a menor</h3>
        <p class="section-sub">Selecciona cualquier métrica o toca un nombre para abrir su ficha individual.</p>
        <div class="metric-filter-grid">${pills}</div>
        <div class="leaderboard-list" data-leaderboard-list="true">${buildLeaderboardRowsHtml(participants)}</div>
      </section>
    `;
  }

  function buildMonthlyChartHtml(months, title, subtitle) {
    const activeMonths = months.filter((m) => Number(m.messages) > 0);
    if (activeMonths.length === 0) return "";
    const maxMsgs = Math.max(1, ...activeMonths.map((m) => Number(m.messages) || 0));

    const rows = activeMonths
      .map((m) => {
        const cnt = Number(m.messages) || 0;
        const w = Math.max(3, Math.round((cnt / maxMsgs) * 100));
        const shortLabel = m.month_name.replace("2026", "'26").replace("2024", "'24").replace("2025", "'25");
        return `
          <div class="month-row">
            <div class="month-label">${esc(shortLabel)}</div>
            <div class="month-bar-wrap">
              <div class="month-bar" style="width:${w}%"></div>
              <span class="month-owner-tag">${esc(m.top_sender)} (${fmtInt(m.top_sender_msgs)} · ${esc(m.top_sender_pct)}%)</span>
            </div>
            <div class="month-val">${fmtInt(cnt)}</div>
          </div>`;
      })
      .join("");

    return `
      <section class="card scrub-item">
        <h3 class="section-title">${esc(title)}</h3>
        <p class="section-sub">${esc(subtitle)}</p>
        <div class="months-chart">${rows}</div>
      </section>
    `;
  }

  function buildHeatmapCard(periodKey) {
    const cells = (STATE.db.heatmap_24x7 || []).filter((r) => r.period === periodKey);
    if (cells.length === 0) return "";
    const maxCell = Math.max(1, ...cells.map((c) => Number(c.messages) || 0));

    let gridHtml = `<div></div>`;
    for (let h = 0; h < 24; h++) gridHtml += `<div class="hm-hour">${h}h</div>`;

    const dows = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
    const baseRgb = "243, 244, 246";

    for (let d = 0; d < 7; d++) {
      gridHtml += `<div class="hm-label">${dows[d]}</div>`;
      for (let h = 0; h < 24; h++) {
        const cell = cells.find((c) => Number(c.dow) === d && Number(c.hour) === h);
        const cnt = cell ? Number(cell.messages) : 0;
        const alpha = cnt === 0 ? 0.04 : 0.12 + 0.85 * (cnt / maxCell);
        const bg = cnt === 0 ? "var(--bg-subtle)" : `rgba(${baseRgb}, ${alpha.toFixed(2)})`;
        const tip =
          cell && cnt > 0
            ? `${dows[d]} ${h}:00 — ${fmtInt(cnt)} mensajes · Líder: ${cell.top_sender} (${fmtInt(cell.top_sender_msgs)})`
            : `${dows[d]} ${h}:00 — 0 mensajes`;
        gridHtml += `<div class="hm-cell" style="background:${bg}" title="${esc(tip)}" data-hm-tip="${esc(tip)}"></div>`;
      }
    }

    return `
      <section class="card scrub-item">
        <h3 class="section-title">Actividad por día y hora (24×7)</h3>
        <p class="section-sub" id="hm-live-tip">Toca o pasa el cursor por cualquier bloque para ver quién lideró esa franja horaria.</p>
        <div class="heatmap-scroll">
          <div class="heatmap-grid">${gridHtml}</div>
        </div>
      </section>
    `;
  }

  function buildDuosDomainsEmojisHtml(periodKey) {
    const rows = (STATE.db.duos_domains_emojis || []).filter((r) => r.period === periodKey);
    if (rows.length === 0) return "";
    const duos = rows.filter((r) => r.kind === "duo").slice(0, 6);
    const domains = rows.filter((r) => r.kind === "domain").slice(0, 6);

    const duosHtml = duos
      .map(
        (d) => `
        <div style="display:flex;justify-content:space-between;padding:0.6rem 0;border-bottom:1px solid var(--border);font-size:0.86rem;">
          <span><strong>#${esc(d.rank)}</strong> · ${esc(d.key_a)} y ${esc(d.key_b)}</span>
          <span style="color:var(--text-secondary);font-weight:600;">${fmtInt(d.count)} réplicas</span>
        </div>`
      )
      .join("");

    const domHtml = domains
      .map(
        (d) => `
        <div style="display:flex;justify-content:space-between;padding:0.6rem 0;border-bottom:1px solid var(--border);font-size:0.86rem;">
          <div>
            <strong>${esc(d.key_a)}</strong>
            <div style="font-size:0.74rem;color:var(--text-muted);">Más compartido por ${esc(d.top_owner)} (${fmtInt(d.top_owner_count)})</div>
          </div>
          <span style="font-weight:700;">${fmtInt(d.count)}</span>
        </div>`
      )
      .join("");

    return `
      <div class="spacious-two-grid">
        <section class="card scrub-item">
          <h3 class="section-title">Duplas más frecuentes</h3>
          <p class="section-sub">Intercambios directos en menos de 10 minutos.</p>
          <div>${duosHtml}</div>
        </section>

        <section class="card scrub-item">
          <h3 class="section-title">Plataformas más compartidas</h3>
          <p class="section-sub">Enlaces externos enviados y su principal responsable.</p>
          <div>${domHtml}</div>
        </section>
      </div>
    `;
  }

  /* ==========================================================================
     PESTAÑA 3: GENERAL (Resumen unificado + Analíticas 2026 y Trimestres T1–T4)
     ========================================================================== */
  function renderOverallTab() {
    const activePeriodKey = STATE.overallPeriod || "overall";
    const summary = (STATE.db.periods_summary || []).find((p) => p.period === activePeriodKey);
    const participants = (STATE.db.participants_stats || []).filter((p) => p.period === activePeriodKey);
    const months = STATE.db.monthly_stats || [];
    const ownershipRoster = STATE.db.member_ownership || [];
    if (!summary) return;

    const isFull = activePeriodKey === "overall";

    const subPeriods = [
      { id: "overall", label: "Todo el Historial (2026)" },
      { id: "2026-Q1", label: "T1 · Ene–Mar" },
      { id: "2026-Q2", label: "T2 · Abr–Jun" },
      { id: "2026-Q3", label: "T3 · Jul–Sep" },
      { id: "2026-Q4", label: "T4 · Oct–Dic" }
    ];

    const subFilterHtml = `
      <div class="subfilter-bar">
        ${subPeriods
          .map(
            (sp) => `
            <button class="pill-btn ${activePeriodKey === sp.id ? "active" : ""}" type="button" data-overall-period="${sp.id}">
              ${esc(sp.label)}
            </button>`
          )
          .join("")}
      </div>`;

    const rosterCardsHtml = ownershipRoster
      .map(
        (m) => `
        <article class="card scrub-item" data-open-member="${esc(m.name)}" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">
            <strong style="font-size:1.1rem;">#${esc(m.rank)} · ${esc(m.name)}</strong>
            <span style="font-size:0.78rem;color:var(--text-muted);">${esc(m.share_pct)}% del grupo</span>
          </div>
          <div style="padding:0.75rem 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);">
            <div style="font-weight:700;font-size:0.92rem;">${esc(m.crown_title)}</div>
            <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.15rem;">${esc(m.crown_stat)}</div>
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${esc(m.second_badge)}: ${esc(m.second_stat)}</div>
        </article>`
      )
      .join("");

    const heroTitle = isFull
      ? `${fmtInt(summary.total_messages)} mensajes y ${fmtDec(Number(summary.media_mb) / 1024, 2)} GB de historia`
      : `${fmtInt(summary.total_messages)} mensajes — mayor participación de ${esc(summary.top_talker)}`;

    const heroDesc = isFull
      ? `Grupo fundado por <strong>Dayna</strong> el 8 de enero de 2024, con respaldo completo de actividad durante 2026. <strong>${esc(summary.top_talker)}</strong> encabezó el historial con <strong>${fmtInt(summary.top_talker_msgs)} mensajes (${esc(summary.top_talker_pct)}%)</strong>, seguido por <strong>${esc(summary.runner_up)}</strong> (${fmtInt(summary.runner_up_msgs)}).`
      : `<strong>${esc(summary.top_talker)}</strong> encabezó <strong>${esc(summary.label)}</strong> con <strong>${fmtInt(summary.top_talker_msgs)} mensajes (${esc(summary.top_talker_pct)}%)</strong>, seguido por <strong>${esc(summary.runner_up)}</strong> (${fmtInt(summary.runner_up_msgs)}).`;

    const root = document.getElementById("tab-content");
    root.innerHTML = `
      <section class="hero-card scrub-item">
        <span class="eyebrow-minimal">${isFull ? "Resumen General · Analíticas del Grupo" : "Analíticas · " + esc(summary.label)}</span>
        <h2 class="hero-title">${heroTitle}</h2>
        <p class="hero-desc">${heroDesc}</p>
        ${subFilterHtml}
      </section>

      <section class="kpi-grid scrub-item">
        <div class="kpi-card">
          <span class="kpi-label">Mensajes</span>
          <span class="kpi-value">${fmtInt(summary.total_messages)}</span>
          <span class="kpi-owner">#1: <strong>${esc(summary.top_talker)}</strong> (${fmtInt(summary.top_talker_msgs)})</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Mes más activo</span>
          <span class="kpi-value">${esc(formatMonthCode(summary.busiest_month))}</span>
          <span class="kpi-owner">${fmtInt(summary.busiest_month_msgs)} mensajes</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Día récord</span>
          <span class="kpi-value">${esc(formatIsoDate(summary.busiest_day))}</span>
          <span class="kpi-owner">${fmtInt(summary.busiest_day_msgs)} msgs · ${fmtInt(summary.longest_streak_days)}d racha</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Palabras y archivos</span>
          <span class="kpi-value">${fmtInt(summary.media_files)}</span>
          <span class="kpi-owner">${fmtInt(summary.stickers)} stickers · ${fmtDec(summary.audio_minutes, 1)} min audio</span>
        </div>
      </section>

      <div class="section-header scrub-item">
        <h2 class="section-title">${isFull ? "Récords principales del grupo" : "Líderes en " + esc(summary.label)}</h2>
        <p class="section-sub">A quién le pertenece cada hito en este periodo.</p>
      </div>
      <section class="spacious-two-grid">${buildOwnershipHighlights(participants, summary)}</section>

      ${buildLeaderboardCard(participants)}

      ${
        isFull
          ? `
        ${buildMonthlyChartHtml(months, "Evolución mensual y líder de cada mes", "Dayna lideró de enero a marzo; Ivan encabezó el chat de abril a diciembre.")}
        ${buildHeatmapCard("overall")}
        ${buildDuosDomainsEmojisHtml("overall")}

        <div class="section-header scrub-item">
          <h2 class="section-title">Participación y rol de cada integrante</h2>
          <p class="section-sub">Toca cualquier tarjeta para consultar todas sus métricas individuales.</p>
        </div>
        <section class="spacious-two-grid">${rosterCardsHtml}</section>`
          : ""
      }

      <section class="hero-card scrub-item" style="text-align:center;justify-items:center;padding:2.75rem 1.5rem;">
        <span class="eyebrow-minimal">Siguiente Sección</span>
        <h3 class="hero-title">Consulta el expediente de cada integrante</h3>
        <p class="hero-desc">
          Explora las fichas personales con mensajes, palabras, stickers, notas de voz, memoria multimedia y rachas de cada miembro.
        </p>
        <button class="tab-btn active" type="button" id="cta-go-members" style="padding:0.65rem 1.4rem;margin-top:0.35rem;">
          Ir a Estadísticas Individuales →
        </button>
      </section>
    `;

    const goMembersBtn = document.getElementById("cta-go-members");
    if (goMembersBtn) {
      goMembersBtn.addEventListener("click", () => switchToTab("members"));
    }

    root.querySelectorAll("[data-overall-period]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.overallPeriod = btn.getAttribute("data-overall-period");
        renderOverallTab();
      });
    });

    bindInteractiveWidgets(root, participants);
    collectScrubTargets();
  }

  function bindInteractiveWidgets(root, participants) {
    root.querySelectorAll("[data-lb-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMetric = btn.getAttribute("data-lb-metric");
        if (!nextMetric || nextMetric === STATE.leaderboardMetric) return;
        STATE.leaderboardMetric = nextMetric;

        const lbCard = btn.closest("[data-leaderboard-card]");
        if (lbCard && participants) {
          lbCard.querySelectorAll("[data-lb-metric]").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-lb-metric") === nextMetric);
          });
          const listEl = lbCard.querySelector("[data-leaderboard-list]");
          if (listEl) {
            listEl.innerHTML = buildLeaderboardRowsHtml(participants);
            listEl.querySelectorAll("[data-open-member]").forEach((el) => {
              el.addEventListener("click", () => openMemberModal(el.getAttribute("data-open-member")));
            });
          }
        }
      });
    });

    root.querySelectorAll("[data-open-member]").forEach((el) => {
      el.addEventListener("click", () => openMemberModal(el.getAttribute("data-open-member")));
    });

    const tipEl = root.querySelector("#hm-live-tip");
    if (tipEl) {
      root.querySelectorAll("[data-hm-tip]").forEach((cell) => {
        const show = () => {
          tipEl.textContent = cell.getAttribute("data-hm-tip");
        };
        cell.addEventListener("mouseenter", show);
        cell.addEventListener("click", show);
      });
    }
  }

  /* ==========================================================================
     PESTAÑA 4: ESTADÍSTICAS INDIVIDUALES (Grilla minimalista solo con el nombre)
     ========================================================================== */
  function renderMembersTab() {
    const members = STATE.db.member_ownership || [];
    const tilesHtml = members
      .map(
        (m) => `
        <button class="member-name-tile scrub-item" type="button" data-member="${esc(m.name)}">
          ${esc(m.name)}
        </button>`
      )
      .join("");

    const root = document.getElementById("tab-content");
    root.innerHTML = `
      <section class="hero-card scrub-item">
        <span class="eyebrow-minimal">Expedientes del Grupo</span>
        <h2 class="hero-title">Estadísticas Individuales</h2>
        <p class="hero-desc">
          Selecciona a cualquier integrante para abrir su ficha completa de mensajes, palabras, stickers, notas de voz, memoria y rachas.
        </p>
      </section>

      <section class="members-name-grid" aria-label="Integrantes del grupo">
        ${tilesHtml}
      </section>
    `;

    root.querySelectorAll(".member-name-tile[data-member]").forEach((btn) => {
      btn.addEventListener("click", () => openMemberModal(btn.getAttribute("data-member")));
    });

    collectScrubTargets();
  }

  /* ---------- Navegación Global, Transición de Tabs y Menú Auto-Ocultable ---------- */
  let tabSwitchTimer = null;
  let resetNavScrollAnchor = null;

  function scrollToTopInstant() {
    document.body.classList.remove("nav-hidden");
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (typeof resetNavScrollAnchor === "function") {
      resetNavScrollAnchor(0);
    }
  }

  function pauseAllActiveMedia() {
    document.querySelectorAll("video, audio").forEach((media) => {
      try {
        media.pause();
      } catch (_) {}
    });
  }

  function switchToTab(tabId) {
    document.querySelectorAll(".tab-btn[data-tab]").forEach((b) => {
      const active = b.getAttribute("data-tab") === tabId;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });

    if (tabId === STATE.activeTab && (window.scrollY || 0) <= 2) {
      return;
    }

    pauseAllActiveMedia();
    const dataPromise = ensureTabDataLoaded(tabId);

    const stage = document.getElementById("tab-content");
    if (!stage) {
      dataPromise.then(() => {
        STATE.activeTab = tabId;
        if (tabId === "moments") STATE.momentCategory = "Todos";
        scrollToTopInstant();
        renderActiveTab();
        scrollToTopInstant();
      });
      return;
    }

    if (tabSwitchTimer) {
      clearTimeout(tabSwitchTimer);
      tabSwitchTimer = null;
    }

    stage.classList.remove("tab-entering");
    stage.classList.add("tab-leaving");

    tabSwitchTimer = setTimeout(async () => {
      await dataPromise;
      STATE.activeTab = tabId;
      if (tabId === "moments") {
        STATE.momentCategory = "Todos";
      }

      scrollToTopInstant();
      renderActiveTab();
      scrollToTopInstant();

      stage.classList.remove("tab-leaving");
      stage.classList.add("tab-entering");
      void stage.offsetWidth;

      requestAnimationFrame(() => {
        scrollToTopInstant();
        stage.classList.remove("tab-entering");
      });

      tabSwitchTimer = null;
    }, 145);
  }

  function renderActiveTab() {
    if (STATE.activeTab === "awards") renderAwardsTab();
    else if (STATE.activeTab === "moments") renderMomentsTab();
    else if (STATE.activeTab === "members") renderMembersTab();
    else renderOverallTab();
  }

  function setupNavigation() {
    document.documentElement.setAttribute("data-theme", "dark");
    try {
      localStorage.removeItem("bg_wrapped_theme");
    } catch (_) {}

    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchToTab(btn.getAttribute("data-tab")));
    });

    // Delegación global para audio bajo demanda y animación bajo demanda de stickers
    document.addEventListener("click", (e) => {
      const audioBtn = e.target.closest("[data-play-audio]");
      if (audioBtn) {
        const src = audioBtn.getAttribute("data-play-audio");
        const slot = audioBtn.closest(".lazy-audio-slot");
        if (src && slot) {
          pauseAllActiveMedia();
          const isOpus = src.toLowerCase().endsWith(".opus");
          const sourceTag = isOpus
            ? `<source src="${esc(src)}" type="audio/ogg; codecs=opus" /><source src="${esc(src)}" />`
            : `<source src="${esc(src)}" type="audio/mpeg" />`;
          slot.innerHTML = `<audio controls autoplay playsinline>${sourceTag}</audio>`;
          const auEl = slot.querySelector("audio");
          if (auEl) {
            const p = auEl.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          }
        }
        return;
      }

      const stickerWrap = e.target.closest("[data-toggle-sticker]");
      if (stickerWrap) {
        const img = stickerWrap.querySelector("img[data-anim-src]");
        if (!img) return;
        const playing = stickerWrap.classList.toggle("is-playing");
        img.removeAttribute("data-lazy-src");
        img.src = playing ? img.getAttribute("data-anim-src") : img.getAttribute("data-static-src");
      }
    });

    const backdrop = document.getElementById("member-modal-backdrop");
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        closeModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) {
        closeModal();
      }
    });

    const progressBar = document.getElementById("scroll-progress-bar");
    let lastNavScrollY = Math.max(0, window.scrollY || 0);
    resetNavScrollAnchor = (val) => {
      lastNavScrollY = val;
    };

    const updateProgressAndScrub = () => {
      if (progressBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progressBar.style.width = pct.toFixed(1) + "%";
      }
      requestScrubTick();
    };

    const onScroll = () => {
      const curY = Math.max(0, window.scrollY || 0);
      const delta = curY - lastNavScrollY;

      if (curY <= 48) {
        document.body.classList.remove("nav-hidden");
        lastNavScrollY = curY;
      } else if (delta > 7) {
        document.body.classList.add("nav-hidden");
        lastNavScrollY = curY;
      } else if (delta < -7) {
        document.body.classList.remove("nav-hidden");
        lastNavScrollY = curY;
      }

      updateProgressAndScrub();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateProgressAndScrub, { passive: true });
  }

  async function init() {
    setupNavigation();
    renderBrandMark();
    await ensureTabDataLoaded(STATE.activeTab);
    renderActiveTab();
  }

  init();
})();
