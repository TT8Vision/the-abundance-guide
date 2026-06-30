/* =================================================================
   ABUNDANCE — main.js  (shared across all pages)
   Nav state + mobile menu · scroll reveal · hero/band parallax ·
   page-fade transitions · sticky buy bar · exit-intent + idle
   discount modal · promo strip · FAQ · checkout wiring.
   Vanilla JS, no dependencies.
   ================================================================= */

/* -----------------------------------------------------------------
   CHECKOUT CONFIGURATION  ←  EDIT THESE
   Every Buy button reads from here. Paste your live checkout URLs
   (Shopify Buy Button links or Stripe Payment Links). Until set, a
   button shows a small on-brand notice instead of a dead link.

   - digital      : $9.99 Digital Guide checkout URL
   - paperback    : $18.99 Paperback pre-order checkout URL
   - digitalPromo : (optional) checkout URL that has the extra-10%
                    STAY10 discount pre-applied. Falls back to digital.
   - sample       : (optional) link to a free sample chapter PDF/page
   ----------------------------------------------------------------- */
const CHECKOUT = {
  digital: "",
  paperback: "",
  digitalPromo: "",
  sample: ""
};

/* Discount popup settings */
const PROMO = {
  code: "STAY10",
  idleMs: 25000,        // show after 25s of no interaction
  storageKey: "abundance_promo_seen"
};

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ============================ NAV ============================ */
  const nav = $("#nav");
  const isOverlay = nav && nav.classList.contains("nav--overlay");
  const setNavState = () => {
    if (!nav || !isOverlay) return;
    if (window.scrollY > window.innerHeight * 0.55) nav.classList.add("nav--scrolled");
    else nav.classList.remove("nav--scrolled");
  };
  setNavState();
  window.addEventListener("scroll", setNavState, { passive: true });

  /* mobile menu */
  const toggle = $("#navToggle");
  const menu = $("#mobileMenu");
  if (toggle && menu) {
    const closeMenu = () => { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open menu"); setNavState(); };
    const openMenu = () => { menu.hidden = false; toggle.setAttribute("aria-expanded", "true"); toggle.setAttribute("aria-label", "Close menu"); if (isOverlay) nav.classList.add("nav--scrolled"); };
    toggle.addEventListener("click", () => { menu.hidden ? openMenu() : closeMenu(); });
    $$("a", menu).forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 860 && !menu.hidden) closeMenu(); });
  }

  /* ============================ PROMO STRIP ============================ */
  const promoClose = $("#promoClose");
  if (promoClose) {
    if (sessionStorage.getItem("abundance_strip_closed") === "1") document.body.classList.add("promo-hidden");
    promoClose.addEventListener("click", () => { document.body.classList.add("promo-hidden"); sessionStorage.setItem("abundance_strip_closed", "1"); });
  }

  /* ============================ SCROLL REVEAL ============================ */
  const revealEls = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = Math.min(i * 70, 300) + "ms";
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ============================ PARALLAX ============================ */
  const parallaxEls = $$("[data-parallax]");
  if (!reduceMotion && parallaxEls.length) {
    let ticking = false;
    const update = () => {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -speed;
        el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { window.requestAnimationFrame(update); ticking = true; } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  /* ============================ SMOOTH SCROLL-REVEAL HERO ============================ */
  const srh = $("[data-srh]");
  if (srh) {
    const sticky = $(".srh__sticky", srh);
    const img = $(".srh__img", srh);
    const cap = $(".srh__cap", srh);
    const H = parseInt(srh.getAttribute("data-scroll-height"), 10) || 900;
    const sizeFor = (h) => { srh.style.height = (H + h) + "px"; };
    // Runs regardless of prefers-reduced-motion (explicit client request to keep the reveal).
    sizeFor(window.innerHeight);
    let ticking = false;
    const update = () => {
      const top = srh.offsetTop;
      const raw = (window.scrollY - top) / H;
      const p = Math.max(0, Math.min(1, raw));
      const cs = 25 * (1 - p);          // 25% → 0%
      const ce = 75 + 25 * p;           // 75% → 100%
      if (sticky) sticky.style.clipPath = `polygon(${cs}% ${cs}%, ${ce}% ${cs}%, ${ce}% ${ce}%, ${cs}% ${ce}%)`;
      // gentler zoom (125%→100%) avoids upscaling the photo → keeps it sharp
      const zp = Math.max(0, Math.min(1, (window.scrollY - top) / (H + 400)));
      if (img) img.style.backgroundSize = (125 - 25 * zp) + "%";
      // caption fades + slides up into the open space once the frame has mostly opened
      if (cap) {
        const cp = Math.max(0, Math.min(1, (p - 0.4) / 0.45));
        cap.style.opacity = cp;
        cap.style.transform = "translateY(" + ((1 - cp) * 46) + "px)";
      }
      ticking = false;
    };
    const onScrollSrh = () => { if (!ticking) { window.requestAnimationFrame(update); ticking = true; } };
    window.addEventListener("scroll", onScrollSrh, { passive: true });
    window.addEventListener("resize", () => { sizeFor(window.innerHeight); onScrollSrh(); }, { passive: true });
    window.addEventListener("load", () => { sizeFor(window.innerHeight); onScrollSrh(); });
    update();
  }

  /* ============================ STICKY BUY BAR ============================ */
  const buybar = $("#buybar");
  if (buybar) {
    // hide the bar when a "no-buybar" zone (footer / pricing block) is on screen, otherwise show after the hero
    const hideZones = $$("[data-buybar-hide]");
    let zoneVisible = false;
    if (hideZones.length && "IntersectionObserver" in window) {
      const zo = new IntersectionObserver((entries) => {
        zoneVisible = entries.some((e) => e.isIntersecting);
        evalBar();
      }, { threshold: 0 });
      hideZones.forEach((z) => zo.observe(z));
    }
    const evalBar = () => {
      const past = window.scrollY > window.innerHeight * 0.7;
      if (past && !zoneVisible) buybar.classList.add("is-visible");
      else buybar.classList.remove("is-visible");
    };
    window.addEventListener("scroll", evalBar, { passive: true });
    window.addEventListener("resize", evalBar, { passive: true });
    evalBar();
  }

  /* ============================ FAQ ============================ */
  $$(".faq__item").forEach((item) => {
    const q = $(".faq__q", item);
    const a = $(".faq__a", item);
    if (!q || !a) return;
    q.addEventListener("click", () => {
      const open = item.classList.toggle("is-open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      a.style.maxHeight = open ? a.scrollHeight + "px" : 0;
    });
  });

  /* ============================ TOAST ============================ */
  const toast = $("#toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) { return; }
    toast.textContent = msg; toast.hidden = false; void toast.offsetWidth;
    toast.classList.add("toast--show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.remove("toast--show"); setTimeout(() => { toast.hidden = true; }, 320); }, 3200);
  };

  /* ============================ CHECKOUT WIRING ============================ */
  const LABELS = { digital: "the digital guide", paperback: "the paperback", digitalPromo: "the digital guide", sample: "the sample" };
  const go = (key) => {
    let url = (CHECKOUT[key] || "").trim();
    if (key === "digitalPromo" && !url) url = (CHECKOUT.digital || "").trim();
    if (url) { window.location.href = url; return true; }
    showToast("Checkout for " + (LABELS[key] || "this item") + " isn’t set up yet.");
    return false;
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-checkout]");
    if (!el) return;
    e.preventDefault();
    go(el.getAttribute("data-checkout"));
  });

  /* ============================ PAGE-FADE TRANSITIONS ============================ */
  const veil = $("#pageVeil");
  if (veil && !reduceMotion) {
    // fade in on load
    requestAnimationFrame(() => veil.classList.remove("is-active"));
    // intercept internal navigation
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      if (a.hasAttribute("data-checkout")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page anchor handled elsewhere
      e.preventDefault();
      veil.classList.add("is-active");
      setTimeout(() => { window.location.href = url.href; }, 360);
    });
    // handle back/forward cache
    window.addEventListener("pageshow", (ev) => { if (ev.persisted) veil.classList.remove("is-active"); });
  }

  /* ============================ SMOOTH ANCHORS ============================ */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ============================ DISCOUNT MODAL ============================ */
  const modal = $("#promoModal");
  if (modal) {
    let shown = sessionStorage.getItem(PROMO.storageKey) === "1";
    let idleTimer = null;
    const open = () => {
      if (shown) return;
      shown = true;
      sessionStorage.setItem(PROMO.storageKey, "1");
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      clearTimeout(idleTimer);
      document.removeEventListener("mouseout", onMouseOut);
    };
    const close = () => { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); };

    // exit intent: cursor leaves through the top of the viewport
    const onMouseOut = (e) => {
      if (e.clientY <= 0 && (!e.relatedTarget && !e.toElement)) open();
    };
    if (!shown) {
      document.addEventListener("mouseout", onMouseOut);
      // idle timer (reset on activity)
      const resetIdle = () => { clearTimeout(idleTimer); if (!shown) idleTimer = setTimeout(open, PROMO.idleMs); };
      ["mousemove", "keydown", "scroll", "touchstart", "click"].forEach((ev) => document.addEventListener(ev, resetIdle, { passive: true }));
      resetIdle();
    }

    // close interactions
    $(".promo-modal__scrim", modal)?.addEventListener("click", close);
    $(".promo-modal__close", modal)?.addEventListener("click", close);
    $(".promo-modal__decline", modal)?.addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });

    // copy code
    const copyBtn = $(".promo-modal__copy", modal);
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(PROMO.code); } catch (_) {}
        copyBtn.textContent = "Copied"; copyBtn.classList.add("is-copied");
        setTimeout(() => { copyBtn.textContent = "Copy"; copyBtn.classList.remove("is-copied"); }, 1800);
      });
    }
  }
})();
