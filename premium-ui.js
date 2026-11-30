/* ============================================================================
 *  ECOM SANDIP — LUXURY EDITORIAL INTERACTIVE ENGINE (v23)
 *  Modeled directly on Reference Video's Signature Micro-Interactions:
 *   1. Magnetic Buttons, Click Ripples, 3D Tilt, Sticky Pill Navbar & Scrollspy
 *   2. "Try the Workflow" Interactive Hotspots + Synced Breakdown Drawer (00:04-00:08)
 *   3. "Every Tool, on the Rail" Depth-Blurred Hanging Focus Carousel (00:12-00:18)
 *   4. "Feel the Power of Automation" Bento Thumbnail Switcher (00:22-00:24)
 *   5. "Three Marketplaces, One Suite" Interactive Flowing Ribbon Weave (00:34-00:40)
 * ============================================================================ */
(function () {
  "use strict";

  const MP_LOGO = {
    fk: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#2874F0"/><path d="M12 13.5h16l-1.4 17.2a2.5 2.5 0 0 1-2.5 2.3H15.9a2.5 2.5 0 0 1-2.5-2.3L12 13.5z" fill="#FFE500"/><path d="M16 13.5v-2a4 4 0 0 1 8 0v2" fill="none" stroke="#FFE500" stroke-width="2.4" stroke-linecap="round"/><path d="M21.8 18.2h-2.1c-.9 0-1.3.5-1.3 1.3v1.4h3.1l-.4 2.5h-2.7v6.3h-2.7v-6.3h-1.8v-2.5h1.8v-1.6c0-2.2 1.3-3.5 3.6-3.5h2.5v2.4z" fill="#2874F0"/></svg>`,
    amz: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#131921"/><text x="20" y="23.5" text-anchor="middle" font-family="Arial Black,Segoe UI,sans-serif" font-weight="900" font-size="21" fill="#FFFFFF">a</text><path d="M9.5 28.5c6.2 4.2 14.8 4.2 21 0" fill="none" stroke="#FF9900" stroke-width="2.8" stroke-linecap="round"/><path d="M27.2 27.6l3.8.6-1.6 3.5" fill="none" stroke="#FF9900" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    msh: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="mshG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#57084E"/><stop offset="100%" stop-color="#9B1B70"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#mshG)"/><path d="M8.5 26.5v-8.8c0-2.6 1.8-4.5 4.4-4.5 1.8 0 3.2.8 4 2.1.8-1.3 2.3-2.1 4.1-2.1 2.7 0 4.6 1.9 4.6 4.6v8.7h-3.6v-8.1c0-1.3-.8-2.1-2-2.1s-2 .8-2 2.1v8.1h-3.5v-8.1c0-1.3-.8-2.1-2-2.1s-2 .8-2 2.1v8.1H8.5z" fill="#FF4B9E"/><path d="M26 17.7c0-2.6 1.9-4.5 4.6-4.5.8 0 1.5.2 2 .5v3.2c-.4-.3-1-.5-1.6-.5-1.2 0-1.8.8-1.8 2v8.1H26v-8.8z" fill="#FFB800" opacity="0.95"/></svg>`,
    exe: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#0F172A"/><rect x="9" y="13" width="22" height="14" rx="3" fill="#38BDF8"/><rect x="13" y="8" width="14" height="6" rx="1.5" fill="#E0F2FE"/><rect x="13" y="21" width="14" height="10" rx="1.5" fill="#FFFFFF"/><line x1="16" y1="24.5" x2="24" y2="24.5" stroke="#0F172A" stroke-width="1.8"/><line x1="16" y1="27.5" x2="22" y2="27.5" stroke="#2563EB" stroke-width="1.8"/></svg>`,
    cust: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#D97706"/><path d="M20 9l11 6v10l-11 6-11-6V15l11-6z" fill="#FEF3C7"/><path d="M20 9v22M9 15l11 6 11-6" fill="none" stroke="#92400E" stroke-width="2"/></svg>`,
    fkSm: `<svg class="mp-svg mp-svg-xs" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#2874F0"/><path d="M12 13.5h16l-1.4 17.2a2.5 2.5 0 0 1-2.5 2.3H15.9a2.5 2.5 0 0 1-2.5-2.3L12 13.5z" fill="#FFE500"/><path d="M16 13.5v-2a4 4 0 0 1 8 0v2" fill="none" stroke="#FFE500" stroke-width="2.4" stroke-linecap="round"/><path d="M21.8 18.2h-2.1c-.9 0-1.3.5-1.3 1.3v1.4h3.1l-.4 2.5h-2.7v6.3h-2.7v-6.3h-1.8v-2.5h1.8v-1.6c0-2.2 1.3-3.5 3.6-3.5h2.5v2.4z" fill="#2874F0"/></svg>`,
    amzSm: `<svg class="mp-svg mp-svg-xs" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#131921"/><text x="20" y="23.5" text-anchor="middle" font-family="Arial Black,Segoe UI,sans-serif" font-weight="900" font-size="21" fill="#FFFFFF">a</text><path d="M9.5 28.5c6.2 4.2 14.8 4.2 21 0" fill="none" stroke="#FF9900" stroke-width="2.8" stroke-linecap="round"/><path d="M27.2 27.6l3.8.6-1.6 3.5" fill="none" stroke="#FF9900" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    mshSm: `<svg class="mp-svg mp-svg-xs" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="mshG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#57084E"/><stop offset="100%" stop-color="#9B1B70"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#mshG)"/><path d="M8.5 26.5v-8.8c0-2.6 1.8-4.5 4.4-4.5 1.8 0 3.2.8 4 2.1.8-1.3 2.3-2.1 4.1-2.1 2.7 0 4.6 1.9 4.6 4.6v8.7h-3.6v-8.1c0-1.3-.8-2.1-2-2.1s-2 .8-2 2.1v8.1h-3.5v-8.1c0-1.3-.8-2.1-2-2.1s-2 .8-2 2.1v8.1H8.5z" fill="#FF4B9E"/><path d="M26 17.7c0-2.6 1.9-4.5 4.6-4.5.8 0 1.5.2 2 .5v3.2c-.4-.3-1-.5-1.6-.5-1.2 0-1.8.8-1.8 2v8.1H26v-8.8z" fill="#FFB800" opacity="0.95"/></svg>`
  };


  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);

  // --------------------------------------------------------------------------
  // 1. CLICK RIPPLE + MAGNETIC PHYSICS + 3D PERSPECTIVE TILT
  // --------------------------------------------------------------------------
  document.addEventListener("click", function (ev) {
    const btn = ev.target.closest(".es-btn");
    if (!btn || reducedMotion) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const rip = document.createElement("span");
    rip.className = "es-ripple";
    rip.style.width = rip.style.height = size + "px";
    rip.style.left = (ev.clientX - rect.left - size / 2) + "px";
    rip.style.top = (ev.clientY - rect.top - size / 2) + "px";
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 650);
  });

  if (!reducedMotion && !isTouch) {
    document.querySelectorAll(".js-magnetic").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });

    document.querySelectorAll(".js-tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  // --------------------------------------------------------------------------
  // 2. FLOATING PILL NAVBAR + SCROLLSPY + MOBILE DRAWER
  // --------------------------------------------------------------------------
  const navbar = document.getElementById("es-navbar");
  const navLinks = Array.from(document.querySelectorAll(".es-nav-link[data-spy]"));
  const spySections = ["es-hero", "vo3d-band", "try-workflow", "choose-marketplace", "powerful-tools", "pricing", "faq"];

  function onScrollUpdateNav() {
    if (navbar) navbar.classList.toggle("is-scrolled", window.scrollY > 36);
    const homeView = document.getElementById("view-home");
    if (!homeView || !homeView.classList.contains("active")) return;
    let current = "es-hero";
    const mid = window.scrollY + 220;
    for (const id of spySections) {
      const sec = document.getElementById(id);
      if (sec && sec.offsetTop <= mid) current = id;
    }
    navLinks.forEach(lk => lk.classList.toggle("is-active", lk.dataset.spy === current));
  }
  window.addEventListener("scroll", onScrollUpdateNav, { passive: true });
  onScrollUpdateNav();

  window.toggleEsMobileMenu = function (forceState) {
    const dr = document.getElementById("es-mobile-drawer");
    if (!dr) return;
    const open = (typeof forceState === "boolean") ? forceState : !dr.classList.contains("open");
    dr.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  // Scroll Reveal
  const revealEls = document.querySelectorAll(".es-reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in-view"));
  }

  // --------------------------------------------------------------------------
  // 3. "TRY THE WORKFLOW" — INTERACTIVE HOTSPOTS + SIDE DRAWER (REF 00:04-00:08)
  // --------------------------------------------------------------------------
  const lookState = { mp: "flipkart", step: 1, skuSort: true, sepMulti: true, brandQr: true };
  const LOOK_CFG = {
    flipkart: {
      name: "Flipkart", accent: "#2563eb", logo: MP_LOGO.fkSm, badge: "FLIPKART · E-KART",
      singleSku: "HALDI-500G", multiSku: "COMBO-SPICE-4PK", multiQty: 3,
      steps: [
        { num: "01", title: "Upload Flipkart PDF", desc: "Drag & drop multi-page A4 shipping PDFs locally — zero server upload." },
        { num: "02", title: "Auto-Strip Tax Invoice", desc: "Detects exact label edges & cleanly cuts off the bottom Tax Invoice." },
        { num: "03", title: "Clean A→Z SKU Sorting", desc: "Ignores QTY prefixes (2 QTY -, 4 QTY -) for exact packing-desk order." },
        { num: "04", title: "Single & Multi Separate PDFs", desc: "Downloads 2 crisp 4×6 PDFs (Single QTY + Highlighted Multi-QTY) + CSV." }
      ]
    },
    amazon: {
      name: "Amazon", accent: "#ea580c", logo: MP_LOGO.amzSm, badge: "AMAZON · EASY SHIP",
      singleSku: "RAJWADI-MASALA-1KG", multiSku: "ASSAM-TEA-500G", multiQty: 4,
      steps: [
        { num: "01", title: "Upload Amazon Label + Invoice PDF", desc: "Reads both Shipping Labels & Tax Invoices locally in your browser." },
        { num: "02", title: "Invoice Auto-Matcher & Remover", desc: "Extracts SKU & QTY from every Tax Invoice, then deletes invoice pages." },
        { num: "03", title: "3X Big Bold SKU Stamp", desc: "Prints high-contrast SKU & QTY banner directly below every shipping label." },
        { num: "04", title: "Single & Multi Separate PDFs", desc: "Separates Single-QTY and Multi-QTY orders for zero wrong-item dispatch." }
      ]
    },
    meesho: {
      name: "Meesho", accent: "#9333ea", logo: MP_LOGO.mshSm, badge: "MEESHO · VALMO",
      singleSku: "DHANIYA-500G", multiSku: "MIRCHI-COMBO-2PK", multiQty: 2,
      steps: [
        { num: "01", title: "Upload Meesho PDFs", desc: "Supports 500–700+ labels locally with zero quality loss on barcodes." },
        { num: "02", title: "Brand Logo + Follow Store QR", desc: "Auto-trims your Brand Logo & stamps Store QR inside empty Return-To space." },
        { num: "03", title: "Courier-Wise + SKU Sort", desc: "Groups Valmo, Delhivery, Shadowfax & Xpressbees with A→Z SKU sort inside." },
        { num: "04", title: "Master + Per-Courier PDFs", desc: "Downloads 1 Master Sorted PDF + individual Courier PDFs + SKU Excel CSV." }
      ]
    }
  };

  function renderTryWorkflow() {
    const canvas = document.getElementById("es-wf-canvas");
    const drawer = document.getElementById("es-wf-drawer-list");
    const realBtn = document.getElementById("es-wf-real-btn");
    const subTitle = document.getElementById("es-wf-drawer-sub");
    if (!canvas || !drawer) return;

    const cfg = LOOK_CFG[lookState.mp] || LOOK_CFG.flipkart;

    document.querySelectorAll(".es-look-tab").forEach(b => b.classList.toggle("active", b.dataset.wfMp === lookState.mp));
    const tSku = document.getElementById("wf-tog-sku");
    const tMulti = document.getElementById("wf-tog-multi");
    const tQr = document.getElementById("wf-tog-qr");
    if (tSku) { tSku.classList.toggle("on", lookState.skuSort); tSku.textContent = (lookState.skuSort ? "✓ " : "○ ") + "SKU Sorting"; }
    if (tMulti) { tMulti.classList.toggle("on", lookState.sepMulti); tMulti.textContent = (lookState.sepMulti ? "✓ " : "○ ") + "Single & Multi Split"; }
    if (tQr) {
      tQr.classList.toggle("on", lookState.brandQr);
      tQr.textContent = (lookState.brandQr ? "✓ " : "○ ") + "Logo + Store QR";
      tQr.style.display = lookState.mp === "meesho" ? "inline-flex" : "none";
    }
    if (subTitle) subTitle.textContent = `SAMPLE ${cfg.name.toUpperCase()} BREAKDOWN · STEP 0${lookState.step} OF 04`;
    if (realBtn) {
      realBtn.innerHTML = `<span class="es-ico-pill">⚡</span><span>Launch Real ${cfg.name} PDF Cropper</span>`;
      realBtn.onclick = () => { if (typeof window.openView === "function") window.openView(lookState.mp); };
    }

    // Sync Right-Side Breakdown Drawer (Reference Video 00:06-00:08!)
    drawer.innerHTML = cfg.steps.map((st, idx) => {
      const n = idx + 1;
      const act = lookState.step === n ? "active" : "";
      return `
        <button type="button" class="es-drawer-item ${act}" onclick="esSetWfStep(${n})">
          <span class="es-drawer-num">${st.num}</span>
          <div>
            <h4>${st.title}</h4>
            <p>${st.desc}</p>
          </div>
        </button>`;
    }).join("");

    // Render Interactive Hotspot Label Stage on Left!
    const qrStrip = (lookState.mp === "meesho" && lookState.brandQr)
      ? `<div style="margin-top:7px;padding:5px 6px;border-top:1.5px solid #0f172a;display:flex;justify-content:space-between;align-items:center;font-size:0.65rem;font-weight:900;background:${lookState.step === 2 ? "#fdf2f8" : "#fff"};"><span>🎨 YOUR LOGO</span><span>▣ FOLLOW QR</span></div>`
      : "";

    const skuHighlight = (lookState.step === 3 || lookState.step === 4) ? "box-shadow:0 0 0 3px rgba(37,99,235,0.35);" : "";
    const invCutHighlight = (lookState.step === 2) ? "opacity:0.35;text-decoration:line-through;" : "";

    canvas.innerHTML = `
      <div class="es-hotspot-label" style="border-color:${cfg.accent};">
        <button type="button" class="es-hotspot-dot ${lookState.step === 1 ? "active" : ""}" style="top:-12px;left:-12px;" onclick="esSetWfStep(1)" title="Step 1: Upload PDF">1</button>
        <button type="button" class="es-hotspot-dot ${lookState.step === 2 ? "active" : ""}" style="top:34%;right:-13px;" onclick="esSetWfStep(2)" title="Step 2: Smart Crop">2</button>
        <button type="button" class="es-hotspot-dot ${lookState.step === 3 ? "active" : ""}" style="bottom:48px;left:-13px;" onclick="esSetWfStep(3)" title="Step 3: SKU Sort">3</button>
        <button type="button" class="es-hotspot-dot ${lookState.step === 4 ? "active" : ""}" style="bottom:-12px;right:18px;" onclick="esSetWfStep(4)" title="Step 4: Ready to Print">4</button>

        <div class="es-lbl-hdr" style="color:${cfg.accent};"><span style="display:inline-flex;align-items:center;gap:5px;">${cfg.logo} ${cfg.badge}</span><span>4×6 SAMPLE</span></div>
        <div class="es-lbl-barcode"></div>
        <div style="font-size:0.68rem;color:#475569;display:flex;justify-content:space-between;margin-bottom:6px;">
          <span><strong>SORT:</strong> ${lookState.skuSort ? "SKU A→Z" : "Original"}</span>
          <span><strong>SPLIT:</strong> ${lookState.sepMulti ? "Single + Multi" : "Combined"}</span>
        </div>
        <div style="background:#eff6ff;border:1.5px solid #0f172a;border-radius:7px;padding:7px 8px;font-size:0.74rem;font-weight:900;color:#0f172a;${skuHighlight}">
          SKU: ${cfg.singleSku} &nbsp;·&nbsp; QTY: 1 [SINGLE]
        </div>
        ${qrStrip}
        ${lookState.step === 1 ? `<div style="margin-top:8px;padding:6px;border-radius:6px;background:#fee2e2;border:1px dashed #ef4444;font-size:0.65rem;font-weight:800;color:#991b1b;text-align:center;${invCutHighlight}">✂️ Bottom Tax Invoice (Auto-Stripped)</div>` : ""}
      </div>
      ${(lookState.sepMulti && lookState.step >= 3) ? `
      <div class="es-hotspot-label" style="width:210px;border-color:#dc2626;background:#fffbeb;">
        <div class="es-lbl-hdr" style="color:#b91c1c;"><span>PDF #2 · MULTI-QTY</span><span>4×6</span></div>
        <div class="es-lbl-barcode" style="height:22px;"></div>
        <div style="background:#fef3c7;border:1.5px solid #b91c1c;border-radius:7px;padding:7px 8px;font-size:0.74rem;font-weight:900;color:#991b1b;text-align:center;">
          ${cfg.multiSku}<br/>QTY: ${cfg.multiQty} [MULTI-QTY]
        </div>
        <div style="margin-top:6px;font-size:0.66rem;font-weight:800;color:#b91c1c;text-align:center;">✓ Separate PDF for Zero Error</div>
      </div>` : ""}`;
  }

  window.esSetWfMarketplace = function (mp) { lookState.mp = mp; renderTryWorkflow(); };
  window.esSetWfStep = function (st) { lookState.step = Number(st) || 1; renderTryWorkflow(); };
  window.esToggleWfOpt = function (opt) { lookState[opt] = !lookState[opt]; if (lookState.step < 3) lookState.step = 3; renderTryWorkflow(); };
  renderTryWorkflow();

  // --------------------------------------------------------------------------
  // 4. "EVERY TOOL, ON THE RAIL." — HANGING DEPTH-BLUR CAROUSEL (REF 00:12-00:18!)
  // --------------------------------------------------------------------------
  const RAIL_TOOLS = [
    {
      id: "fk", cat: "croppers", title: "Flipkart Label Cropper", tag: "FREE WEB + EXE",
      ico: MP_LOGO.fk, bg: "linear-gradient(135deg,#dbeafe,#eff6ff)", col: "#1d4ed8",
      desc: "Exact thermal crop, Tax Invoice remover, A→Z SKU sort, and separate Single + Multi-QTY PDFs.",
      cta: "Open Flipkart Tool →", action: () => window.openView && window.openView("flipkart")
    },
    {
      id: "amz", cat: "croppers", title: "Amazon Label Cropper", tag: "3X BIG BOLD SKU",
      ico: MP_LOGO.amz, bg: "linear-gradient(135deg,#ffedd5,#fff7ed)", col: "#c2410c",
      desc: "Matches & deletes Amazon Tax Invoices, stamps 3X Bold SKU & QTY boxes, splits Multi-QTY.",
      cta: "Open Amazon Tool →", action: () => window.openView && window.openView("amazon")
    },
    {
      id: "msh", cat: "croppers", title: "Meesho Crop + Logo + QR", tag: "COURIER + SKU SORT",
      ico: MP_LOGO.msh, bg: "linear-gradient(135deg,#f3e8ff,#fdf2f8)", col: "#7e22ce",
      desc: "700+ labels fast crop, Courier+SKU sort, auto-trimmed Brand Logo & Follow Store QR sticker.",
      cta: "Open Meesho Tool →", action: () => window.openView && window.openView("meesho")
    },
    {
      id: "exe", cat: "bots", title: "Windows Automation Suite", tag: "1-CLICK 3-PLATFORM BOT",
      ico: MP_LOGO.exe, bg: "linear-gradient(135deg,#0f172a,#1e3a8a)", col: "#38bdf8", dark: true,
      desc: "Flipkart Seller API, Amazon Easy Ship 3K+ Bot, Meesho Chrome Bot & direct thermal auto-print.",
      cta: "Download Windows .EXE ↓", action: () => { const s = document.getElementById("download-steps"); if (s) s.scrollIntoView({ behavior: "smooth" }); }
    },
    {
      id: "custom", cat: "custom", title: "Custom Seller Software", tag: "TAILOR-MADE BUILD",
      ico: MP_LOGO.cust, bg: "linear-gradient(135deg,#fef3c7,#fffbeb)", col: "#b45309",
      desc: "Custom label formats, rack mapping, combo SKU rules, Tally/Excel reports & multi-account bots.",
      cta: "Build Custom Software →", action: () => { const s = document.getElementById("custom-app"); if (s) s.scrollIntoView({ behavior: "smooth" }); }
    }
  ];

  let railFilter = "all";
  let railIdx = 0;

  function getFilteredRail() {
    return railFilter === "all" ? RAIL_TOOLS : RAIL_TOOLS.filter(t => t.cat === railFilter);
  }

  function renderFocusRail() {
    const stage = document.getElementById("es-focus-rail");
    const caption = document.getElementById("es-rail-caption");
    if (!stage) return;

    const list = getFilteredRail();
    const n = list.length;
    if (!n) return;
    if (railIdx >= n) railIdx = 0;

    document.querySelectorAll(".es-rail-pill").forEach(p => p.classList.toggle("active", p.dataset.railCat === railFilter));

    stage.innerHTML = list.map((t, idx) => {
      let off = idx - railIdx;
      if (n > 2) {
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
      }
      const cls = off === 0 ? "is-center" : (Math.abs(off) === 1 ? "is-side" : "is-far");
      const isMob = window.innerWidth < 680;
      const stepX = isMob ? 205 : 295;
      const tx = off * stepX;
      const sc = off === 0 ? 1.03 : (Math.abs(off) === 1 ? 0.84 : 0.68);
      const ry = off === 0 ? 0 : (off < 0 ? 14 : -14);
      const vis = Math.abs(off) > 2 ? "opacity:0;pointer-events:none;" : "";

      return `
        <div class="es-rail-card ${cls}" style="transform:translateX(${tx}px) scale(${sc}) perspective(900px) rotateY(${ry}deg);${vis}" onclick="esRailSelect(${idx})">
          <div class="es-rail-hook"></div>
          <div style="height:122px;border-radius:14px;background:${t.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:13px;padding:10px;">
            <div style="margin-bottom:8px;display:flex;align-items:center;justify-content:center;">${t.ico}</div>
            <span style="font-size:0.68rem;font-weight:900;letter-spacing:0.08em;color:${t.col};">${t.tag}</span>
          </div>
          <h3 style="font-size:1.12rem;margin-bottom:5px;color:#0f172a;">${t.title}</h3>
          <p style="font-size:0.8rem;color:#475569;line-height:1.45;margin-bottom:14px;">${t.desc}</p>
          <button type="button" class="es-btn btn-es-icon" style="width:100%;font-size:0.8rem;" onclick="event.stopPropagation();esRailAction('${t.id}');">
            <span class="es-ico-pill">→</span><span>${t.cta}</span>
          </button>
        </div>`;
    }).join("");

    if (caption) {
      const cur = list[railIdx];
      caption.textContent = `${cur.title}  ·  ${railIdx + 1} of ${n}`;
    }
  }

  window.esRailFilter = function (cat) { railFilter = cat; railIdx = 0; renderFocusRail(); };
  window.esRailMove = function (dir) {
    const n = getFilteredRail().length;
    if (!n) return;
    railIdx = (railIdx + dir + n) % n;
    renderFocusRail();
  };
  window.esRailSelect = function (idx) { railIdx = idx; renderFocusRail(); };
  window.esRailAction = function (id) {
    const item = RAIL_TOOLS.find(t => t.id === id);
    if (item && typeof item.action === "function") item.action();
  };

  // Drag/Swipe Support on Hanging Rail
  const railEl = document.getElementById("es-focus-rail");
  if (railEl) {
    let sx = 0, dragging = false;
    railEl.addEventListener("mousedown", e => { dragging = true; sx = e.clientX; });
    window.addEventListener("mouseup", e => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 45) window.esRailMove(dx < 0 ? 1 : -1);
    });
    railEl.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    railEl.addEventListener("touchend", e => {
      const dx = (e.changedTouches[0]?.clientX || sx) - sx;
      if (Math.abs(dx) > 40) window.esRailMove(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  renderFocusRail();
  window.addEventListener("resize", renderFocusRail);

  // --------------------------------------------------------------------------
  // 5. "FEEL THE POWER OF AUTOMATION" — REFERENCE "FEEL THE DRAPE" BENTO (00:22)
  // --------------------------------------------------------------------------
  const DRAPE_MODES = {
    flipkart: {
      badgeHtml: `${MP_LOGO.fkSm} <span>FLIPKART THERMAL ENGINE</span>`,
      title: "Automatic Tax Invoice Cut + Single & Multi-QTY Split",
      p1: "Raw Flipkart A4 PDF", p2: "Clean A→Z SKU Sort", p3: "2 Separate 4×6 PDFs",
      note: "Ignores 2 QTY / 4 QTY prefixes while sorting and highlights Multi-QTY labels in bold.",
      ctaText: "Launch Flipkart Cropper →", action: () => window.openView && window.openView("flipkart")
    },
    amazon: {
      badgeHtml: `${MP_LOGO.amzSm} <span>AMAZON 3X BIG SKU ENGINE</span>`,
      title: "Invoice Auto-Matching + High-Contrast 3X Bold SKU Stamp",
      p1: "Label + Tax Invoice", p2: "Invoice Stripped Locally", p3: "3X Bold SKU + QTY",
      note: "Reads SKU & QTY straight from Amazon Tax Invoices and deletes invoice pages automatically.",
      ctaText: "Launch Amazon Cropper →", action: () => window.openView && window.openView("amazon")
    },
    meesho: {
      badgeHtml: `${MP_LOGO.mshSm} <span>MEESHO BRANDING & COURIER ENGINE</span>`,
      title: "Courier-Wise Sort + Auto-Trim Brand Logo + Follow Store QR",
      p1: "700+ Meesho Labels", p2: "Valmo / Delhivery Sort", p3: "Logo + Store QR Stamped",
      note: "Zero overlap on return address — stamps crisp Brand Logo & QR right inside empty label space.",
      ctaText: "Launch Meesho Cropper →", action: () => window.openView && window.openView("meesho")
    },
    thermal: {
      badgeHtml: `<span>🖨️ DIRECT THERMAL &amp; WINDOWS SUITE</span>`,
      title: "100% Local Processing + Direct 203 DPI Thermal Printing",
      p1: "Zero Server Upload", p2: "TSC / TVS / Zebra / PL70e", p3: "1-Click Desktop Bots",
      note: "Built for 500–3,000+ daily orders with Flipkart Seller API, Amazon Easy Ship & Meesho bots.",
      ctaText: "Download Windows .EXE ↓", action: () => { const s = document.getElementById("download-steps"); if (s) s.scrollIntoView({ behavior: "smooth" }); }
    }
  };

  window.esSetDrapeMode = function (key) {
    const m = DRAPE_MODES[key] || DRAPE_MODES.flipkart;
    document.querySelectorAll(".es-drape-thumb").forEach(b => b.classList.toggle("active", b.dataset.drape === key));
    const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    const bEl = document.getElementById("es-drape-badge"); if (bEl) bEl.innerHTML = m.badgeHtml;
    setT("es-drape-title", m.title);
    setT("es-drape-p1", m.p1);
    setT("es-drape-p2", m.p2);
    setT("es-drape-p3", m.p3);
    setT("es-drape-note", m.note);
    const btn = document.getElementById("es-drape-cta");
    if (btn) { btn.textContent = m.ctaText; btn.onclick = m.action; }
  };
  window.esSetDrapeMode("flipkart");

  // --------------------------------------------------------------------------
  // 6. "THREE MARKETPLACES, ONE SUITE." — WEAVE RIBBON INTERACTION (00:34-00:40)
  // --------------------------------------------------------------------------
  const WEAVE_ORBS = [
    { id: "fk", label: "FLIPKART THERMAL CROP & API", grad: "linear-gradient(90deg,#1d4ed8,#38bdf8,#1d4ed8)" },
    { id: "amz", label: "AMAZON 3X BIG SKU & EASY SHIP BOT", grad: "linear-gradient(90deg,#c2410c,#fb923c,#c2410c)" },
    { id: "msh", label: "MEESHO COURIER SORT · LOGO & STORE QR", grad: "linear-gradient(90deg,#7e22ce,#ec4899,#7e22ce)" },
    { id: "wms", label: "CUSTOM WAREHOUSE & THERMAL SUITE", grad: "linear-gradient(90deg,#059669,#10b981,#059669)" }
  ];
  const activeWeaves = new Set(["fk", "amz", "msh"]);

  function renderWeaveStage() {
    const box = document.getElementById("es-weave-ribbons");
    const status = document.getElementById("es-weave-summary");
    if (!box) return;
    document.querySelectorAll(".es-orb-btn").forEach(b => b.classList.toggle("active", activeWeaves.has(b.dataset.weaveId)));
    const selected = WEAVE_ORBS.filter(o => activeWeaves.has(o.id));
    box.innerHTML = selected.map((o, i) => `
      <div class="es-ribbon-strand" style="background:${o.grad};transform:rotate(${(i % 2 === 0 ? -1.1 : 1.1)}deg);">
        ✦ ${o.label} ✦
      </div>`).join("");
    if (status) {
      status.textContent = `${selected.length} Module${selected.length === 1 ? "" : "s"} Woven Into Your Suite — All Included in Existing Plans Below!`;
    }
  }

  window.esToggleWeave = function (id) {
    if (activeWeaves.has(id) && activeWeaves.size > 1) activeWeaves.delete(id);
    else activeWeaves.add(id);
    renderWeaveStage();
  };
  renderWeaveStage();
})();
