/* ============================================================================
 *  ECOM SANDIP — INTERACTIVE LUXURY UI ENGINE (v22)
 *  Handles: Magnetic Buttons, Click Ripples, 3D Card Tilt, Sticky Pill Navbar,
 *           Active Section Scrollspy, Mobile Drawer, Scroll Reveal,
 *           "TRY THE WORKFLOW" Interactive Preview, & Draggable Product Rail.
 * ============================================================================ */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);

  // --------------------------------------------------------------------------
  // 1. CLICK RIPPLE ON ALL .es-btn BUTTONS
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

  // --------------------------------------------------------------------------
  // 2. MAGNETIC CURSOR PHYSICS ON .js-magnetic BUTTONS (DESKTOP ONLY)
  // --------------------------------------------------------------------------
  if (!reducedMotion && !isTouch) {
    document.querySelectorAll(".js-magnetic").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });

    // ------------------------------------------------------------------------
    // 3. 3D PERSPECTIVE TILT ON .js-tilt CARDS
    // ------------------------------------------------------------------------
    document.querySelectorAll(".js-tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const rx = (-py * 10).toFixed(2);
        const ry = (px * 10).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. STICKY PILL NAVBAR TRANSFORM + ACTIVE SECTION SCROLLSPY
  // --------------------------------------------------------------------------
  const navbar = document.getElementById("es-navbar");
  const navLinks = Array.from(document.querySelectorAll(".es-nav-link[data-spy]"));
  const spySections = ["es-hero", "choose-marketplace", "powerful-tools", "pricing", "faq"];

  function onScrollUpdateNav() {
    if (navbar) {
      navbar.classList.toggle("is-scrolled", window.scrollY > 36);
    }
    const homeView = document.getElementById("view-home");
    if (!homeView || !homeView.classList.contains("active")) return;

    let current = "es-hero";
    const mid = window.scrollY + 210;
    for (const id of spySections) {
      const sec = document.getElementById(id);
      if (sec && sec.offsetTop <= mid) current = id;
    }
    navLinks.forEach(lk => {
      lk.classList.toggle("is-active", lk.dataset.spy === current);
    });
  }
  window.addEventListener("scroll", onScrollUpdateNav, { passive: true });
  onScrollUpdateNav();

  // Mobile Drawer Menu Controls
  window.toggleEsMobileMenu = function (forceState) {
    const dr = document.getElementById("es-mobile-drawer");
    if (!dr) return;
    const open = (typeof forceState === "boolean") ? forceState : !dr.classList.contains("open");
    dr.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  // --------------------------------------------------------------------------
  // 5. SCROLL REVEAL OBSERVER (FADE-IN & SLIDE-UP)
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".es-reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in-view"));
  }

  // --------------------------------------------------------------------------
  // 6. "TRY THE WORKFLOW" INTERACTIVE SAMPLE SIMULATOR (CLEARLY MARKED SAMPLE!)
  // --------------------------------------------------------------------------
  const wfState = {
    marketplace: "flipkart",
    step: 1,
    skuSort: true,
    sepMulti: true,
    brandQr: true
  };

  const WF_DATA = {
    flipkart: {
      name: "Flipkart",
      accent: "#2563eb",
      badge: "E-KART • STD",
      singleSku: "HALDI-500G",
      multiSku: "COMBO-SPICE-4PK",
      multiQty: 3,
      extraNote: "Tax Invoice Removed • Clean 4×6 Thermal Crop"
    },
    amazon: {
      name: "Amazon",
      accent: "#ea580c",
      badge: "EASY SHIP • 3X SKU",
      singleSku: "RAJWADI-MASALA-1KG",
      multiSku: "ASSAM-TEA-500G",
      multiQty: 4,
      extraNote: "Tax Invoice Auto-Removed • 3X Big Bold SKU Box"
    },
    meesho: {
      name: "Meesho",
      accent: "#9333ea",
      badge: "VALMO • COURIER+SKU",
      singleSku: "DHANIYA-500G",
      multiSku: "MIRCHI-COMBO-2PK",
      multiQty: 2,
      extraNote: "Brand Logo + Follow Our Store QR Stamped"
    }
  };

  function renderWorkflowPreview() {
    const canvas = document.getElementById("es-wf-canvas");
    const statusBar = document.getElementById("es-wf-status");
    const realBtn = document.getElementById("es-wf-real-btn");
    if (!canvas) return;

    const d = WF_DATA[wfState.marketplace] || WF_DATA.flipkart;

    // Sync tab & step active classes
    document.querySelectorAll(".es-wf-tab").forEach(b => {
      b.classList.toggle("active", b.dataset.wfMp === wfState.marketplace);
    });
    document.querySelectorAll(".es-wf-step").forEach(s => {
      s.classList.toggle("active", Number(s.dataset.wfStep) === wfState.step);
    });
    const tSku = document.getElementById("wf-tog-sku");
    const tMulti = document.getElementById("wf-tog-multi");
    const tQr = document.getElementById("wf-tog-qr");
    if (tSku) tSku.classList.toggle("on", wfState.skuSort);
    if (tMulti) tMulti.classList.toggle("on", wfState.sepMulti);
    if (tQr) {
      tQr.classList.toggle("on", wfState.brandQr);
      tQr.style.display = wfState.marketplace === "meesho" ? "inline-flex" : "none";
    }
    if (realBtn) {
      realBtn.textContent = `⚡ Upload Real ${d.name} PDF Now`;
      realBtn.onclick = () => {
        if (typeof window.openView === "function") window.openView(wfState.marketplace);
      };
    }

    const stepLabels = {
      1: `STEP 01 — Sample ${d.name} A4 PDF loaded (Includes Shipping Label + Tax Invoice).`,
      2: `STEP 02 — Smart Processing: Auto-detecting exact label border & stripping Tax Invoice locally.`,
      3: `STEP 03 — ${wfState.skuSort ? "SKU Wise A-Z Sorting ACTIVE" : "Original Page Order"} · ${wfState.sepMulti ? "Splitting Single & Multi-QTY into 2 Separate PDFs" : "Combined Single PDF"}.`,
      4: `STEP 04 — Ready for 4×6 Thermal Printer! (${d.extraNote})`
    };
    if (statusBar) statusBar.textContent = stepLabels[wfState.step] || "";

    const qrStrip = (wfState.marketplace === "meesho" && wfState.brandQr && wfState.step >= 2)
      ? `<div style="margin-top:7px;padding:5px;border-top:1.5px solid #0f172a;display:flex;justify-content:space-between;align-items:center;font-size:0.65rem;font-weight:900;"><span>🏷️ YOUR LOGO</span><span>▣ FOLLOW QR</span></div>`
      : "";

    const amzBigSku = (sku, qty, isM) => (wfState.marketplace === "amazon" && wfState.step >= 2)
      ? `<div style="margin-top:7px;padding:6px;border:1.5px solid #0f172a;border-radius:6px;background:${isM ? "#fef3c7" : "#ecfdf5"};font-weight:900;font-size:0.74rem;color:${isM ? "#991b1b" : "#166534"};">SKU: ${sku}<br/>QTY: ${qty} ${isM ? "[MULTI]" : "[SINGLE]"}</div>`
      : `<div style="margin-top:7px;padding:5px 7px;border-radius:6px;background:${isM ? "#fef3c7" : "#f1f5f9"};font-size:0.72rem;font-weight:900;color:${isM ? "#991b1b" : "#0f172a"};">${sku} · QTY ${qty}</div>`;

    if (wfState.step === 1) {
      canvas.innerHTML = `
        <div class="es-wf-preview-card" style="width:240px;border-style:dashed;border-color:${d.accent};">
          <div style="display:flex;justify-content:space-between;font-size:0.68rem;font-weight:900;color:${d.accent};margin-bottom:6px;">
            <span>SAMPLE_RAW_A4.PDF</span><span>${d.name.toUpperCase()}</span>
          </div>
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:8px;margin-bottom:8px;">
            <div style="font-size:0.7rem;font-weight:900;">📦 Shipping Label (Top Half)</div>
            <div class="es-lbl-barcode" style="height:22px;margin:5px 0;"></div>
            <div style="font-size:0.66rem;color:#475569;">AWB + Buyer Address + SKU</div>
          </div>
          <div style="background:#fee2e2;border:1px dashed #ef4444;border-radius:6px;padding:8px;text-align:center;">
            <div style="font-size:0.68rem;font-weight:800;color:#b91c1c;">✂️ Tax Invoice (Bottom Half)</div>
            <div style="font-size:0.63rem;color:#991b1b;">Auto-removed in Step 02</div>
          </div>
        </div>`;
    } else if (wfState.step === 2) {
      canvas.innerHTML = `
        <div class="es-wf-preview-card" style="width:240px;position:relative;overflow:hidden;border-color:${d.accent};">
          <div class="es-pipe-scanline"></div>
          <div class="es-lbl-hdr" style="color:${d.accent};"><span>${d.badge}</span><span>CROPPING…</span></div>
          <div class="es-lbl-barcode"></div>
          ${amzBigSku(d.singleSku, 1, false)}
          ${qrStrip}
          <div style="margin-top:8px;font-size:0.68rem;font-weight:800;color:#15803d;text-align:center;">✓ 100% Local Browser Engine</div>
        </div>`;
    } else {
      const showTwo = wfState.sepMulti;
      const sortTag = wfState.skuSort ? "A→Z SKU Sorted" : "Original Order";
      canvas.innerHTML = `
        <div class="es-wf-preview-card">
          <div class="es-lbl-hdr" style="color:${d.accent};"><span>${showTwo ? "PDF #1 · SINGLE QTY" : "COMBINED PDF"}</span><span>4×6</span></div>
          <div class="es-lbl-barcode" style="height:24px;"></div>
          ${amzBigSku(d.singleSku, 1, false)}
          ${qrStrip}
          <div style="margin-top:7px;font-size:0.66rem;font-weight:800;color:#2563eb;">✓ ${sortTag}</div>
        </div>
        ${showTwo ? `
        <div class="es-wf-preview-card multi-card">
          <div class="es-lbl-hdr" style="color:#b91c1c;"><span>PDF #2 · MULTI-QTY</span><span>QTY ${d.multiQty}</span></div>
          <div class="es-lbl-barcode" style="height:24px;"></div>
          ${amzBigSku(d.multiSku, d.multiQty, true)}
          ${qrStrip}
          <div style="margin-top:7px;font-size:0.66rem;font-weight:800;color:#b91c1c;">⚠️ Highlighted for Zero Packing Error</div>
        </div>` : ""}`;
    }
  }

  window.esSetWfMarketplace = function (mp) { wfState.marketplace = mp; renderWorkflowPreview(); };
  window.esSetWfStep = function (st) { wfState.step = Number(st) || 1; renderWorkflowPreview(); };
  window.esToggleWfOpt = function (opt) {
    wfState[opt] = !wfState[opt];
    if (wfState.step < 3) wfState.step = 3;
    renderWorkflowPreview();
  };

  renderWorkflowPreview();

  // --------------------------------------------------------------------------
  // 7. HORIZONTAL DRAG-TO-SCROLL + CIRCULAR ARROWS FOR "POWERFUL TOOLS" RAIL
  // --------------------------------------------------------------------------
  const rail = document.getElementById("es-tools-rail");
  if (rail) {
    let down = false, startX = 0, scrollLeft = 0;
    rail.addEventListener("mousedown", e => {
      down = true; startX = e.pageX - rail.offsetLeft; scrollLeft = rail.scrollLeft;
    });
    window.addEventListener("mouseup", () => { down = false; });
    rail.addEventListener("mousemove", e => {
      if (!down) return;
      e.preventDefault();
      const x = e.pageX - rail.offsetLeft;
      rail.scrollLeft = scrollLeft - (x - startX) * 1.4;
    });
  }
  window.esScrollToolsRail = function (dir) {
    if (!rail) return;
    rail.scrollBy({ left: dir * 355, behavior: "smooth" });
  };

  // --------------------------------------------------------------------------
  // 8. LIVE AUTOMATION STATUS TICKER INSIDE "FEEL THE POWER OF AUTOMATION"
  // --------------------------------------------------------------------------
  const tickerEl = document.getElementById("es-auto-live-ticker");
  if (tickerEl) {
    const msgs = [
      "🟦 Flipkart PDF: Tax Invoice Stripped → Single & Multi-QTY Split Ready",
      "🟧 Amazon PDF: 3X Big Bold SKU & QTY Stamped on Every Label",
      "🟪 Meesho PDF: Courier + SKU Sorted + Brand Logo & Store QR Applied",
      "🖨️ Thermal Printer Ready: Crisp 4×6 Vector Output • Zero Server Upload"
    ];
    let ti = 0;
    setInterval(() => {
      ti = (ti + 1) % msgs.length;
      tickerEl.textContent = msgs[ti];
    }, 3200);
  }
})();
