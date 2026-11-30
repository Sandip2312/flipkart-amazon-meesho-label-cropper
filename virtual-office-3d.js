/* ============================================================================
 *  ECOM SANDIP — INTERACTIVE 3D VIRTUAL OFFICE & SMART WAREHOUSE (Three.js)
 *  Zero-cost, 100% static GitHub Pages compatible, lazy-loaded on demand.
 *  Features:
 *   - Scene 1: Security Guard opens Entrance Gate -> Walk under SANDIP ECOMM SANDIP board
 *   - Scene 2: Modern Reception Desk + Receptionist + 8 Interactive Departments
 *   - Guided Escort Mode: Receptionist walks ahead, knocks on Boss Cabin ("KNOCK KNOCK!")
 *   - Scenes 3-8: Flipkart, Amazon, Meesho, Custom Software Cabin, Pricing Room,
 *                 Live Warehouse (Barcode Picker + Packing LED Screen + Courier Scanners
 *                 + Flipkart/Amazon/Meesho Delivery Vans outside), Demo/Support & Final Exit
 *   - Controls: Mouse drag rotate, Wheel zoom, WASD/Arrows, 3D Click-to-Visit, Mobile Joystick
 * ============================================================================ */
(function () {
  "use strict";


  // ============================================================================
  //  FREE WEB SPEECH API VOICE ENGINE (RECEPTIONIST & DEPARTMENT VOICEOVER!)
  // ============================================================================
  let voiceEnabled = true;
  let voiceUnlocked = false;
  let pendingVoiceText = "";
  let selectedVoice = null;

  function pickPreferredVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    // Prefer warm Indian English female voice, then any en-IN, then clear English female
    return (
      voices.find(v => /en[-_]IN/i.test(v.lang) && /(heera|neerja|priya|aditi|raveena|female|google)/i.test(v.name)) ||
      voices.find(v => /en[-_]IN/i.test(v.lang)) ||
      voices.find(v => /en[-_](GB|US)/i.test(v.lang) && /(google|samantha|zira|aria|jenny|female)/i.test(v.name)) ||
      voices.find(v => /^en/i.test(v.lang)) ||
      voices[0]
    );
  }

  if ("speechSynthesis" in window) {
    try {
      selectedVoice = pickPreferredVoice();
      window.speechSynthesis.onvoiceschanged = () => { selectedVoice = pickPreferredVoice(); };
    } catch (e) {}
  }

  function updateVoiceBtnUI(isSpeaking) {
    const btn = document.getElementById("vo3d-voice-btn");
    if (!btn) return;
    if (!voiceEnabled) {
      btn.textContent = "🔇 Voice OFF";
      btn.style.background = "#fee2e2";
      btn.style.color = "#991b1b";
    } else if (isSpeaking) {
      btn.textContent = "🔊 Speaking…";
      btn.style.background = "#dcfce7";
      btn.style.color = "#166534";
    } else {
      btn.textContent = "🔊 Voice ON";
      btn.style.background = "rgba(255,255,255,0.95)";
      btn.style.color = "#0f172a";
    }
  }

  function stopVoice() {
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    updateVoiceBtnUI(false);
  }

  function speakText(text) {
    const clean = String(text || "").replace(/[⚡🟦🟧🟪👑💳🎧📦📊🏁🙏💬🚀↩️]/g, "").trim();
    if (!clean || !("speechSynthesis" in window)) return;
    pendingVoiceText = clean;
    if (!voiceEnabled) return;

    if (!voiceUnlocked) {
      const hint = document.getElementById("vo3d-voice-unlock");
      if (hint) hint.style.display = "inline-flex";
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(clean);
      if (!selectedVoice) selectedVoice = pickPreferredVoice();
      if (selectedVoice) utt.voice = selectedVoice;
      utt.lang = (selectedVoice && selectedVoice.lang) ? selectedVoice.lang : "en-IN";
      utt.rate = 0.98;
      utt.pitch = 1.06;
      utt.volume = 1.0;
      utt.onstart = () => updateVoiceBtnUI(true);
      utt.onend = () => updateVoiceBtnUI(false);
      utt.onerror = () => updateVoiceBtnUI(false);
      window.speechSynthesis.speak(utt);
    } catch (e) {}
  }

  function unlockVoiceOnGesture(replayPending) {
    if (voiceUnlocked) return;
    voiceUnlocked = true;
    const hint = document.getElementById("vo3d-voice-unlock");
    if (hint) hint.style.display = "none";
    if (replayPending && voiceEnabled && pendingVoiceText) {
      const msg = pendingVoiceText;
      pendingVoiceText = "";
      speakText(msg);
    }
  }

  function toggleVoiceMute() {
    voiceUnlocked = true;
    const hint = document.getElementById("vo3d-voice-unlock");
    if (hint) hint.style.display = "none";
    voiceEnabled = !voiceEnabled;
    if (!voiceEnabled) {
      stopVoice();
    } else {
      updateVoiceBtnUI(false);
      if (pendingVoiceText) speakText(pendingVoiceText);
      else speakText("Voice enabled! Welcome to Ecom Sandip Virtual Office.");
    }
  }

  function zoomCameraBy(delta) {
    camState.dist = Math.max(camState.minDist, Math.min(camState.maxDist, camState.dist + delta));
  }

  function isFullscreenMode() {
    const ov = document.getElementById("vo3d-overlay");
    return Boolean(ov && ov.classList.contains("is-fullscreen"));
  }

  let initialized = false;
  let running = false;
  let rafId = null;

  let scene, camera, renderer, clock;
  let playerChar, receptionistChar, guardChar, bossChar, pickerChar, packerChar;
  let courierChars = [];
  let ambientChars = [];
  let gateLeftPivot, gateRightPivot, bossDoorPivot;
  let gateOpenTarget = 0, gateOpenCur = 0;
  let bossDoorTarget = 0, bossDoorCur = 0;

  // Live Warehouse Animated Props
  let ledCanvas, ledCtx, ledTexture, ledCycleIdx = 0, ledTimer = 0;
  let scanBeams = [];
  let truckHazards = [];
  let floorArrows = [];
  let clickTargets = [];

  // Camera Orbit State (Third-Person Isometric Follow)
  const camState = {
    yaw: 0.58,
    pitch: 0.62,
    dist: 21,
    minDist: 10,
    maxDist: 38,
    targetX: 0,
    targetY: 1.2,
    targetZ: 22,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    pinchDist: 0
  };

  // Input State (Desktop WASD/Arrows + Mobile Virtual Joystick)
  const keys = {};
  const joy = { active: false, dx: 0, dy: 0, id: null, cx: 0, cy: 0 };

  // Character Navigation & Story State
  let currentScene = "intro";
  let playerPath = [];
  let playerArrivalCb = null;
  let recPath = [];
  let recArrivalCb = null;
  let knockTimer = 0;
  let activeDeptKey = "";
  let raycaster = null;
  let pointerVec = null;

  // Collision AABBs for Manual Movement (Walls, Desks, Racks — Doorways Open!)
  const colliders = [];
  function addCollider(minX, maxX, minZ, maxZ) {
    colliders.push({ minX, maxX, minZ, maxZ });
  }

  // Waypoint Graph for 100% Collision-Free Auto-Navigation Across All Departments
  const WAYPOINTS = {
    entrance_out: { x: 0, z: 25.0, y: 0.0, links: ["gate_mid"] },
    gate_mid:     { x: 0, z: 20.0, y: 0.0, links: ["entrance_out", "stairs_bot"] },
    stairs_bot:   { x: 0, z: 18.2, y: 0.0, links: ["gate_mid", "stairs_top"] },
    stairs_top:   { x: 0, z: 15.2, y: 0.45, links: ["stairs_bot", "reception", "support_hub"] },
    reception:    { x: 0, z: 12.2, y: 0.45, links: ["stairs_top", "lobby_left", "lobby_right", "support_hub"] },
    lobby_left:   { x: -3.4, z: 11.2, y: 0.45, links: ["reception", "hall_s"] },
    lobby_right:  { x: 3.4, z: 11.2, y: 0.45, links: ["reception", "hall_s", "support_hub"] },
    support_hub:  { x: 8.8, z: 11.5, y: 0.45, links: ["reception", "lobby_right", "stairs_top"] },

    hall_s:       { x: 0, z: 6.2, y: 0.45, links: ["lobby_left", "lobby_right", "hall_fk", "dock_entry"] },
    hall_fk:      { x: 0, z: 1.0, y: 0.45, links: ["hall_s", "fk_door", "hall_wh"] },
    fk_door:      { x: -4.2, z: 1.0, y: 0.45, links: ["hall_fk", "fk_room"] },
    fk_room:      { x: -8.2, z: 1.0, y: 0.45, links: ["fk_door"] },

    hall_wh:      { x: 0, z: -4.0, y: 0.45, links: ["hall_fk", "hall_amz", "wh_door"] },
    wh_door:      { x: 5.0, z: -4.0, y: 0.45, links: ["hall_wh", "wh_pack", "wh_wms", "dock_zone"] },
    wh_pack:      { x: 9.2, z: -4.0, y: 0.45, links: ["wh_door", "wh_wms", "dock_zone"] },
    wh_wms:       { x: 9.2, z: -13.5, y: 0.45, links: ["wh_door", "wh_pack"] },
    dock_entry:   { x: 5.0, z: 4.5, y: 0.45, links: ["hall_s", "dock_zone"] },
    dock_zone:    { x: 9.2, z: 4.5, y: 0.45, links: ["dock_entry", "wh_door", "wh_pack"] },

    hall_amz:     { x: 0, z: -8.0, y: 0.45, links: ["hall_wh", "amz_door", "hall_msh"] },
    amz_door:     { x: -4.2, z: -8.0, y: 0.45, links: ["hall_amz", "amz_room"] },
    amz_room:     { x: -8.2, z: -8.0, y: 0.45, links: ["amz_door"] },

    hall_msh:     { x: 0, z: -17.0, y: 0.45, links: ["hall_amz", "msh_door", "hall_n"] },
    msh_door:     { x: -4.2, z: -17.0, y: 0.45, links: ["hall_msh", "msh_room"] },
    msh_room:     { x: -8.2, z: -17.0, y: 0.45, links: ["msh_door"] },

    hall_n:       { x: 0, z: -19.2, y: 0.45, links: ["hall_msh", "boss_door", "pricing_door"] },
    boss_door:    { x: -5.5, z: -19.2, y: 0.45, links: ["hall_n", "boss_room"] },
    boss_room:    { x: -5.5, z: -23.0, y: 0.45, links: ["boss_door"] },
    pricing_door: { x: 6.0, z: -19.2, y: 0.45, links: ["hall_n", "pricing_room"] },
    pricing_room: { x: 6.0, z: -23.0, y: 0.45, links: ["pricing_door"] },

    rec_desk:     { x: 0, z: 8.4, y: 0.45, links: ["lobby_left", "lobby_right", "hall_s"] }
  };

  function getWaNumber() {
    try {
      if (window.SITE_CFG && window.SITE_CFG.whatsapp) {
        const clean = String(window.SITE_CFG.whatsapp).replace(/\D/g, "").slice(-10);
        if (clean.length === 10) return "91" + clean;
      }
    } catch (e) {}
    return "919724747690";
  }

  function makeWaUrl(msg) {
    return "https://wa.me/" + getWaNumber() + "?text=" + encodeURIComponent(msg);
  }

  function getExistingPricingPlans() {
    const defaults = [
      { badge: "PAY AS YOU GO", title: "Wallet Pack", price: "₹0.20 / label", desc: "Recharge ₹10–₹99,999 • No Expiry • All 3 Platforms" },
      { badge: "STANDARD", title: "1 Month Unlimited", price: "₹499", desc: "30 Days Unlimited • Flipkart + Amazon + Meesho + Bots" },
      { badge: "🎁 POPULAR (+15 DAYS FREE)", title: "6 Months Unlimited", price: "₹2,499", desc: "195 Days Validity • ~₹385/mo • Priority Support" },
      { badge: "🔥 BEST VALUE (+45 DAYS FREE)", title: "12 Months Unlimited", price: "₹4,499", desc: "410 Days Validity • ~₹330/mo • Best for 500–3K Orders" },
      { badge: "🛠️ TAILOR-MADE", title: "Custom Software", price: "Custom Quote", desc: "Apne warehouse, label format ya multi-account ke hisaab se build!" }
    ];
    try {
      if (window.SITE_CFG && Array.isArray(window.SITE_CFG.pricingCards) && window.SITE_CFG.pricingCards.length === 5) {
        return window.SITE_CFG.pricingCards;
      }
    } catch (e) {}
    return defaults;
  }

  // Exact Department Metadata Matching Sandip's Prompt Scenes 3–8!
  const DEPARTMENTS = {
    flipkart: {
      node: "fk_room",
      escortNode: "fk_door",
      label: "Flipkart Automation Department",
      badge: "🟦 FLIPKART AUTOMATION",
      color: "#2563eb",
      title: "Welcome to Flipkart Automation Department",
      voiceText: "Welcome to the Flipkart Automation Department! Here you get exact thermal label cropping, Flipkart Seller API automation, accept pack and dispatch, direct thermal printing, and cancelled F M barcode scanner.",
      subtitle: "High-speed Flipkart shipping label cropping, API order processing & thermal dispatch suite.",
      features: [
        "Exact Thermal Label Cropping",
        "Flipkart Seller API Automation",
        "Accept, Pack & Dispatch",
        "Automatic Label Download",
        "Direct Thermal Printing",
        "Cancelled FM Barcode Scanner",
        "Custom Billing App Development",
        "Custom App Development"
      ],
      primaryBtn: { text: "🚀 Explore Features", action: "open_tool", target: "flipkart" },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    amazon: {
      node: "amz_room",
      escortNode: "amz_door",
      label: "Amazon Automation Department",
      badge: "🟧 AMAZON AUTOMATION",
      color: "#ea580c",
      title: "Welcome to Amazon Automation Department",
      voiceText: "Welcome to the Amazon Automation Department! Enjoy instant Amazon label cropping, 3 X big bold S K U, one-click Easy Ship bot, and quantity-wise box size and weight rules.",
      subtitle: "Remove Tax Invoices automatically, print 3X Big Bold SKU & process 3,000+ Easy Ship orders fast.",
      features: [
        "API Order Process",
        "Instant Amazon Label Cropping",
        "3X Big Bold SKU",
        "1-Click Easy Ship Bot",
        "SKU-Wise Sorting",
        "QTY-Wise Box Size & Weight Rules",
        "Automatic Handover Slots",
        "High Speed Order Process"
      ],
      primaryBtn: { text: "🚀 Explore Features", action: "open_tool", target: "amazon" },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    meesho: {
      node: "msh_room",
      escortNode: "msh_door",
      label: "Meesho Automation Department",
      badge: "🟪 MEESHO AUTOMATION",
      color: "#9333ea",
      title: "Welcome to Meesho Automation Department",
      voiceText: "Welcome to the Meesho Automation Department! Crop 700 plus labels with courier-wise and S K U sorting, custom brand logo on labels, and Follow Our Store Q R code.",
      subtitle: "Ultra-fast Meesho cropping with Courier+SKU sorting, Brand Logo & Follow Our Store QR stickers.",
      features: [
        "700+ Labels Cropping",
        "Courier-Wise Sorting",
        "SKU-Wise Sorting",
        "Brand Logo on Labels",
        "Store QR Code",
        "1-Click Chrome Bot",
        "Auto-Watch Downloads"
      ],
      primaryBtn: { text: "🚀 Explore Features", action: "open_tool", target: "meesho" },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    custom: {
      node: "boss_room",
      escortNode: "boss_door",
      knockDoor: true,
      label: "Custom Software Cabin",
      badge: "👑 PREMIUM BOSS CABIN",
      color: "#d97706",
      title: "Need Custom Software for Your Business?",
      voiceText: "Welcome to the Custom Software Boss Cabin! Need custom label design, custom S K U rules, Excel and Tally reports, or custom automation bots? Click Contact Us on WhatsApp.",
      subtitle: "Hum customer ke warehouse aur exact business workflow ke hisaab se tailor-made app banate hain.",
      features: [
        "Custom Label Design",
        "Custom SKU & Box Rules",
        "Custom Excel & Tally Reports",
        "Custom Automation Bots",
        "Custom Business Software",
        "Custom App Build"
      ],
      primaryBtn: {
        text: "💬 CONTACT US FOR CUSTOM SOFTWARE",
        action: "whatsapp",
        msg: "Hello Sandip! Main aapke 3D Virtual Office ke Custom Software Cabin se aaya hoon. Mujhe apne business ke liye Custom Software banwana hai."
      },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    pricing: {
      node: "pricing_room",
      escortNode: "pricing_door",
      label: "Pricing & Plans Room",
      badge: "💳 PRICING & PLANS",
      color: "#008060",
      title: "Ecom Sandip — Existing Plans & Pricing",
      voiceText: "Welcome to the Pricing and Plans room! Choose from our pay-per-label wallet at 20 paise per label, 1 month at 499 rupees, 6 months at 2499 rupees, 12 months at 4499 rupees, or request a custom quote.",
      subtitle: "Website par rozana free crop karein (1x Guest / 3x Free Login) — aur Unlimited Desktop .EXE plans neeche dekhein:",
      isPricing: true,
      primaryBtn: {
        text: "💬 Activate Plan on WhatsApp",
        action: "whatsapp",
        msg: "Hello Sandip! Maine 3D Virtual Office me Pricing & Plans dekhe. Mujhe plan activate karwana hai."
      },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    support: {
      node: "support_hub",
      escortNode: "lobby_right",
      label: "Demo & Support Desk",
      badge: "🎧 DEMO & SUPPORT",
      color: "#16a34a",
      title: "Live Demo & Direct WhatsApp Support",
      voiceText: "Welcome to Demo and Support! Get a free Windows software trial, thermal printer setup, and direct WhatsApp support on 9 7 2 4 7 4 7 6 9 0.",
      subtitle: "Free Windows .EXE trial, AnyDesk setup assistance aur direct technical support.",
      features: [
        "Free Online Browser Tools (Zero Server PDF Upload)",
        "Windows .EXE Free Trial & Live Demo",
        "Free Thermal Printer Setup (TSC / TVS / Zebra / PL70e-BT)",
        "Auto Crash Screenshot Support on WhatsApp",
        "Direct WhatsApp Helpline: +91 9724747690",
        "Support Hours: 10:00 AM – 8:00 PM IST"
      ],
      primaryBtn: {
        text: "💬 GET FREE DEMO ON WHATSAPP",
        action: "whatsapp",
        msg: "Hello Sandip! Mujhe Ecom Sandip Software ka Free Demo aur setup details chahiye."
      },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    warehouse: {
      node: "wh_pack",
      escortNode: "wh_door",
      label: "Smart Warehouse & Dispatch Dock",
      badge: "📦 LIVE SMART WAREHOUSE",
      color: "#0284c7",
      title: "Welcome to Smart Warehouse & Packing Desk",
      voiceText: "Welcome to our Smart Warehouse! Watch our packing desk scan shipping labels while the live L E D screen shows exact items to pack, and Flipkart, Amazon, and Meesho delivery vans wait outside for loading.",
      subtitle: "Live LED-guided packing table, Ekart/Amazon/Meesho courier barcode scanning & waiting loading trucks!",
      features: [
        "Packing Table Barcode Scan -> Live LED Screen shows exact Item & QTY to pack",
        "Zero Wrong-Item Packing Mistakes on Busy Dispatch Desks",
        "Dedicated Flipkart (Ekart), Amazon & Meesho (Valmo) Courier Scan Counters",
        "Real-Time Handover Manifest & Duplicate Parcel Blocker",
        "Courier Vehicles Ready at Outdoor Loading Bay for Fast Dispatch",
        "Custom Warehouse Workflow Integration Available"
      ],
      primaryBtn: {
        text: "💬 Build This For My Warehouse",
        action: "whatsapp",
        msg: "Hello Sandip! Maine aapke 3D Virtual Office me Live Warehouse & LED Packing Station dekha. Mujhe apne warehouse ke liye yeh setup chahiye."
      },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    wms: {
      node: "wh_wms",
      escortNode: "wh_door",
      label: "WMS — Warehouse Management System",
      badge: "📊 WMS CONTROL ZONE",
      color: "#7c3aed",
      title: "WMS (Warehouse Management System)",
      voiceText: "Welcome to our Warehouse Management System zone! Pick products accurately with barcode rack scanning, bin location mapping, and live stock tracking.",
      subtitle: "Barcode-guided rack picking, live inventory accuracy & automated multi-marketplace dispatch.",
      features: [
        "Barcode Scan Based Product Picking from Storage Racks",
        "Bin / Rack Location Mapping (A-01 to C-06) on Picklists",
        "Live Stock Deduction & Low-Stock Alerts",
        "Single QTY & Multi-QTY Batch Picking Workflows",
        "Order-to-Label-to-Courier Full Traceability",
        "Custom WMS & Billing Integration for Your Brand"
      ],
      primaryBtn: {
        text: "💬 Request Custom WMS Demo",
        action: "whatsapp",
        msg: "Hello Sandip! Mujhe Ecom Sandip WMS (Warehouse Management System) ka live demo chahiye."
      },
      secondaryBtn: { text: "↩️ Back to Reception", action: "reception" }
    },
    exit: {
      node: "reception",
      escortNode: "reception",
      label: "Office Exit / Welcome Desk",
      badge: "🙏 THANK YOU FOR VISITING",
      color: "#4f46e5",
      title: "Thank You For Visiting Sandip E-Com Master Suite!",
      voiceText: "Thank you for visiting Sandip E-Com Master Suite! Let us automate your e-commerce business together. Click Get Free Demo or Contact Us on WhatsApp.",
      subtitle: "Let's Automate Your E-Commerce Business Together.",
      isExit: true
    }
  };

  // ============================================================================
  //  CANVAS TEXTURE GENERATORS (SIGNS, BRANDING, LIVE PACKING LED SCREEN)
  // ============================================================================
  function makeSignTexture(bgColor, borderColor, topText, subText, width = 512, height = 160, textColor = "#ffffff") {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, width - 10, height - 10);
    }
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (subText) {
      ctx.font = "bold " + Math.round(height * 0.28) + "px Segoe UI, Arial, sans-serif";
      ctx.fillText(topText, width / 2, height * 0.38);
      ctx.font = "600 " + Math.round(height * 0.17) + "px Segoe UI, Arial, sans-serif";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(subText, width / 2, height * 0.72);
    } else {
      ctx.font = "bold " + Math.round(height * 0.34) + "px Segoe UI, Arial, sans-serif";
      ctx.fillText(topText, width / 2, height * 0.52);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeFloorTileTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f2ece1";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#e2d9c8";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 0, 128, 128);
    ctx.strokeRect(0, 128, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeLiveLedScreenTexture() {
    ledCanvas = document.createElement("canvas");
    ledCanvas.width = 512;
    ledCanvas.height = 256;
    ledCtx = ledCanvas.getContext("2d");
    ledTexture = new THREE.CanvasTexture(ledCanvas);
    ledTexture.encoding = THREE.sRGBEncoding;
    updateLiveLedScreen(0);
    return ledTexture;
  }

  const LED_PACK_SAMPLES = [
    { plat: "FLIPKART • EKART", col: "#2563eb", label: "FMPP92847102", item: "2x Haldi Powder 500g", bin: "BIN A-04  •  QTY: 2 [MULTI]" },
    { plat: "AMAZON • EASY SHIP", col: "#ea580c", label: "AMZ-408-77319", item: "1x Rajwadi Garam Masala", bin: "BIN B-02  •  QTY: 1 [SINGLE]" },
    { plat: "MEESHO • VALMO", col: "#9333ea", label: "VL8821094412", item: "3x Assam CTC Tea 1KG", bin: "BIN C-01  •  QTY: 3 [MULTI]" },
    { plat: "FLIPKART • EKART", col: "#2563eb", label: "FMPP77310294", item: "1x Dhaniya + Mirchi Combo", bin: "BIN A-02  •  QTY: 1 [SINGLE]" }
  ];

  function updateLiveLedScreen(idx) {
    if (!ledCtx || !ledTexture) return;
    const item = LED_PACK_SAMPLES[idx % LED_PACK_SAMPLES.length];
    const ctx = ledCtx;
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = item.col;
    ctx.fillRect(0, 0, 512, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("LIVE PACKING LED  •  " + item.plat, 18, 34);

    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 22px monospace";
    ctx.fillText("✔ LABEL SCANNED: " + item.label, 18, 96);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 30px Segoe UI, Arial, sans-serif";
    ctx.fillText("PACK: " + item.item, 18, 152);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(16, 180, 480, 54);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 180, 480, 54);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    ctx.fillText("📍 " + item.bin, 32, 215);
    ledTexture.needsUpdate = true;
  }

  function makeFloatingPillSprite(text, bgColor = "#1f4d3a", textColor = "#ffffff", borderColor = "#ffffff") {
    const c = document.createElement("canvas");
    c.width = 320; c.height = 84;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 320, 84);
    const r = 34;
    ctx.beginPath();
    ctx.moveTo(14 + r, 10);
    ctx.lineTo(306 - r, 10);
    ctx.quadraticCurveTo(306, 10, 306, 10 + r);
    ctx.lineTo(306, 74 - r);
    ctx.quadraticCurveTo(306, 74, 306 - r, 74);
    ctx.lineTo(14 + r, 74);
    ctx.quadraticCurveTo(14, 74, 14, 74 - r);
    ctx.lineTo(14, 10 + r);
    ctx.quadraticCurveTo(14, 10, 14 + r, 10);
    ctx.closePath();
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = "bold 30px Segoe UI, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 160, 43);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(2.35, 0.62, 1);
    return spr;
  }

  // ============================================================================
  //  ARTICULATED 3D HUMAN CHARACTER BUILDER (SMOOTH WALKING ANIMATION!)
  // ============================================================================
  function createHumanCharacter(opts) {
    const group = new THREE.Group();
    const shirtCol = opts.shirt || 0x2563eb;
    const pantCol = opts.pants || 0x1e293b;
    const skinCol = opts.skin || 0xd99b72;
    const hairCol = opts.hair || 0x1a1412;

    const mShirt = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.6 });
    const mPant = new THREE.MeshStandardMaterial({ color: pantCol, roughness: 0.7 });
    const mSkin = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.55 });
    const mHair = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.8 });
    const mShoe = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });

    // Legs (pivoted at hip y = 0.82)
    const legL = new THREE.Group(); legL.position.set(-0.14, 0.82, 0);
    const legR = new THREE.Group(); legR.position.set(0.14, 0.82, 0);
    const legGeo = new THREE.BoxGeometry(0.18, 0.72, 0.20);
    const shoeGeo = new THREE.BoxGeometry(0.19, 0.11, 0.28);

    const meshLegL = new THREE.Mesh(legGeo, mPant); meshLegL.position.y = -0.36; meshLegL.castShadow = true;
    const shoeL = new THREE.Mesh(shoeGeo, mShoe); shoeL.position.set(0, -0.76, 0.04);
    legL.add(meshLegL, shoeL);

    const meshLegR = new THREE.Mesh(legGeo, mPant); meshLegR.position.y = -0.36; meshLegR.castShadow = true;
    const shoeR = new THREE.Mesh(shoeGeo, mShoe); shoeR.position.set(0, -0.76, 0.04);
    legR.add(meshLegR, shoeR);

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.64, 0.26), mShirt);
    torso.position.y = 1.14;
    torso.castShadow = true;

    // Optional Vest / Tie / Badge
    if (opts.tie) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: opts.tie }));
      tie.position.set(0, 1.18, 0.14);
      group.add(tie);
    }

    // Arms (pivoted at shoulder y = 1.40)
    const armL = new THREE.Group(); armL.position.set(-0.34, 1.40, 0);
    const armR = new THREE.Group(); armR.position.set(0.34, 1.40, 0);
    const armGeo = new THREE.BoxGeometry(0.14, 0.56, 0.15);
    const handGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);

    const meshArmL = new THREE.Mesh(armGeo, mShirt); meshArmL.position.y = -0.26; meshArmL.castShadow = true;
    const handL = new THREE.Mesh(handGeo, mSkin); handL.position.y = -0.56;
    armL.add(meshArmL, handL);

    const meshArmR = new THREE.Mesh(armGeo, mShirt); meshArmR.position.y = -0.26; meshArmR.castShadow = true;
    const handR = new THREE.Mesh(handGeo, mSkin); handR.position.y = -0.56;
    armR.add(meshArmR, handR);

    // Optional Handheld Barcode Scanner + Animated Red Laser Beam!
    let laserBeam = null;
    if (opts.scanner) {
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: 0x111827 }));
      gun.position.set(0, -0.54, 0.14);
      armR.add(gun);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75 });
      laserBeam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 1.2), beamMat);
      laserBeam.position.set(0, -0.52, 0.80);
      armR.add(laserBeam);
      armR.rotation.x = -1.05;
      scanBeams.push(laserBeam);
    }

    // Head + Hair
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), mSkin);
    head.position.y = 1.68;
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mHair);
    hair.position.y = 1.71;

    group.add(legL, legR, torso, armL, armR, head, hair);

    if (opts.tag) {
      const spr = makeFloatingPillSprite(opts.tag, opts.tagBg || "#1f4d3a", opts.tagFg || "#ffffff", opts.tagBorder || "#ffffff");
      spr.position.y = 2.42;
      group.add(spr);
      group.userData.tagSprite = spr;
    }

    if (opts.seated) {
      legL.rotation.x = -1.45;
      legR.rotation.x = -1.45;
      armL.rotation.x = -0.85;
      armR.rotation.x = -0.85;
      group.position.y -= 0.34;
    }

    group.userData.parts = { legL, legR, armL, armR, torso, head, laserBeam };
    group.userData.walkPhase = Math.random() * Math.PI * 2;
    return group;
  }

  function animateWalkingCharacter(charObj, isMoving, dt) {
    if (!charObj || !charObj.userData || !charObj.userData.parts) return;
    const p = charObj.userData.parts;
    if (isMoving) {
      charObj.userData.walkPhase += dt * 9.5;
      const s = Math.sin(charObj.userData.walkPhase);
      p.legL.rotation.x = s * 0.65;
      p.legR.rotation.x = -s * 0.65;
      p.armL.rotation.x = -s * 0.55;
      p.armR.rotation.x = s * 0.55;
      p.torso.position.y = 1.14 + Math.abs(Math.cos(charObj.userData.walkPhase)) * 0.04;
    } else {
      p.legL.rotation.x *= 0.82;
      p.legR.rotation.x *= 0.82;
      p.armL.rotation.x *= 0.82;
      if (!p.laserBeam) p.armR.rotation.x *= 0.82;
      p.torso.position.y = 1.14;
    }
  }

  // ============================================================================
  //  OFFICE FURNITURE, PLANTS, RACKS & COURIER DELIVERY TRUCKS BUILDERS
  // ============================================================================
  function createPottedPlant(x, y, z, scale = 1) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.24 * scale, 0.55 * scale, 10),
      new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.7 })
    );
    pot.position.y = 0.28 * scale; pot.castShadow = true;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05 * scale, 0.06 * scale, 0.7 * scale, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c4033 })
    );
    stem.position.y = 0.75 * scale;
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.75 });
    const l1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 * scale, 1), leafMat);
    l1.position.set(0, 1.25 * scale, 0); l1.castShadow = true;
    const l2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * scale, 1), new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.75 }));
    l2.position.set(0.22 * scale, 1.05 * scale, 0.14 * scale);
    const l3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * scale, 1), leafMat);
    l3.position.set(-0.20 * scale, 1.12 * scale, -0.15 * scale);
    g.add(pot, stem, l1, l2, l3);
    g.position.set(x, y, z);
    return g;
  }

  function createWorkstation(x, y, z, rotY, accentCol, screenTitle, withWorker, workerShirt) {
    const g = new THREE.Group();
    const mWood = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.65 });
    const mLeg = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5 });

    // Desk Top + Legs
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.10, 1.15), mWood);
    top.position.y = 0.78; top.castShadow = true; top.receiveShadow = true;
    const lL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 1.0), mLeg); lL.position.set(-1.1, 0.38, 0);
    const lR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 1.0), mLeg); lR.position.set(1.1, 0.38, 0);

    // Monitor + Glowing Screen
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.25, 0.12), mLeg); stand.position.set(0, 0.94, -0.22);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.06), mLeg); mon.position.set(0, 1.24, -0.22);
    const scrMat = new THREE.MeshBasicMaterial({ map: makeSignTexture("#0f172a", accentCol, screenTitle, "LIVE AUTOMATION", 256, 140) });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.48), scrMat);
    scr.position.set(0, 1.24, -0.185);

    // Keyboard & Thermal Printer
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.20), mLeg); kb.position.set(0, 0.84, 0.14);
    const printer = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.32), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    printer.position.set(0.82, 0.94, -0.05);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    paper.position.set(0.82, 0.96, 0.18);

    // Office Chair
    const chMat = new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), chMat); seat.position.set(0, 0.48, 0.72);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.08), chMat); back.position.set(0, 0.80, 0.98);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.26, 0.46, 8), mLeg); base.position.set(0, 0.23, 0.72);

    g.add(top, lL, lR, stand, mon, scr, kb, printer, paper, seat, back, base);

    if (withWorker) {
      const emp = createHumanCharacter({ shirt: workerShirt || accentCol, pants: 0x1e293b, seated: true });
      emp.position.set(0, 0.35, 0.68);
      emp.rotation.y = Math.PI;
      g.add(emp);
    }

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    return g;
  }

  function createStorageRack(x, y, z) {
    const g = new THREE.Group();
    const mPost = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.3, roughness: 0.5 });
    const mBeam = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
    const boxCols = [0xd4a373, 0xc99665, 0xe0b589, 0xbc8a5f];

    // 4 Corner Posts
    [[-1.8, -0.6], [1.8, -0.6], [-1.8, 0.6], [1.8, 0.6]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 4.2, 0.10), mPost);
      post.position.set(px, 2.1, pz); post.castShadow = true;
      g.add(post);
    });

    // 3 Shelf Levels with Stacked SKU Cartons
    [0.9, 2.2, 3.5].forEach((sy, lvl) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.09, 1.25), mBeam);
      shelf.position.y = sy;
      g.add(shelf);
      for (let b = -1.25; b <= 1.25; b += 0.82) {
        const bh = 0.58 + ((lvl + Math.round(b * 2)) % 2) * 0.16;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, bh, 0.86),
          new THREE.MeshStandardMaterial({ color: boxCols[(Math.abs(Math.round(b * 3)) + lvl) % boxCols.length], roughness: 0.85 })
        );
        box.position.set(b, sy + bh / 2 + 0.05, 0);
        box.castShadow = true;
        // White shipping barcode sticker on front of carton
        const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        lbl.position.set(0, 0.04, 0.435);
        box.add(lbl);
        g.add(box);
      }
    });

    g.position.set(x, y, z);
    return g;
  }

  function createDeliveryTruck(x, y, z, brandName, subName, primaryHex, accentHex) {
    const g = new THREE.Group();
    const mBody = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.45, metalness: 0.15 });
    const mCab = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const mDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const mGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.5 });

    // Cargo Box (Faces West toward Dock, Cab faces East)
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.35, 2.2), mBody);
    cargo.position.set(-0.7, 1.65, 0); cargo.castShadow = true;
    g.add(cargo);

    // Side Brand Signboards on Both Sides of Cargo Box
    const brandTex = makeSignTexture(primaryHex, accentHex, brandName, subName, 512, 220);
    const sideMat = new THREE.MeshBasicMaterial({ map: brandTex });
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.75), sideMat);
    s1.position.set(-0.7, 1.70, 1.11);
    const s2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.75), sideMat);
    s2.position.set(-0.7, 1.70, -1.11); s2.rotation.y = Math.PI;
    g.add(s1, s2);

    // Truck Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.85, 2.1), mCab);
    cab.position.set(2.42, 1.40, 0); cab.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 1.86), mGlass);
    windshield.position.set(3.26, 1.72, 0);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 2.16), mDark);
    bumper.position.set(3.32, 0.64, 0);
    g.add(cab, windshield, bumper);

    // 4 Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.32, 14);
    [[-1.8, 1.05], [-1.8, -1.05], [2.4, 1.05], [2.4, -1.05]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, mDark);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.45, wz);
      g.add(w);
    });

    // Blinking Amber Hazard Lights (Loading Wait Indicator!)
    const hMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [[-2.92, 0.85], [-2.92, -0.85], [3.32, 0.85], [3.32, -0.85]].forEach(([hx, hz]) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.20), hMat.clone());
      hl.position.set(hx, 0.82, hz);
      g.add(hl);
      truckHazards.push(hl);
    });

    // Stacked Parcels Ready on Rear Dock Tailgate
    for (let k = 0; k < 2; k++) {
      const pBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.55, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.85 })
      );
      pBox.position.set(-3.35, 0.28 + k * 0.56, (k === 0 ? -0.35 : 0.35));
      g.add(pBox);
    }

    g.position.set(x, y, z);
    return g;
  }

  function createGlassPartition(x1, z1, x2, z2, yBase, height = 3.1) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const g = new THREE.Group();

    // Solid clean bottom half-wall (0.9m) + Clear tinted Glass upper half + Black Mullions!
    const lowWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.88, len),
      new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.7 })
    );
    lowWall.position.y = 0.44; lowWall.castShadow = true; lowWall.receiveShadow = true;

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, height - 0.96, len - 0.08),
      new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.1 })
    );
    glass.position.y = 0.88 + (height - 0.96) / 2;

    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.09, len),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    topRail.position.y = height;

    const postGeo = new THREE.BoxGeometry(0.10, height, 0.10);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const p1 = new THREE.Mesh(postGeo, postMat); p1.position.set(0, height / 2, -len / 2);
    const p2 = new THREE.Mesh(postGeo, postMat); p2.position.set(0, height / 2, len / 2);

    g.add(lowWall, glass, topRail, p1, p2);
    g.position.set((x1 + x2) / 2, yBase, (z1 + z2) / 2);
    g.rotation.y = angle;

    addCollider(Math.min(x1, x2) - 0.35, Math.max(x1, x2) + 0.35, Math.min(z1, z2) - 0.35, Math.max(z1, z2) + 0.35);
    return g;
  }

  function createDepartmentSign(x, y, z, rotY, bgCol, borderCol, title, sub, deptKey) {
    const g = new THREE.Group();
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.05, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(3.68, 0.94),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(bgCol, borderCol, title, sub, 512, 140) })
    );
    face.position.z = 0.065;
    const back = face.clone();
    back.position.z = -0.065; back.rotation.y = Math.PI;
    g.add(board, face, back);
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    if (deptKey) {
      board.userData.deptKey = deptKey;
      face.userData.deptKey = deptKey;
      clickTargets.push(board, face);
    }
    return g;
  }

  function addFloorClickPad(x, y, z, w, d, colorHex, deptKey) {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.16 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, y + 0.015, z);
    pad.userData.deptKey = deptKey;
    clickTargets.push(pad);
    scene.add(pad);
  }

  // ============================================================================
  //  BUILD COMPLETE 3D E-COMMERCE CORPORATE OFFICE + SMART WAREHOUSE WORLD
  // ============================================================================
  function buildVirtualOfficeScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdce7f3);
    scene.fog = new THREE.Fog(0xdce7f3, 55, 115);

    // Bright Sunlit Daylight Lighting (Warm Modern Corporate Aesthetic like Reference Video!)
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcabca6, 0.92);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffaf0, 0.88);
    sun.position.set(22, 38, 26);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 95;
    const sc = 36;
    sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xbae6fd, 0.35);
    fill.position.set(-20, 20, -18);
    scene.add(fill);

    // 1. EXTERIOR GROUNDS, ROAD & LOADING BAY
    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 120),
      new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.95 })
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    scene.add(lawn);

    // South Street Road
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 7.5),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    road.rotation.x = -Math.PI / 2; road.position.set(4, 0.01, 28.5);
    scene.add(road);
    for (let rx = -30; rx <= 38; rx += 5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.22), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      dash.rotation.x = -Math.PI / 2; dash.position.set(rx, 0.02, 28.5);
      scene.add(dash);
    }

    // East Outdoor Courier Loading Apron (Asphalt)
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 30),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
    );
    apron.rotation.x = -Math.PI / 2; apron.position.set(27.5, 0.01, -4);
    scene.add(apron);

    // 2. MAIN OFFICE + WAREHOUSE ELEVATED FLOOR SLAB (y = 0.45)
    const floorTex = makeFloorTileTexture();
    const officeFloor = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.45, 45),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 })
    );
    officeFloor.position.set(-5.5, 0.225, -6.5);
    officeFloor.receiveShadow = true;
    scene.add(officeFloor);

    // Warehouse Concrete Slab (East Wing)
    const whFloor = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 0.45, 35),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
    );
    whFloor.position.set(13.8, 0.225, -5.5);
    whFloor.receiveShadow = true;
    scene.add(whFloor);

    // Wide White Entrance Stairs (z = 15.8 to 18.4)
    for (let st = 0; st < 3; st++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 0.15, 0.95),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
      );
      step.position.set(0, 0.075 + st * 0.145, 18.2 - st * 0.90);
      step.receiveShadow = true;
      scene.add(step);
    }

    // 3. ENTRANCE GATE, SECURITY CABIN & BIG "SANDIP ECOMM SANDIP" BOARD
    const mWall = new THREE.MeshStandardMaterial({ color: 0xf5f2eb, roughness: 0.75 });
    const mSage = new THREE.MeshStandardMaterial({ color: 0x1f5f5b, roughness: 0.55 });

    // Left Front Entrance Wall with Big "SANDIP ECOMM SANDIP" Signboard
    const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 0.45), mWall);
    frontWallL.position.set(-8.5, 1.1, 21.0); frontWallL.castShadow = true;
    scene.add(frontWallL);
    const leftBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.35),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("#1f5f5b", "#38bdf8", "SANDIP ECOMM SANDIP", "E-COMMERCE AUTOMATION HQ", 640, 160) })
    );
    leftBoard.position.set(-8.5, 1.25, 21.24);
    scene.add(leftBoard);

    // Overhead Entrance Arch Board: "SANDIP ECOMM SANDIP" (Prominent Center Entrance!)
    const archPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), mSage);
    archPillarL.position.set(-4.6, 2.3, 15.8);
    const archPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), mSage);
    archPillarR.position.set(4.6, 2.3, 15.8);
    const mainArchBoard = new THREE.Mesh(
      new THREE.BoxGeometry(9.8, 1.45, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x134e4a, roughness: 0.45 })
    );
    mainArchBoard.position.set(0, 4.75, 15.8); mainArchBoard.castShadow = true;
    const archFront = new THREE.Mesh(
      new THREE.PlaneGeometry(9.4, 1.25),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("#1f5f5b", "#fde047", "SANDIP ECOMM SANDIP", "FLIPKART • AMAZON • MEESHO • WMS", 768, 140) })
    );
    archFront.position.set(0, 4.75, 16.0);
    scene.add(archPillarL, archPillarR, mainArchBoard, archFront);

    // Security Cabin (Right of Entrance Gate, just like reference video!)
    const secBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.7, 3.2), mWall);
    secBody.position.set(5.6, 1.35, 21.2); secBody.castShadow = true;
    const secRoof = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.35, 3.7), mSage);
    secRoof.position.set(5.6, 2.85, 21.2); secRoof.castShadow = true;
    const secWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 }));
    secWin.position.set(5.6, 1.65, 22.82);
    const secSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.55),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("#14532d", "#86efac", "SECURITY", "", 256, 70) })
    );
    secSign.position.set(5.6, 2.45, 22.85);
    scene.add(secBody, secRoof, secWin, secSign);

    // Animated Swinging Double Entrance Gate (Dark Green Metal Bars)
    const mGate = new THREE.MeshStandardMaterial({ color: 0x1b4332, metalness: 0.4, roughness: 0.4 });
    gateLeftPivot = new THREE.Group(); gateLeftPivot.position.set(-2.9, 0, 21.0);
    const gFrameL = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.65, 0.10), mGate);
    gFrameL.position.set(1.42, 0.9, 0);
    gateLeftPivot.add(gFrameL);
    scene.add(gateLeftPivot);

    gateRightPivot = new THREE.Group(); gateRightPivot.position.set(2.9, 0, 21.0);
    const gFrameR = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.65, 0.10), mGate);
    gFrameR.position.set(-1.42, 0.9, 0);
    gateRightPivot.add(gFrameR);
    scene.add(gateRightPivot);

    // Security Guard Character standing by the Gate!
    guardChar = createHumanCharacter({ shirt: 0x0f172a, pants: 0x1e293b, tag: "SECURITY", tagBg: "#111827", tagFg: "#fde047" });
    guardChar.position.set(3.2, 0, 21.8);
    guardChar.rotation.y = -0.6;
    scene.add(guardChar);

    // 4. FLOOR WALKWAY PATHS & DIRECTION INDICATORS
    const mPath = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.20 });
    const mainWalk = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 32), mPath);
    mainWalk.rotation.x = -Math.PI / 2; mainWalk.position.set(0, 0.465, -3.5);
    scene.add(mainWalk);

    // Directional Floor Chevrons along Main Corridor
    const chevronGeo = new THREE.ConeGeometry(0.32, 0.65, 3);
    const chevronMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.65 });
    [-16, -12, -8, -4, 0, 4].forEach(cz => {
      const ch = new THREE.Mesh(chevronGeo, chevronMat.clone());
      ch.rotation.x = -Math.PI / 2;
      ch.position.set(0, 0.475, cz);
      scene.add(ch);
      floorArrows.push(ch);
    });

    // 5. RECEPTION DESK (Fluted Oak Style matching Reference Video!)
    const recGroup = new THREE.Group();
    const recBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.05, 1.15), new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.65 }));
    recBase.position.y = 0.525; recBase.castShadow = true; recBase.receiveShadow = true;
    const recTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.10, 1.32), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    recTop.position.y = 1.08;
    const recSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.48),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("#1f5f5b", "#fde047", "RECEPTION", "", 320, 80) })
    );
    recSign.position.set(0, 0.56, 0.585);
    // Reception PC Monitor
    const recMon = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.44, 0.06), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    recMon.position.set(-1.2, 1.35, 0);
    recGroup.add(recBase, recTop, recSign, recMon);
    recGroup.position.set(0, 0.45, 9.8);
    scene.add(recGroup);
    addCollider(-2.5, 2.5, 9.0, 10.6);

    // Receptionist Character (Stands up & escorts visitor on department selection!)
    receptionistChar = createHumanCharacter({
      shirt: 0x0f172a, pants: 0x1e293b, tie: 0x38bdf8,
      tag: "RECEPTIONIST", tagBg: "#ffffff", tagFg: "#0f172a", tagBorder: "#1f5f5b"
    });
    receptionistChar.position.set(0, 0.45, 8.5);
    scene.add(receptionistChar);

    // Lobby Waiting Sofa + Plants
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 3.2), new THREE.MeshStandardMaterial({ color: 0x1f5f5b, roughness: 0.8 }));
    sofa.position.set(-7.5, 0.78, 11.2); sofa.castShadow = true;
    scene.add(sofa);
    addCollider(-8.2, -6.8, 9.5, 12.8);

    // Demo & Support Desk (East Lobby)
    scene.add(createWorkstation(9.8, 0.45, 10.2, Math.PI, 0x16a34a, "WHATSAPP DEMO", true, 0x15803d));
    scene.add(createDepartmentSign(9.8, 3.3, 9.2, 0, "#15803d", "#86efac", "DEMO & SUPPORT", "WHATSAPP: +91 9724747690", "support"));
    addFloorClickPad(9.2, 0.45, 11.2, 4.2, 3.5, 0x22c55e, "support");

    // 6. OUTER BACK & SIDE ARCHITECTURAL WALLS (Low cutaway so Isometric Camera sees everything clearly!)
    const mExt = new THREE.MeshStandardMaterial({ color: 0xefeae0, roughness: 0.8 });
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 44.5), mExt);
    westWall.position.set(-17.3, 2.25, -6.5); westWall.receiveShadow = true;
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(39.0, 3.6, 0.4), mExt);
    northWall.position.set(2.0, 2.25, -28.6); northWall.receiveShadow = true;
    scene.add(westWall, northWall);
    addCollider(-17.8, -16.8, -29, 16);
    addCollider(-17.5, 22, -29.2, -28.2);

    // 7. WEST WING: FLIPKART, AMAZON & MEESHO GLASS DEPARTMENTS
    // Flipkart Department (z: -3.5 to +5.5)
    scene.add(createGlassPartition(-17.0, 5.5, -5.5, 5.5, 0.45));
    scene.add(createGlassPartition(-17.0, -3.5, -5.5, -3.5, 0.45));
    scene.add(createGlassPartition(-5.5, 5.5, -5.5, 2.6, 0.45));
    scene.add(createGlassPartition(-5.5, -0.6, -5.5, -3.5, 0.45));
    scene.add(createWorkstation(-12.5, 0.45, 2.8, Math.PI / 2, 0x2563eb, "FLIPKART API", true, 0x1d4ed8));
    scene.add(createWorkstation(-12.5, 0.45, -0.8, Math.PI / 2, 0xeab308, "LABEL CROPPER", true, 0x2563eb));
    scene.add(createDepartmentSign(-11.2, 3.7, 1.0, Math.PI / 2, "#1d4ed8", "#facc15", "FLIPKART AUTOMATION", "API • THERMAL CROP • FM SCAN", "flipkart"));
    addFloorClickPad(-11.2, 0.45, 1.0, 10.6, 8.2, 0x2563eb, "flipkart");

    // Amazon Department (z: -12.5 to -3.5)
    scene.add(createGlassPartition(-17.0, -12.5, -5.5, -12.5, 0.45));
    scene.add(createGlassPartition(-5.5, -3.5, -5.5, -6.4, 0.45));
    scene.add(createGlassPartition(-5.5, -9.6, -5.5, -12.5, 0.45));
    scene.add(createWorkstation(-12.5, 0.45, -6.2, Math.PI / 2, 0xea580c, "EASY SHIP BOT", true, 0xc2410c));
    scene.add(createWorkstation(-12.5, 0.45, -9.8, Math.PI / 2, 0xf59e0b, "3X BIG BOLD SKU", true, 0xea580c));
    scene.add(createDepartmentSign(-11.2, 3.7, -8.0, Math.PI / 2, "#c2410c", "#fde047", "AMAZON AUTOMATION", "3X SKU • EASY SHIP 3K+ BOT", "amazon"));
    addFloorClickPad(-11.2, 0.45, -8.0, 10.6, 8.2, 0xea580c, "amazon");

    // Meesho Department (z: -21.0 to -12.5)
    scene.add(createGlassPartition(-17.0, -21.0, -5.5, -21.0, 0.45));
    scene.add(createGlassPartition(-5.5, -12.5, -5.5, -15.4, 0.45));
    scene.add(createGlassPartition(-5.5, -18.6, -5.5, -21.0, 0.45));
    scene.add(createWorkstation(-12.5, 0.45, -15.2, Math.PI / 2, 0x9333ea, "MEESHO QR+LOGO", true, 0x7e22ce));
    scene.add(createWorkstation(-12.5, 0.45, -18.6, Math.PI / 2, 0xdb2777, "COURIER+SKU SORT", true, 0xbe185d));
    scene.add(createDepartmentSign(-11.2, 3.7, -17.0, Math.PI / 2, "#7e22ce", "#f472b6", "MEESHO AUTOMATION", "700+ CROP • LOGO & STORE QR", "meesho"));
    addFloorClickPad(-11.2, 0.45, -17.0, 10.6, 7.8, 0x9333ea, "meesho");

    // 8. NORTH WING: PREMIUM BOSS CABIN (CUSTOM SOFTWARE) + PRICING ROOM
    // Boss Cabin Glass Front (x: -13 to -0.5, z: -21) with Swinging Glass Door at x = -5.5
    scene.add(createGlassPartition(-13.0, -21.0, -6.9, -21.0, 0.45));
    scene.add(createGlassPartition(-4.1, -21.0, -0.5, -21.0, 0.45));
    scene.add(createGlassPartition(-0.5, -21.0, -0.5, -28.4, 0.45));

    // Animated Swinging Boss Cabin Glass Door
    bossDoorPivot = new THREE.Group();
    bossDoorPivot.position.set(-6.9, 0.45, -21.0);
    const bDoorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 2.95, 0.08),
      new THREE.MeshPhysicalMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.38, roughness: 0.1 })
    );
    bDoorMesh.position.set(1.35, 1.48, 0);
    const bHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.18), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6 }));
    bHandle.position.set(2.45, 1.35, 0);
    bossDoorPivot.add(bDoorMesh, bHandle);
    scene.add(bossDoorPivot);

    // Boss Executive Desk + Founder Character Inside
    const bossDesk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.90, 1.5), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 }));
    bossDesk.position.set(-6.5, 0.90, -25.4); bossDesk.castShadow = true;
    scene.add(bossDesk);
    bossChar = createHumanCharacter({
      shirt: 0x1e293b, pants: 0x0f172a, tie: 0xf59e0b, seated: true,
      tag: "SANDIP (BOSS)", tagBg: "#b45309", tagFg: "#ffffff", tagBorder: "#fde047"
    });
    bossChar.position.set(-6.5, 0.80, -26.5);
    scene.add(bossChar);
    scene.add(createDepartmentSign(-5.5, 3.85, -21.0, 0, "#92400e", "#fde047", "CUSTOM SOFTWARE CABIN", "TAILOR-MADE APPS & BOTS", "custom"));
    addFloorClickPad(-6.5, 0.45, -24.5, 11.2, 6.8, 0xf59e0b, "custom");

    // Pricing & Plans Room (x: +0.5 to +12.5, z: -28.4 to -21.0)
    scene.add(createGlassPartition(0.5, -21.0, 4.5, -21.0, 0.45));
    scene.add(createGlassPartition(7.5, -21.0, 12.5, -21.0, 0.45));
    scene.add(createGlassPartition(12.5, -21.0, 12.5, -28.4, 0.45));
    const confTable = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.82, 2.0), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    confTable.position.set(6.5, 0.86, -24.8); confTable.castShadow = true;
    scene.add(confTable);
    // Live Pricing Wall Display Board inside Pricing Room
    const prBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 2.3),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("#064e3b", "#34d399", "₹0.20/LBL • ₹499/MO • ₹2,499/6M • ₹4,499/YR", "ALL 3 PLATFORMS + CUSTOM QUOTE", 768, 220) })
    );
    prBoard.position.set(6.5, 2.35, -28.3);
    scene.add(prBoard);
    scene.add(createDepartmentSign(6.0, 3.85, -21.0, 0, "#008060", "#6ee7b7", "PRICING & PLANS", "WALLET • 1M • 6M • 12M • CUSTOM", "pricing"));
    addFloorClickPad(6.5, 0.45, -24.5, 11.2, 6.8, 0x10b981, "pricing");

    // 9. EAST WING: LIVE SMART WAREHOUSE, WMS RACKS, PACKING LED & COURIER DISPATCH!
    // Glass Viewing Wall separating Corporate Corridor from Warehouse (openings at z=-4 and z=+4.5)
    scene.add(createGlassPartition(6.0, -18.5, 6.0, -5.8, 0.45));
    scene.add(createGlassPartition(6.0, -2.2, 6.0, 2.8, 0.45));
    scene.add(createGlassPartition(6.0, 6.2, 6.0, 8.2, 0.45));

    // A) WMS HIGH-BAY STORAGE RACKS + ANIMATED BARCODE PICKER
    scene.add(createStorageRack(15.2, 0.45, -17.2));
    scene.add(createStorageRack(15.2, 0.45, -12.6));
    addCollider(13.1, 17.3, -18.0, -16.4);
    addCollider(13.1, 17.3, -13.4, -11.8);
    scene.add(createDepartmentSign(13.0, 4.3, -14.8, -Math.PI / 2, "#6d28d9", "#c4b5fd", "WMS BARCODE ZONE", "RACK PICKING & LIVE STOCK", "wms"));
    addFloorClickPad(11.5, 0.45, -14.8, 5.5, 6.5, 0x7c3aed, "wms");

    pickerChar = createHumanCharacter({
      shirt: 0xf59e0b, pants: 0x1e293b, scanner: true,
      tag: "WMS PICKER", tagBg: "#6d28d9", tagFg: "#ffffff"
    });
    pickerChar.position.set(12.2, 0.45, -14.8);
    pickerChar.rotation.y = Math.PI / 2;
    scene.add(pickerChar);

    // B) SMART PACKING TABLE + PACKING EMPLOYEE + LIVE LED DISPLAY SCREEN!
    const packTable = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.92, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 })
    );
    packTable.position.set(14.5, 0.91, -4.2); packTable.castShadow = true; packTable.receiveShadow = true;
    scene.add(packTable);
    addCollider(12.2, 16.8, -5.2, -3.2);

    // Parcel being scanned on Packing Table + Shipping Label
    const curParcel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.50, 0.65), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    curParcel.position.set(14.4, 1.62, -4.2);
    const curLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    curLbl.rotation.x = -Math.PI / 2; curLbl.position.set(14.4, 1.88, -4.2);
    scene.add(curParcel, curLbl);

    // HUGE Glowing LED Screen Mounted Right in Front of the Packing Employee!
    const ledStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 0.18), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    ledStand.position.set(15.6, 1.95, -4.2);
    const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 3.6), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    ledFrame.position.set(15.6, 2.95, -4.2);
    const ledFaceMat = new THREE.MeshBasicMaterial({ map: makeLiveLedScreenTexture() });
    const ledFaceWest = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 1.78), ledFaceMat);
    ledFaceWest.position.set(15.52, 2.95, -4.2); ledFaceWest.rotation.y = -Math.PI / 2;
    const ledFaceSouth = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 1.78), ledFaceMat);
    ledFaceSouth.position.set(15.68, 2.95, -4.2); ledFaceSouth.rotation.y = Math.PI / 2;
    scene.add(ledStand, ledFrame, ledFaceWest, ledFaceSouth);

    // Packing Employee Character scanning label & looking at the LED screen!
    packerChar = createHumanCharacter({
      shirt: 0x0284c7, pants: 0x0f172a, scanner: true,
      tag: "PACKING LED SCAN", tagBg: "#0284c7", tagFg: "#ffffff"
    });
    packerChar.position.set(12.6, 0.45, -4.2);
    packerChar.rotation.y = Math.PI / 2;
    scene.add(packerChar);
    scene.add(createDepartmentSign(13.0, 4.5, -4.2, -Math.PI / 2, "#0369a1", "#38bdf8", "SMART PACKING DESK", "SCAN LABEL -> LED SHOWS ITEM", "warehouse"));
    addFloorClickPad(11.5, 0.45, -4.2, 5.5, 6.2, 0x0ea5e9, "warehouse");

    // C) MULTI-COURIER PARCEL SCANNING COUNTERS (FLIPKART EKART, AMAZON, MEESHO VALMO)
    const courierDefs = [
      { name: "EKART SCAN", col: 0x2563eb, hex: "#1d4ed8", z: 5.5 },
      { name: "AMAZON SCAN", col: 0xea580c, hex: "#c2410c", z: 2.2 },
      { name: "VALMO SCAN", col: 0x9333ea, hex: "#7e22ce", z: -0.6 }
    ];
    courierDefs.forEach(cd => {
      const cDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.88, 2.1), new THREE.MeshStandardMaterial({ color: cd.col, roughness: 0.6 }));
      cDesk.position.set(17.8, 0.89, cd.z); cDesk.castShadow = true;
      const cBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.62), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
      cBox.position.set(17.8, 1.56, cd.z);
      scene.add(cDesk, cBox);

      const cExec = createHumanCharacter({
        shirt: cd.col, pants: 0x111827, scanner: true,
        tag: cd.name, tagBg: cd.hex, tagFg: "#ffffff"
      });
      cExec.position.set(16.4, 0.45, cd.z);
      cExec.rotation.y = Math.PI / 2;
      scene.add(cExec);
      courierChars.push(cExec);
    });

    // D) OUTDOOR WAITING COURIER VEHICLES / DELIVERY TRUCKS (Flipkart, Amazon, Meesho!)
    scene.add(createDeliveryTruck(26.5, 0.02, 4.8, "FLIPKART • EKART", "READY FOR LOADING", "#1d4ed8", "#facc15"));
    scene.add(createDeliveryTruck(26.5, 0.02, -3.2, "AMAZON LOGISTICS", "READY FOR LOADING", "#ea580c", "#111827"));
    scene.add(createDeliveryTruck(26.5, 0.02, -11.2, "MEESHO • VALMO", "READY FOR LOADING", "#7e22ce", "#f472b6"));

    // 10. LUSH INDOOR PLANTS (Modern Office Interior Feel!)
    [
      [-4.2, 0.45, 14.5], [4.2, 0.45, 14.5], [-4.5, 0.45, 7.2], [4.5, 0.45, 7.2],
      [-4.5, 0.45, -19.8], [4.5, 0.45, -19.8], [-11.8, 0.45, -26.8], [11.2, 0.45, -26.8]
    ].forEach(([px, py, pz]) => scene.add(createPottedPlant(px, py, pz, 1.05)));

    // 11. AMBIENT WALKING OFFICE COLLEAGUES
    const amb1 = createHumanCharacter({ shirt: 0x0f766e, pants: 0x1e293b });
    amb1.position.set(-2.2, 0.45, -12);
    scene.add(amb1);
    ambientChars.push({ obj: amb1, pts: [{ x: -2.2, z: -15 }, { x: -2.2, z: 4 }, { x: 2.2, z: 4 }, { x: 2.2, z: -15 }], idx: 0, speed: 2.1 });

    // 12. VISITOR PLAYER CHARACTER ("YOU")
    playerChar = createHumanCharacter({
      shirt: 0x2563eb, pants: 0x1e3a5f,
      tag: "YOU", tagBg: "#1f4d3a", tagFg: "#ffffff", tagBorder: "#86efac"
    });
    playerChar.position.set(0, 0, 25.0);
    playerChar.rotation.y = Math.PI;
    scene.add(playerChar);
  }

  // ============================================================================
  //  SHORTEST-PATH WAYPOINT NAVIGATION (ZERO WALL CLIPPING!)
  // ============================================================================
  function findNearestWaypoint(x, z) {
    let best = "reception", bestD = Infinity;
    for (const [k, wp] of Object.entries(WAYPOINTS)) {
      const d = Math.hypot(wp.x - x, wp.z - z);
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  }

  function computePathNodes(startKey, goalKey) {
    if (startKey === goalKey) return [WAYPOINTS[goalKey]];
    const q = [[startKey]];
    const vis = new Set([startKey]);
    while (q.length) {
      const path = q.shift();
      const cur = path[path.length - 1];
      const links = (WAYPOINTS[cur] && WAYPOINTS[cur].links) || [];
      for (const nxt of links) {
        if (nxt === goalKey) return [...path, nxt].map(k => WAYPOINTS[k]);
        if (!vis.has(nxt) && WAYPOINTS[nxt]) {
          vis.add(nxt);
          q.push([...path, nxt]);
        }
      }
    }
    return [WAYPOINTS[goalKey]];
  }

  function walkCharacterAlong(charObj, pathPts, speed, dt) {
    if (!pathPts || !pathPts.length) return true;
    const tgt = pathPts[0];
    const dx = tgt.x - charObj.position.x;
    const dz = tgt.z - charObj.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.25) {
      charObj.position.x = tgt.x;
      charObj.position.z = tgt.z;
      if (tgt.y !== undefined) charObj.position.y = tgt.y;
      pathPts.shift();
      return pathPts.length === 0;
    }
    const step = Math.min(dist, speed * dt);
    charObj.position.x += (dx / dist) * step;
    charObj.position.z += (dz / dist) * step;
    if (tgt.y !== undefined) {
      charObj.position.y += (tgt.y - charObj.position.y) * Math.min(1, dt * 6);
    }
    const desiredRot = Math.atan2(dx, dz);
    let diff = desiredRot - charObj.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    charObj.rotation.y += diff * Math.min(1, dt * 10);
    return false;
  }

  function isBlocked(nx, nz) {
    if (nx < -16.6 || nx > 20.5 || nz < -27.8 || nz > 26.5) return true;
    for (const c of colliders) {
      if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return true;
    }
    return false;
  }

  // ============================================================================
  //  UI / HUD HELPERS (CLEAN GLASSMORPHIC CARDS MATCHING REFERENCE VIDEO!)
  // ============================================================================
  function setTopCard(eyebrow, title, subtitle, skipBtnText, skipFn) {
    const card = document.getElementById("vo3d-top-card");
    if (!card) return;
    if (!title) { card.style.display = "none"; return; }
    card.style.display = "block";
    document.getElementById("vo3d-card-eye").textContent = eyebrow || "";
    document.getElementById("vo3d-card-title").textContent = title || "";
    document.getElementById("vo3d-card-sub").textContent = subtitle || "";

    const skBtn = document.getElementById("vo3d-skip-btn");
    if (skBtn) {
      if (skipBtnText && typeof skipFn === "function") {
        skBtn.textContent = skipBtnText;
        skBtn.style.display = "inline-flex";
        skBtn.onclick = skipFn;
      } else {
        skBtn.style.display = "none";
      }
    }
  }

  function showReceptionMenu() {
    const recBox = document.getElementById("vo3d-reception-menu");
    const popBox = document.getElementById("vo3d-dept-popup");
    if (popBox) popBox.style.display = "none";
    if (recBox) recBox.style.display = "block";
    setTopCard("RECEPTION AREA", "Welcome to ECOMM SANDIP", "Namaste! Welcome to our E-Commerce Automation Office. How can I help you today?", "", null);
    speakText("Hello! Namaste! Welcome to Ecom Sandip. How can I help you today? Which department would you like to visit?");
  }

  function hideAllPopups() {
    const recBox = document.getElementById("vo3d-reception-menu");
    const popBox = document.getElementById("vo3d-dept-popup");
    if (recBox) recBox.style.display = "none";
    if (popBox) popBox.style.display = "none";
  }

  function openDepartmentPopup(key) {
    const dept = DEPARTMENTS[key];
    if (!dept) return;
    activeDeptKey = key;
    const recBox = document.getElementById("vo3d-reception-menu");
    const popBox = document.getElementById("vo3d-dept-popup");
    if (recBox) recBox.style.display = "none";
    if (!popBox) return;

    const badgeEl = document.getElementById("vo3d-pop-badge");
    badgeEl.textContent = dept.badge;
    badgeEl.style.background = dept.color;
    document.getElementById("vo3d-pop-title").textContent = dept.title;
    document.getElementById("vo3d-pop-sub").textContent = dept.subtitle;

    const bodyEl = document.getElementById("vo3d-pop-body");
    bodyEl.textContent = "";

    if (dept.isPricing) {
      const plans = getExistingPricingPlans();
      const grid = document.createElement("div");
      grid.className = "vo3d-price-grid";
      plans.forEach(p => {
        const card = document.createElement("div");
        card.className = "vo3d-pcard";
        const b = document.createElement("div"); b.className = "vo3d-pbadge"; b.textContent = p.badge || "";
        const h = document.createElement("div"); h.className = "vo3d-ptitle"; h.textContent = p.title || "";
        const pr = document.createElement("div"); pr.className = "vo3d-pamt"; pr.textContent = p.price || "";
        const ds = document.createElement("div"); ds.className = "vo3d-pdesc"; ds.textContent = p.desc || "";
        card.append(b, h, pr, ds);
        grid.appendChild(card);
      });
      bodyEl.appendChild(grid);
    } else if (dept.isExit) {
      const note = document.createElement("div");
      note.style.cssText = "background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:14px;font-size:0.9rem;color:#166534;font-weight:700;text-align:center;";
      note.textContent = "⚡ 100% Free Online Label Croppers + Windows .EXE Bots + Custom Warehouse Automation • Direct Support: +91 9724747690";
      bodyEl.appendChild(note);
    } else if (Array.isArray(dept.features)) {
      const ul = document.createElement("ul");
      ul.className = "vo3d-feat-list";
      dept.features.forEach(f => {
        const li = document.createElement("li");
        li.textContent = f;
        ul.appendChild(li);
      });
      bodyEl.appendChild(ul);
    }

    const actionsEl = document.getElementById("vo3d-pop-actions");
    actionsEl.textContent = "";

    if (dept.isExit) {
      const btnDemo = document.createElement("a");
      btnDemo.className = "vo3d-btn vo3d-btn-primary";
      btnDemo.href = makeWaUrl("Hello Sandip! Main aapke 3D Virtual Office se aaya hoon. Mujhe FREE DEMO chahiye.");
      btnDemo.target = "_blank"; btnDemo.rel = "noopener noreferrer";
      btnDemo.textContent = "🎯 GET FREE DEMO";

      const btnWa = document.createElement("a");
      btnWa.className = "vo3d-btn vo3d-btn-wa";
      btnWa.href = makeWaUrl("Hello Sandip! Main Sandip E-Com Master Suite ke baare me baat karna chahta hoon.");
      btnWa.target = "_blank"; btnWa.rel = "noopener noreferrer";
      btnWa.textContent = "💬 CONTACT US ON WHATSAPP";

      const btnBack = document.createElement("button");
      btnBack.type = "button"; btnBack.className = "vo3d-btn vo3d-btn-ghost";
      btnBack.textContent = "↩️ Back to Reception";
      btnBack.onclick = () => navigateToReception();

      actionsEl.append(btnDemo, btnWa, btnBack);
    } else {
      if (dept.primaryBtn) {
        if (dept.primaryBtn.action === "whatsapp") {
          const a = document.createElement("a");
          a.className = "vo3d-btn vo3d-btn-wa";
          a.href = makeWaUrl(dept.primaryBtn.msg);
          a.target = "_blank"; a.rel = "noopener noreferrer";
          a.textContent = dept.primaryBtn.text;
          actionsEl.appendChild(a);
        } else if (dept.primaryBtn.action === "open_tool") {
          const b = document.createElement("button");
          b.type = "button"; b.className = "vo3d-btn vo3d-btn-primary";
          b.textContent = dept.primaryBtn.text;
          b.onclick = () => {
            closeVirtualOffice3D();
            if (typeof window.openView === "function") window.openView(dept.primaryBtn.target);
          };
          actionsEl.appendChild(b);
        }
      }
      if (dept.secondaryBtn) {
        const b2 = document.createElement("button");
        b2.type = "button"; b2.className = "vo3d-btn vo3d-btn-ghost";
        b2.textContent = dept.secondaryBtn.text;
        b2.onclick = () => navigateToReception();
        actionsEl.appendChild(b2);
      }
      const bExit = document.createElement("button");
      bExit.type = "button"; bExit.className = "vo3d-btn vo3d-btn-soft";
      bExit.textContent = "🏁 Office Exit & Demo";
      bExit.onclick = () => visitDepartment("exit");
      actionsEl.appendChild(bExit);
    }

    popBox.style.display = "block";
    setTopCard("CURRENT LOCATION", dept.label, "Use Mouse/Touch to look around, or choose another department.", "", null);
    if (dept.voiceText) speakText(dept.voiceText);
  }

  // ============================================================================
  //  STORY SCENES & GUIDED ESCORT FLOW (LIKE REFERENCE VIDEO!)
  // ============================================================================
  function startScene1Intro() {
    currentScene = "intro";
    hideAllPopups();
    bossDoorTarget = 0;
    gateOpenTarget = 1; // Security Guard opens Entrance Gate!
    playerChar.position.set(0, 0, 25.0);
    playerChar.rotation.y = Math.PI;
    receptionistChar.position.set(0, 0.45, 8.5);
    receptionistChar.rotation.y = 0;

    setTopCard(
      "WELCOME TO ECOMM SANDIP",
      "Welcome to ECOMM SANDIP",
      "Namaste! Welcome to our E-Commerce Automation Office. Walking to Reception…",
      "Skip Intro ↗",
      skipToReceptionNow
    );
    speakText("Namaste! Welcome to Ecom Sandip, our E-Commerce Automation Office. Security is opening the gate. Please step inside to Reception.");

    playerPath = computePathNodes("entrance_out", "reception");
    playerArrivalCb = () => {
      currentScene = "reception";
      playerChar.rotation.y = Math.PI;
      showReceptionMenu();
    };
  }

  function skipToReceptionNow() {
    playerPath = [];
    playerArrivalCb = null;
    recPath = [];
    recArrivalCb = null;
    gateOpenTarget = 1;
    playerChar.position.set(0, 0.45, 12.2);
    playerChar.rotation.y = Math.PI;
    receptionistChar.position.set(0, 0.45, 8.5);
    receptionistChar.rotation.y = 0;
    currentScene = "reception";
    showReceptionMenu();
  }

  function navigateToReception() {
    hideAllPopups();
    bossDoorTarget = 0;
    const curNode = findNearestWaypoint(playerChar.position.x, playerChar.position.z);
    setTopCard("WALKING", "Returning to Reception", "Follow the office corridor back to Reception Desk…", "Skip Walk ↗", skipToReceptionNow);
    speakText("Returning to Reception.");
    playerPath = computePathNodes(curNode, "reception");
    playerArrivalCb = () => {
      currentScene = "reception";
      playerChar.rotation.y = Math.PI;
      showReceptionMenu();
    };
    const rNode = findNearestWaypoint(receptionistChar.position.x, receptionistChar.position.z);
    recPath = computePathNodes(rNode, "rec_desk");
    recArrivalCb = () => { receptionistChar.rotation.y = 0; };
  }

  function visitDepartment(deptKey) {
    const dept = DEPARTMENTS[deptKey];
    if (!dept) return;
    hideAllPopups();
    currentScene = "walking_" + deptKey;

    const startP = findNearestWaypoint(playerChar.position.x, playerChar.position.z);
    const startR = findNearestWaypoint(receptionistChar.position.x, receptionistChar.position.z);

    const instantArrive = () => {
      playerPath = []; recPath = []; playerArrivalCb = null; recArrivalCb = null;
      const wp = WAYPOINTS[dept.node];
      playerChar.position.set(wp.x, wp.y, wp.z);
      if (dept.knockDoor) bossDoorTarget = 1;
      receptionistChar.position.set(0, 0.45, 8.5);
      receptionistChar.rotation.y = 0;
      openDepartmentPopup(deptKey);
    };

    if (deptKey === "exit") {
      setTopCard("OFFICE EXIT", "Walking to Welcome / Exit Desk", "Thank you for touring Ecom Sandip Virtual Office…", "Skip Walk ↗", instantArrive);
      playerPath = computePathNodes(startP, "reception");
      playerArrivalCb = () => openDepartmentPopup("exit");
      return;
    }

    setTopCard(
      "YOUR VISIT",
      dept.label,
      "Follow your Receptionist to " + dept.label + "…",
      "Skip Walk ↗",
      instantArrive
    );
    unlockVoiceOnGesture(false);
    speakText("Sure! Please follow me to the " + dept.label + ".");

    // Receptionist escorts visitor to the department entrance, knocks on Boss Cabin door, then returns!
    recPath = computePathNodes(startR, dept.escortNode || dept.node);
    recArrivalCb = () => {
      if (dept.knockDoor) {
        // Show KNOCK KNOCK! bubble & swing Boss Cabin Glass Door open!
        const kb = makeFloatingPillSprite("KNOCK KNOCK!", "#ffffff", "#b45309", "#f59e0b");
        kb.position.set(0, 2.95, 0);
        receptionistChar.add(kb);
        knockTimer = 1.6;
        setTopCard("YOUR VISIT", "Custom Software Cabin", "Knocking on the Boss Cabin door… Please step inside!", "Skip ↗", instantArrive);
        speakText("Knock knock! Boss, a visitor is here for Custom Software. Please step inside.");
        setTimeout(() => {
          receptionistChar.remove(kb);
          bossDoorTarget = 1;
          // Receptionist steps back to Reception Desk while YOU step inside!
          recPath = computePathNodes(dept.escortNode, "rec_desk");
          recArrivalCb = () => { receptionistChar.rotation.y = 0; };
        }, 1250);
      } else {
        setTimeout(() => {
          recPath = computePathNodes(dept.escortNode || dept.node, "rec_desk");
          recArrivalCb = () => { receptionistChar.rotation.y = 0; };
        }, 900);
      }
    };

    // Slight natural delay so Receptionist walks right ahead of YOU (just like the reference video!)
    playerPath = computePathNodes(startP, dept.node);
    playerArrivalCb = () => {
      if (dept.knockDoor) bossDoorTarget = 1;
      openDepartmentPopup(deptKey);
    };
  }

  // ============================================================================
  //  CONTROLS: MOUSE ROTATE, ZOOM, RAYCAST CLICK, WASD, MOBILE VIRTUAL JOYSTICK
  // ============================================================================
  function bindInteractiveControls(canvas) {
    raycaster = new THREE.Raycaster();
    pointerVec = new THREE.Vector2();
    let downX = 0, downY = 0;

    canvas.addEventListener("mousedown", e => {
      unlockVoiceOnGesture(true);
      camState.isDragging = true;
      camState.lastX = downX = e.clientX;
      camState.lastY = downY = e.clientY;
    });
    window.addEventListener("mousemove", e => {
      if (!running || !camState.isDragging) return;
      const dx = e.clientX - camState.lastX;
      const dy = e.clientY - camState.lastY;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      camState.yaw -= dx * 0.0065;
      camState.pitch = Math.max(0.28, Math.min(1.18, camState.pitch + dy * 0.0055));
    });
    window.addEventListener("mouseup", e => {
      if (!running) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      camState.isDragging = false;
      if (moved < 6 && e.target === canvas) {
        handleCanvasClick(e.clientX, e.clientY, canvas);
      }
    });

    canvas.addEventListener("wheel", e => {
      if (!running) return;
      // In embedded preview mode, allow smooth page scrolling unless user holds Ctrl or enters Fullscreen!
      if (!isFullscreenMode() && !e.ctrlKey) return;
      e.preventDefault();
      camState.dist = Math.max(camState.minDist, Math.min(camState.maxDist, camState.dist + e.deltaY * 0.015));
    }, { passive: false });

    // Touch Camera Orbit + Pinch Zoom on Canvas
    canvas.addEventListener("touchstart", e => {
      if (!running) return;
      unlockVoiceOnGesture(true);
      if (e.touches.length === 1) {
        camState.isDragging = true;
        camState.lastX = downX = e.touches[0].clientX;
        camState.lastY = downY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        camState.isDragging = false;
        camState.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", e => {
      if (!running) return;
      if (e.touches.length === 1 && camState.isDragging) {
        const dx = e.touches[0].clientX - camState.lastX;
        const dy = e.touches[0].clientY - camState.lastY;
        camState.lastX = e.touches[0].clientX;
        camState.lastY = e.touches[0].clientY;
        camState.yaw -= dx * 0.0075;
        camState.pitch = Math.max(0.28, Math.min(1.18, camState.pitch + dy * 0.006));
      } else if (e.touches.length === 2) {
        const nd = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        camState.dist = Math.max(camState.minDist, Math.min(camState.maxDist, camState.dist - (nd - camState.pinchDist) * 0.05));
        camState.pinchDist = nd;
      }
    }, { passive: true });

    canvas.addEventListener("touchend", e => {
      if (!running) return;
      if (e.touches.length === 0 && camState.isDragging) {
        camState.isDragging = false;
        const t = e.changedTouches[0];
        if (t && Math.hypot(t.clientX - downX, t.clientY - downY) < 10) {
          handleCanvasClick(t.clientX, t.clientY, canvas);
        }
      }
    });

    // Keyboard WASD + Arrow Keys
    window.addEventListener("keydown", e => {
      if (!running) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keys[k] = true;
        playerPath = [];
        playerArrivalCb = null;
      }
    });
    window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

    // Mobile Virtual Joystick
    const joyBase = document.getElementById("vo3d-joystick");
    const joyKnob = document.getElementById("vo3d-joy-knob");
    if (joyBase && joyKnob) {
      const resetJoy = () => {
        joy.active = false; joy.dx = 0; joy.dy = 0; joy.id = null;
        joyKnob.style.transform = "translate(0px, 0px)";
      };
      joyBase.addEventListener("touchstart", e => {
        e.stopPropagation();
        const t = e.changedTouches[0];
        const r = joyBase.getBoundingClientRect();
        joy.active = true; joy.id = t.identifier;
        joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2;
        playerPath = []; playerArrivalCb = null;
      }, { passive: true });
      joyBase.addEventListener("touchmove", e => {
        e.stopPropagation();
        for (const t of e.changedTouches) {
          if (t.identifier === joy.id) {
            const maxR = 34;
            let dx = t.clientX - joy.cx;
            let dy = t.clientY - joy.cy;
            const len = Math.hypot(dx, dy) || 1;
            if (len > maxR) { dx = (dx / len) * maxR; dy = (dy / len) * maxR; }
            joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
            joy.dx = dx / maxR;
            joy.dy = dy / maxR;
          }
        }
      }, { passive: true });
      joyBase.addEventListener("touchend", resetJoy);
      joyBase.addEventListener("touchcancel", resetJoy);
    }

    window.addEventListener("resize", onResize3D);
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    pointerVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerVec, camera);
    const hits = raycaster.intersectObjects(clickTargets, false);
    if (hits.length > 0 && hits[0].object.userData.deptKey) {
      visitDepartment(hits[0].object.userData.deptKey);
    }
  }

  function getStageSize() {
    const wrap = document.getElementById("vo3d-canvas-wrap");
    if (wrap && wrap.clientWidth > 50 && wrap.clientHeight > 50) {
      return { w: wrap.clientWidth, h: wrap.clientHeight };
    }
    return { w: window.innerWidth, h: Math.max(520, Math.round(window.innerHeight * 0.74)) };
  }

  function onResize3D() {
    if (!renderer || !camera) return;
    const sz = getStageSize();
    camera.aspect = sz.w / Math.max(1, sz.h);
    camera.updateProjectionMatrix();
    renderer.setSize(sz.w, sz.h);
  }

  // ============================================================================
  //  MAIN 60FPS ANIMATION LOOP
  // ============================================================================
  function animateLoop() {
    if (!running) return;
    rafId = requestAnimationFrame(animateLoop);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    // 1. Entrance Gate & Boss Cabin Door Smooth Animation
    gateOpenCur += (gateOpenTarget - gateOpenCur) * Math.min(1, dt * 3.5);
    if (gateLeftPivot && gateRightPivot) {
      gateLeftPivot.rotation.y = -gateOpenCur * 1.35;
      gateRightPivot.rotation.y = gateOpenCur * 1.35;
    }
    bossDoorCur += (bossDoorTarget - bossDoorCur) * Math.min(1, dt * 4.5);
    if (bossDoorPivot) bossDoorPivot.rotation.y = -bossDoorCur * 1.4;

    // 2. Player Movement (Auto-Path OR Manual WASD/Arrows/Joystick)
    let playerMoving = false;
    if (playerPath.length > 0) {
      playerMoving = true;
      const done = walkCharacterAlong(playerChar, playerPath, 6.2, dt);
      if (done && typeof playerArrivalCb === "function") {
        const cb = playerArrivalCb;
        playerArrivalCb = null;
        cb();
      }
    } else {
      let mx = 0, mz = 0;
      if (keys["w"] || keys["arrowup"]) mz -= 1;
      if (keys["s"] || keys["arrowdown"]) mz += 1;
      if (keys["a"] || keys["arrowleft"]) mx -= 1;
      if (keys["d"] || keys["arrowright"]) mx += 1;
      if (joy.active) { mx += joy.dx; mz += joy.dy; }

      const mag = Math.hypot(mx, mz);
      if (mag > 0.12) {
        playerMoving = true;
        // Move relative to current camera yaw!
        const nx = mx / Math.max(1, mag);
        const nz = mz / Math.max(1, mag);
        const sinY = Math.sin(camState.yaw), cosY = Math.cos(camState.yaw);
        const wx = (nx * cosY + nz * sinY) * 6.5 * dt;
        const wz = (-nx * sinY + nz * cosY) * 6.5 * dt;

        if (!isBlocked(playerChar.position.x + wx, playerChar.position.z)) playerChar.position.x += wx;
        if (!isBlocked(playerChar.position.x, playerChar.position.z + wz)) playerChar.position.z += wz;

        // Smooth stair elevation
        const targetY = playerChar.position.z < 16.0 ? 0.45 : (playerChar.position.z > 18.2 ? 0 : 0.45 * (18.2 - playerChar.position.z) / 2.2);
        playerChar.position.y += (targetY - playerChar.position.y) * Math.min(1, dt * 10);

        const rot = Math.atan2(wx, wz);
        let diff = rot - playerChar.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerChar.rotation.y += diff * Math.min(1, dt * 10);
      }
    }
    animateWalkingCharacter(playerChar, playerMoving, dt);

    // 3. Receptionist Escort Animation
    let recMoving = false;
    if (recPath.length > 0) {
      recMoving = true;
      const rDone = walkCharacterAlong(receptionistChar, recPath, 6.8, dt);
      if (rDone && typeof recArrivalCb === "function") {
        const cb = recArrivalCb;
        recArrivalCb = null;
        cb();
      }
    }
    animateWalkingCharacter(receptionistChar, recMoving, dt);

    // 4. Live Warehouse Animations:
    //    - Picker patrolling racks & scanning barcodes
    if (pickerChar) {
      pickerChar.position.z = -14.8 + Math.sin(elapsed * 0.7) * 2.2;
      animateWalkingCharacter(pickerChar, true, dt * 0.55);
    }
    //    - Packing LED Display cycling live items every 3.2 seconds!
    ledTimer += dt;
    if (ledTimer > 3.2) {
      ledTimer = 0;
      ledCycleIdx = (ledCycleIdx + 1) % LED_PACK_SAMPLES.length;
      updateLiveLedScreen(ledCycleIdx);
    }
    //    - Red Barcode Scanner Laser Beams flashing realistically
    scanBeams.forEach((b, idx) => {
      const pulse = Math.sin(elapsed * 6.5 + idx * 1.9);
      b.material.opacity = pulse > 0.15 ? 0.85 : 0.08;
    });
    //    - Waiting Delivery Truck Amber Hazard Lights blinking
    const blinkOn = Math.sin(elapsed * 5.0) > 0;
    truckHazards.forEach(h => {
      h.material.color.setHex(blinkOn ? 0xf59e0b : 0x451a03);
    });
    //    - Floor Direction Arrows pulsing gently
    floorArrows.forEach((ar, idx) => {
      ar.material.opacity = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(elapsed * 4.0 - idx * 0.7));
    });

    // 5. Ambient Office Staff Walking
    ambientChars.forEach(a => {
      const tgt = a.pts[a.idx];
      const dx = tgt.x - a.obj.position.x, dz = tgt.z - a.obj.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.25) {
        a.idx = (a.idx + 1) % a.pts.length;
      } else {
        a.obj.position.x += (dx / d) * a.speed * dt;
        a.obj.position.z += (dz / d) * a.speed * dt;
        a.obj.rotation.y = Math.atan2(dx, dz);
      }
      animateWalkingCharacter(a.obj, true, dt * 0.7);
    });

    // 6. Smooth Isometric / Third-Person Follow Camera
    camState.targetX += (playerChar.position.x - camState.targetX) * Math.min(1, dt * 5.5);
    camState.targetY += ((playerChar.position.y + 1.2) - camState.targetY) * Math.min(1, dt * 5.5);
    camState.targetZ += (playerChar.position.z - camState.targetZ) * Math.min(1, dt * 5.5);

    const horiz = camState.dist * Math.cos(camState.pitch);
    camera.position.set(
      camState.targetX + horiz * Math.sin(camState.yaw),
      camState.targetY + camState.dist * Math.sin(camState.pitch),
      camState.targetZ + horiz * Math.cos(camState.yaw)
    );
    camera.lookAt(camState.targetX, camState.targetY, camState.targetZ);

    renderer.render(scene, camera);
  }

  // ============================================================================
  //  PUBLIC API EXPOSED TO index.html
  // ============================================================================
  function initVirtualOffice3D() {
    if (initialized) return;
    const wrap = document.getElementById("vo3d-canvas-wrap");
    if (!wrap || !window.THREE) return;

    clock = new THREE.Clock();
    const initSz = getStageSize();
    camera = new THREE.PerspectiveCamera(44, initSz.w / Math.max(1, initSz.h), 0.5, 180);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initSz.w, initSz.h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    wrap.textContent = "";
    wrap.appendChild(renderer.domElement);

    buildVirtualOfficeScene();
    bindInteractiveControls(renderer.domElement);
    initialized = true;
  }

  function startVirtualOffice3D() {
    initVirtualOffice3D();
    if (!initialized) return;
    running = true;
    onResize3D();
    clock.getDelta();
    startScene1Intro();
    if (!rafId) animateLoop();
  }

  function closeVirtualOffice3D() {
    stopVoice();
    const ov = document.getElementById("vo3d-overlay");
    if (ov) ov.classList.remove("is-fullscreen");
    document.body.classList.remove("vo3d-fullscreen-active");
    document.body.style.overflow = "";
    const fsBtn = document.getElementById("vo3d-fs-btn");
    if (fsBtn) fsBtn.textContent = "⛶ Full Screen";
    setTimeout(onResize3D, 60);
  }

  window.SandipVirtualOffice3D = {
    start: startVirtualOffice3D,
    close: closeVirtualOffice3D,
    visit: visitDepartment,
    backToReception: navigateToReception,
    skipIntro: skipToReceptionNow,
    openReceptionMenu: showReceptionMenu,
    openExit: () => visitDepartment("exit"),
    toggleVoice: toggleVoiceMute,
    unlockVoice: () => unlockVoiceOnGesture(true),
    stopVoice: stopVoice,
    zoom: zoomCameraBy,
    resize: onResize3D
  };
})();
