/* ==========================================================================
   Pritha Arora — Product Designer Portfolio
   ========================================================================== */
(function () {
  "use strict";

  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Preloader ---------------- */
  const preloader = document.getElementById("preloader");
  const preloaderFill = document.getElementById("preloaderFill");
  let progress = 0;
  const preloadTimer = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) {
      progress = 100;
      clearInterval(preloadTimer);
      preloaderFill.style.width = progress + "%";
      setTimeout(finishPreload, 350);
    } else {
      preloaderFill.style.width = progress + "%";
    }
  }, 120);
  document.body.style.overflow = "hidden";

  function finishPreload() {
    if (preloader.classList.contains("done")) return;
    preloader.classList.add("done");
    document.body.style.overflow = "";
    startReveals();
  }

  window.addEventListener("load", () => {
    setTimeout(() => {
      clearInterval(preloadTimer);
      preloaderFill.style.width = "100%";
      finishPreload();
    }, 2200);
  });

  /* ---------------- Custom cursor: Figma-style pointer ---------------- */
  if (!isTouch) {
    const cursor = document.querySelector(".fig-cursor");
    const bubble = document.querySelector(".fig-cursor-bubble");
    const bubbleText = { link: "Click", view: "View case" };

    window.addEventListener("mousemove", (e) => {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    });

    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest("[data-cursor]");
      if (!target) return;
      const type = target.getAttribute("data-cursor");
      cursor.classList.toggle("is-link", type === "link");
      cursor.classList.toggle("is-view", type === "view");
      if (bubble) bubble.textContent = bubbleText[type] || "";
    });
    document.addEventListener("mouseout", (e) => {
      const target = e.target.closest("[data-cursor]");
      if (!target) return;
      cursor.classList.remove("is-link", "is-view");
    });

    document.addEventListener("mousedown", () => cursor.classList.add("is-down"));
    document.addEventListener("mouseup", () => cursor.classList.remove("is-down"));
  } else {
    document.querySelector(".fig-cursor")?.remove();
  }

  /* ---------------- Theme toggle ---------------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("pa-theme", next); } catch (e) { /* ignore */ }
  });

  /* ---------------- Layers panel (nav sidebar) ---------------- */
  const layersPanel = document.getElementById("layersPanel");
  const layersScrim = document.getElementById("layersScrim");
  const layersToggle = document.getElementById("layersToggle");

  function closeMobilePanel() {
    layersPanel.classList.remove("open");
    layersScrim.classList.remove("show");
  }

  layersToggle.addEventListener("click", () => {
    if (window.innerWidth >= 1100) {
      // Desktop: panel is docked — toggle collapses / re-docks it.
      document.body.classList.toggle("sidebar-collapsed");
    } else {
      // Mobile / tablet: panel is an off-canvas drawer with a scrim.
      const isOpen = layersPanel.classList.toggle("open");
      layersScrim.classList.toggle("show", isOpen);
    }
  });
  layersScrim.addEventListener("click", closeMobilePanel);

  // Close the drawer when leaving mobile width so it can't get stuck open.
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1100) closeMobilePanel();
  });

  // Esc closes the mobile drawer too.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobilePanel();
  });

  document.querySelectorAll(".layer-row[href]").forEach((a) => {
    a.addEventListener("click", () => {
      if (window.innerWidth < 1100) closeMobilePanel();
    });
  });

  /* Panel tabs: Layers / Assets */
  const panelTabs = document.querySelectorAll(".lyr-tab");
  const layersListEl = document.querySelector(".layers-list");
  const assetsListEl = document.getElementById("assetsList");
  const layersCountEl = document.getElementById("layersCount");
  panelTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      panelTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const isAssets = tab.dataset.tab === "assets";
      if (assetsListEl) assetsListEl.hidden = !isAssets;
      if (layersListEl) layersListEl.hidden = isAssets;
      if (layersCountEl) layersCountEl.textContent = isAssets ? "14" : "6";
    });
  });

  /* Page row folds the whole layer tree */
  const pageBtn = document.getElementById("pageBtn");
  const layersBody = document.getElementById("layersBody");
  if (pageBtn && layersBody) {
    pageBtn.addEventListener("click", () => {
      const folded = layersBody.classList.toggle("folded");
      pageBtn.setAttribute("aria-expanded", String(!folded));
    });
  }

  /* Assets: click a color swatch to copy its hex */
  document.querySelectorAll(".asset-swatch[data-hex]").forEach((sw) => {
    const label = sw.querySelector("span");
    const original = label ? label.textContent : "";
    sw.addEventListener("click", () => {
      const hex = sw.getAttribute("data-hex");
      const done = () => {
        sw.classList.add("copied");
        if (label) label.textContent = "Copied " + hex;
        clearTimeout(sw._t);
        sw._t = setTimeout(() => {
          sw.classList.remove("copied");
          if (label) label.textContent = original;
        }, 1100);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(done).catch(done);
      } else {
        done();
      }
    });
  });

  /* Collapsible layer groups (Figma disclosure caret) */
  document.querySelectorAll(".layer-row.is-group").forEach((groupRow) => {
    const caret = groupRow.querySelector(".layer-caret");
    const children = groupRow.parentElement.querySelector(".layer-children");
    if (!caret || !children) return;
    caret.classList.add("is-toggle");
    caret.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const collapsed = children.classList.toggle("collapsed");
      caret.classList.toggle("open", !collapsed);
    });
  });

  /* ---------------- Active layer / section highlighting ---------------- */
  const sections = document.querySelectorAll("main section[id]");
  const layerRows = document.querySelectorAll(".layer-row[data-section]");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        layerRows.forEach((r) => r.classList.toggle("active", r.getAttribute("data-section") === id));
      }
    });
  }, { rootMargin: "-40% 0px -40% 0px" });
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------------- Zoom indicator (tied to scroll progress) ---------------- */
  const zoomEl = document.getElementById("zoomIndicator");
  let zoomTicking = false;
  function updateZoom() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
    const zoom = Math.round(100 + p * 150);
    if (zoomEl) zoomEl.textContent = zoom + "%";
    zoomTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!zoomTicking) { requestAnimationFrame(updateZoom); zoomTicking = true; }
  }, { passive: true });
  updateZoom();

  /* ---------------- Reveal on scroll (staggered) ---------------- */
  function startReveals() {
    const groups = document.querySelectorAll(".reveal-parent");
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll(".reveal");
          items.forEach((el, i) => {
            setTimeout(() => el.classList.add("in"), reduceMotion ? 0 : i * 90);
          });
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    groups.forEach((g) => revealObserver.observe(g));

    const heroGroup = document.querySelector(".hero .reveal-parent");
    if (heroGroup) {
      heroGroup.querySelectorAll(".reveal").forEach((el, i) => {
        setTimeout(() => el.classList.add("in"), 150 + i * 110);
      });
    }
  }

  /* ---------------- Animated stat counters ---------------- */
  const counters = document.querySelectorAll("[data-count]");
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10);
        const duration = 1400;
        const start = performance.now();
        function tick(now) {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => counterObserver.observe(c));

  /* ---------------- Hero photo (touch tap fallback) ---------------- */
  const heroPhoto = document.getElementById("heroPhoto");
  if (heroPhoto && isTouch) {
    heroPhoto.addEventListener("click", () => heroPhoto.classList.toggle("is-active"));
  }

  /* ---------------- Footer year ---------------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------------- Project modal ---------------- */
  const projectData = {
    watchlist: {
      grad: "linear-gradient(135deg,#FF7A50,#FF3D68)",
      tags: ["Consumer App", "Product Discovery", "UX Design"],
      title: "Smart Watchlist — Content Discovery Platform",
      meta: [["Timeline", "Mar 2026"], ["Engagement", "85%"], ["Discoverability", "+60%"]],
      problem: "Streaming &amp; content catalogs are huge, but flat grids make discovery slow and generic — most users bounce before finding something they actually want to watch.",
      approach: [
        "Wireframed core browsing &amp; search flows, then built interactive Figma prototypes for a 10,000+ title catalog.",
        "Designed 4+ advanced filters (genre, language, popularity, timeframe) to make narrowing down titles feel effortless.",
        "Prototyped 5 core feature flows — personalized watchlist, ML-powered recommendations, trailer previews &amp; intelligent search — validating each through iterative testing before handoff to React.js."
      ],
      impact: "85% user engagement and a 60% improvement in discoverability, with sub-2-second load times across the catalog.",
      tools: "Figma · Wireframing · Prototyping · React.js · REST APIs"
    },
    caresignal: {
      grad: "linear-gradient(135deg,#3DD6C8,#3D8BFF)",
      tags: ["HealthTech", "Data Visualization", "Prototyping"],
      title: "CareSignal — Predictive HCP &amp; Patient Engagement Platform",
      meta: [["Timeline", "Jul 2026"], ["Adherence Lift", "+9.35pt"], ["HCPs Scored", "620/mo"]],
      problem: "Pharma commercial teams had HCP engagement data and patient adherence data living in silos, with no single view of who needed outreach — or which nudges actually worked.",
      approach: [
        "Designed the end-to-end UX for a predictive intelligence dashboard, wireframing information hierarchy before touching visual design.",
        "Prototyped data visualizations in Figma for a risk-scoring model, surfaced monthly to commercial teams across 620 HCPs.",
        "Designed &amp; A/B tested a personalized refill-reminder nudge — iterating on prototype copy, layout &amp; interaction flow through multiple rounds."
      ],
      impact: "+9.35 points in 30-day adherence (+15.3% relative, p &lt; 0.0001, n = 3,000) — validated with a working React dashboard.",
      tools: "Figma · Wireframing · A/B Testing · SQL · React.js"
    },
    dosage: {
      grad: "linear-gradient(135deg,#B69CFF,#6C5CE7)",
      tags: ["HealthTech", "Enterprise", "Design Systems"],
      title: "Drug Dosage Dashboard — Real-Time Patient Tracking",
      meta: [["Timeline", "2024–25"], ["Providers", "500+"], ["Accuracy", "95%+"]],
      problem: "A US pharmaceutical client needed real-time visibility into patient dosage data for hundreds of healthcare providers — with zero tolerance for UI ambiguity in a clinical setting.",
      approach: [
        "Wireframed core clinical workflows to map exactly how providers would scan, compare &amp; act on patient data.",
        "Built high-fidelity, interactive click-through prototypes in Figma to pressure-test the flow before a single line of code.",
        "Partnered directly with engineering to translate prototypes into a shipped React.js application, maintaining design consistency across every screen."
      ],
      impact: "Shipped to 500+ healthcare providers for real-time patient data tracking, with 95%+ underlying data accuracy.",
      tools: "Figma · High-Fidelity Prototyping · Design Handoff · React.js"
    },
    reviews: {
      grad: "linear-gradient(135deg,#FFD23D,#FF8C3D)",
      tags: ["E-commerce", "Data Storytelling", "Dashboard UX"],
      title: "E-commerce Review Analytics — Tableau Public",
      meta: [["Timeline", "2024"], ["Reviews Analyzed", "23K+"], ["Format", "Tableau"]],
      problem: "23,000+ customer reviews contained clear signal on what to promote, fix or retire — but the raw data was unreadable to product &amp; marketing teams.",
      approach: [
        "Designed an interactive dashboard interface, applying visual hierarchy &amp; information design to surface insights at a glance.",
        "Designed a product segmentation matrix visualization classifying items by popularity vs. rating.",
        "Used color &amp; layout intentionally to highlight “Hidden Gem” products and flag low-rated items needing attention."
      ],
      impact: "Gave product, marketing &amp; inventory teams a single, actionable view — replacing manual spreadsheet digging.",
      tools: "Tableau · Information Design · Data Visualization"
    }
  };

  const modalOverlay = document.getElementById("modalOverlay");
  const modalContent = document.getElementById("modalContent");
  const modalClose = document.getElementById("modalClose");

  function buildModal(key) {
    const d = projectData[key];
    if (!d) return "";
    return `
      <div class="modal-cover" style="background:${d.grad}"></div>
      <div class="modal-tags">${d.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>
      <h2>${d.title}</h2>
      <div class="modal-meta">
        ${d.meta.map(([label, val]) => `<div><span>${label}</span><strong>${val}</strong></div>`).join("")}
      </div>
      <div class="modal-section"><h4>The Problem</h4><p>${d.problem}</p></div>
      <div class="modal-section"><h4>The Approach</h4><ul>${d.approach.map(a => `<li>${a}</li>`).join("")}</ul></div>
      <div class="modal-section"><h4>The Impact</h4><p>${d.impact}</p></div>
      <div class="modal-section"><h4>Tools</h4><p>${d.tools}</p></div>
    `;
  }

  function openModal(key) {
    modalContent.innerHTML = buildModal(key);
    modalOverlay.classList.add("open");
    document.body.style.overflow = "hidden";
    closeMobilePanel();
  }
  function closeModal() {
    modalOverlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".work-card-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.closest(".work-card").getAttribute("data-project");
      openModal(key);
    });
  });
  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-project")));
  });
  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  /* ---------------- Magnetic buttons (desktop only) ---------------- */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll(".btn-primary, .btn-outline").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }
})();
