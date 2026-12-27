/**
 * ============================================================================
 * ZAIN OMAR MITWALLY — MAIN PORTFOLIO APPLICATION
 * Bilingual (EN/AR), Pure-Black Glass Theme, Separated Software Tools (Icons)
 * & Design Skills, Real CV Timeline, Behance Showcase, Case Modal & CV Print.
 * ============================================================================
 */

(function () {
  const STORAGE_KEY_DATA = "zain_portfolio_custom_data_v3";
  const STORAGE_KEY_LANG = "zain_portfolio_lang";
  const STORAGE_KEY_THEME = "zain_portfolio_theme";

  const DEFAULT_DATA = JSON.parse(JSON.stringify(window.PORTFOLIO_DATA));

  let state = {
    data: loadSavedData(),
    lang: localStorage.getItem(STORAGE_KEY_LANG) || "en",
    theme: localStorage.getItem(STORAGE_KEY_THEME) || "dark",
    category: "all",
    search: "",
    view: "grid",
    activeCaseIndex: -1,
    selectedScopes: [],
    experienceOpen: false
  };

  /* Crisp official-style icons for Software & Tools */
  const SOFTWARE_ICONS = {
    photoshop: `
      <div class="software-icon" style="background:#001E36;border:2px solid #31A8FF;color:#31A8FF;">Ps</div>
    `,
    illustrator: `
      <div class="software-icon" style="background:#330000;border:2px solid #FF9A00;color:#FF9A00;">Ai</div>
    `,
    indesign: `
      <div class="software-icon" style="background:#49021F;border:2px solid #FF3366;color:#FF3366;">Id</div>
    `,
    figma: `
      <div class="software-icon" style="background:#14141D;border:1.5px solid rgba(255,255,255,0.16);">
        <svg width="22" height="22" viewBox="0 0 38 57" fill="none" aria-hidden="true">
          <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5Z" fill="#1ABCFE"/>
          <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5a9.5 9.5 0 0 1-9.5 0Z" fill="#0ACF83"/>
          <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262"/>
          <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E"/>
          <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF"/>
        </svg>
      </div>
    `,
    office: `
      <div class="software-icon" style="background:#1B1228;border:1.5px solid rgba(235,60,0,0.65);">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M14.5 2L4 5.8v12.4l3.6-1.1V8.4l6.9-2v12.9l-10.5-1.1L14.5 22l5.5-1.7V3.7L14.5 2Z" fill="#EB3C00"/>
        </svg>
      </div>
    `
  };

  /* Line icons for separated Design & Production Skills */
  const SKILL_ICONS = {
    package: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>`,
    brand: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    print: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
    campaign: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    direction: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
  };

  /* Clean SVG icons for Zain's 5 social platforms */
  const SOCIAL_ICONS = {
    behance: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.84 10.89c1.2-.57 1.83-1.48 1.83-2.75 0-2.19-1.63-3.14-4.24-3.14H1v14h5.82c2.88 0 4.65-1.36 4.65-3.93 0-1.95-.93-3.43-2.63-4.18zM3.8 7.2h2.3c1.05 0 1.75.43 1.75 1.38 0 .97-.7 1.44-1.75 1.44H3.8V7.2zm2.57 9.57H3.8v-4.53h2.66c1.29 0 2.09.56 2.09 1.79 0 1.3-.82 2.74-2.18 2.74zM14.9 6.62h5.72v1.62H14.9V6.62zm2.93 2.55c-3.09 0-5.11 2.2-5.11 5.13 0 3.07 2.02 5.08 5.21 5.08 2.26 0 3.92-1.01 4.64-2.99h-2.55c-.38.68-1.09 1.07-2.01 1.07-1.44 0-2.4-.79-2.54-2.34h7.36c.07-.36.1-.77.1-1.15 0-2.91-1.91-4.8-5.1-4.8zm-2.34 4.13c.2-1.33 1.03-2.14 2.34-2.14 1.31 0 2.13.79 2.29 2.14h-4.63z"/></svg>`,
    linkedin: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
    instagram: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
    facebook: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
    whatsapp: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`
  };

  const UI_TEXT = {
    en: {
      navWork: "Work",
      navAbout: "About & Tools",
      navExperience: "Experience",
      navServices: "Services",
      navContact: "Contact",
      studioBtn: "Studio",
      letsTalk: "Let's Talk",
      exploreWork: "Explore Selected Work ↓",
      viewCv: "View / Print CV",
      startProject: "Start a Project",
      workKicker: "Behance Selected Archive",
      workTitle: "Featured Works & Case Studies",
      workSubtitle: "Real brand identities, packaging systems, and visual campaigns from Behance crafted across 9+ years of art direction and graphic design.",
      searchPlaceholder: "Search projects, clients, tools...",
      addWorkBtn: "+ Add Work",
      viewCaseStudy: "View Case Study →",
      noResults: "No projects match your current filter or search.",
      resetFilters: "Reset Filters",
      aboutKicker: "About Zain",
      aboutSectionTitle: "Craft, Strategy & Production Precision",
      expMetaLabel: "Experience",
      langsLabel: "Languages",
      osLabel: "Systems",
      downloadCvBtn: "Open Full CV",
      softwareTitle: "Software & Tools",
      softwareBadge: "Daily Stack",
      skillsTitle: "Design & Production Skills",
      skillsBadge: "Specialties",
      expKicker: "Career Journey",
      expTitle: "Work Experience & Education",
      expSubtitle: "Over 9 years across agencies, packaging houses, print production, art direction, and mentoring emerging graphic designers.",
      expExpandBtn: "View Full Experience (8 Roles)",
      expCollapseBtn: "Hide Work Experience ↑",
      expHideShort: "Hide Experience",
      educationTitle: "Education",
      coursesTitle: "Diplomas & Courses",
      languagesTitle: "Languages & Systems",
      servicesKicker: "Capabilities",
      servicesTitle: "How I Help Brands Stand Out",
      servicesSubtitle: "Structured design partnerships tailored for e-commerce, medical & cosmetic brands, print houses, and creative agencies.",
      processKicker: "Methodology",
      processTitle: "From Brief to Production",
      testimonialsKicker: "Client Voices",
      testimonialsTitle: "Trusted by Founders & Directors",
      contactKicker: "Start a Conversation",
      contactTitle: "Let's create something iconic together.",
      contactSubtitle: "Have a brand launch, rebrand, packaging line, or campaign in mind? Reach out directly or share a quick brief.",
      emailLabel: "Email",
      phoneLabel: "Phone / WhatsApp",
      locationLabel: "Based In",
      copyBtn: "Copy",
      chatBtn: "WhatsApp ↗",
      scopeLabel: "What are we creating?",
      nameLabel: "Your Name",
      yourEmailLabel: "Email Address",
      messageLabel: "Project Brief & Timeline",
      namePlaceholder: "e.g. Sarah Ahmed",
      emailPlaceholder: "you@company.com",
      messagePlaceholder: "Tell me about your brand, goals, deliverables, and ideal timeline...",
      sendEmailBtn: "Send via Email →",
      sendWaBtn: "Send via WhatsApp",
      managePortfolioBtn: "Manage Portfolio",
      backToTop: "Back to Top ↑",
      overviewHeading: "Project Overview",
      challengeHeading: "The Challenge",
      directionHeading: "Creative Direction",
      deliverablesHeading: "Deliverables",
      paletteHeading: "Color System (Click to Copy)",
      toolsHeading: "Tools Used",
      metaClient: "Client",
      metaRole: "Role",
      metaYear: "Year",
      metaDiscipline: "Discipline",
      roleLead: "Art Director & Senior Designer",
      prevProject: "← Previous Project",
      nextProject: "Next Project →",
      externalLink: "View on Behance ↗",
      cvModalHeading: "Curriculum Vitae — Zain Omar Mitwally",
      printCvBtn: "Print / Save PDF",
      studioTitle: "Portfolio Studio Manager",
      studioSub: "Edit everything visually & publish to GitHub",
      tabProjects: "Projects",
      tabProfile: "Profile",
      tabExperience: "Experience",
      tabServices: "Stats & Services",
      tabExport: "GitHub Publish",
      copiedEmail: "Email copied to clipboard!",
      copiedHex: "Copied color",
      emailOpened: "Opening your email client with the project brief...",
      waOpened: "Opening WhatsApp with your project brief...",
      footerRights: "All rights reserved.",
      scopes: ["Brand Identity", "Packaging Design", "E-Commerce Ads", "Print & Catalogs", "Art Direction", "Social Media"],
      cvSummary: "Profile Summary",
      cvExperience: "Work Experience",
      cvSoftware: "Software & Tools",
      cvSkills: "Core Design & Print Skills",
      cvEducation: "Education & Diplomas",
      cvLanguages: "Languages & Systems"
    },
    ar: {
      navWork: "الأعمال",
      navAbout: "عني والأدوات",
      navExperience: "الخبرات",
      navServices: "الخدمات",
      navContact: "تواصل معي",
      studioBtn: "إدارة",
      letsTalk: "تواصل معي",
      exploreWork: "استكشف الأعمال المختارة ↓",
      viewCv: "عرض / طباعة الـ CV",
      startProject: "ابدأ مشروعك",
      workKicker: "مختارات Behance",
      workTitle: "أبرز الأعمال ودراسات الحالة",
      workSubtitle: "هويات بصرية حقيقية، تصميم عبوات، وحملات إعلانية من بيهانس صُممت على مدار أكثر من ٩ سنوات من الخبرة والإخراج الفني.",
      searchPlaceholder: "ابحث في المشاريع، العملاء، البرامج...",
      addWorkBtn: "+ أضف عملاً",
      viewCaseStudy: "عرض تفاصيل المشروع ←",
      noResults: "لا توجد مشاريع مطابقة لخيارات البحث أو الفلترة الحالية.",
      resetFilters: "إعادة ضبط الفلاتر",
      aboutKicker: "عن زين",
      aboutSectionTitle: "الحرفة، الاستراتيجية ودقة الإنتاج",
      expMetaLabel: "الخبرة",
      langsLabel: "اللغات",
      osLabel: "الأنظمة",
      downloadCvBtn: "عرض السيرة الذاتية",
      softwareTitle: "البرامج والأدوات",
      softwareBadge: "الأدوات الأساسية",
      skillsTitle: "المهارات والتخصصات",
      skillsBadge: "التخصصات العملية",
      expKicker: "المسار المهني",
      expTitle: "التسلسل الوظيفي والتعليم",
      expSubtitle: "أكثر من ٩ سنوات بين الوكالات الإبداعية، شركات التغليف والطباعة، الإخراج الفني، وتدريب مصممي الجرافيك.",
      expExpandBtn: "عرض التسلسل الوظيفي بالكامل (٨ خبرات)",
      expCollapseBtn: "إخفاء التسلسل الوظيفي ↑",
      expHideShort: "إغلاق القائمة",
      educationTitle: "التعليم الجامعي",
      coursesTitle: "الدبلومات والدورات",
      languagesTitle: "اللغات وأنظمة التشغيل",
      servicesKicker: "الخدمات والقدرات",
      servicesTitle: "كيف أساعد العلامات التجارية على التميز",
      servicesSubtitle: "شراكات تصميم منظمة لمتاجر التجارة الإلكترونية، علامات التجميل والأدوية، المطابع، والوكالات الإبداعية.",
      processKicker: "منهجية العمل",
      processTitle: "من الفكرة حتى الإنتاج النهائي",
      testimonialsKicker: "آراء العملاء",
      testimonialsTitle: "ثقة الشركاء ومديري التسويق",
      contactKicker: "ابدأ المحادثة",
      contactTitle: "لنصنع معاً عملاً بصرياً لا يُنسى.",
      contactSubtitle: "لديك مشروع هوية بصرية، عبوات، مطبوعات، أو حملة إعلانية؟ تواصل معي مباشرة أو أرسل تفاصيل مشروعك.",
      emailLabel: "البريد الإلكتروني",
      phoneLabel: "الهاتف / واتساب",
      locationLabel: "الموقع",
      copyBtn: "نسخ",
      chatBtn: "واتساب ↗",
      scopeLabel: "ما نوع المشروع الذي تخطط له؟",
      nameLabel: "الاسم",
      yourEmailLabel: "البريد الإلكتروني",
      messageLabel: "تفاصيل المشروع والجدول الزمني",
      namePlaceholder: "مثال: أحمد كريم",
      emailPlaceholder: "you@company.com",
      messagePlaceholder: "أخبرني عن علامتك التجارية، الأهداف، المخرجات المطلوبة، والمدة المتوقعة...",
      sendEmailBtn: "إرسال عبر الإيميل ←",
      sendWaBtn: "إرسال عبر واتساب",
      managePortfolioBtn: "إدارة وتعديل البورتفوليو",
      backToTop: "العودة للأعلى ↑",
      overviewHeading: "نظرة عامة على المشروع",
      challengeHeading: "التحدي",
      directionHeading: "التوجه الفني والحل",
      deliverablesHeading: "المخرجات والتسليمات",
      paletteHeading: "نظام الألوان (اضغط للنسخ)",
      toolsHeading: "البرامج المستخدمة",
      metaClient: "العميل",
      metaRole: "الدور",
      metaYear: "السنة",
      metaDiscipline: "التخصص",
      roleLead: "مخرج فني ومصمم أول",
      prevProject: "→ المشروع السابق",
      nextProject: "المشروع التالي ←",
      externalLink: "عرض على Behance ↗",
      cvModalHeading: "السيرة الذاتية — زين عمر متولي",
      printCvBtn: "طباعة / حفظ PDF",
      studioTitle: "مدير البورتفوليو (Studio)",
      studioSub: "عدّل كل حاجة بالماوس وانشر على GitHub بضغطة زر",
      tabProjects: "المشاريع",
      tabProfile: "البروفايل",
      tabExperience: "الخبرات",
      tabServices: "الأرقام والخدمات",
      tabExport: "النشر على GitHub",
      copiedEmail: "تم نسخ البريد الإلكتروني!",
      copiedHex: "تم نسخ كود اللون",
      emailOpened: "جارٍ فتح تطبيق البريد الإلكتروني بتفاصيل مشروعك...",
      waOpened: "جارٍ فتح واتساب برسالة مشروعك...",
      footerRights: "جميع الحقوق محفوظة.",
      scopes: ["هوية بصرية", "تصميم عبوات", "إعلانات متاجر إلكترونية", "مطبوعات وكتالوجات", "إخراج فني", "سوشيال ميديا"],
      cvSummary: "نبذة احترافية",
      cvExperience: "التسلسل الوظيفي والخبرات",
      cvSoftware: "البرامج والأدوات",
      cvSkills: "المهارات والتخصصات",
      cvEducation: "التعليم والدبلومات",
      cvLanguages: "اللغات والأنظمة"
    }
  };

  function loadSavedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DATA);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.profile && Array.isArray(parsed.projects)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not load saved custom data:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function saveData(nextData) {
    state.data = nextData;
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(nextData));
    } catch (e) {
      showToast(state.lang === "ar"
        ? "تم التحديث للجلسة الحالية — استخدم تصدير الملف للحفظ الدائم"
        : "Updated in session — use Export to save permanently");
    }
    renderAll();
  }

  function resetData() {
    localStorage.removeItem(STORAGE_KEY_DATA);
    state.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    renderAll();
  }

  function t(key) {
    return (UI_TEXT[state.lang] && UI_TEXT[state.lang][key]) || UI_TEXT.en[key] || key;
  }

  function loc(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || obj.ar || "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (e) {
      showToast(text);
    }
    document.body.removeChild(ta);
  }

  function getCategoryLabel(catId) {
    const found = (state.data.categories || []).find((c) => c.id === catId);
    return found ? loc(found.label) : catId;
  }

  // =========================================================================
  // RENDERERS
  // =========================================================================
  function applyThemeAndLang() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("lang", state.lang);
    document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");

    const themeIcon = document.getElementById("themeIcon");
    if (themeIcon) themeIcon.textContent = state.theme === "dark" ? "☀" : "☾";

    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = state.lang === "en" ? "AR" : "EN";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && UI_TEXT[state.lang][key]) {
        el.textContent = UI_TEXT[state.lang][key];
      }
    });

    const searchInput = document.getElementById("projectSearch");
    if (searchInput) searchInput.placeholder = t("searchPlaceholder");

    const nameIn = document.getElementById("senderName");
    const emailIn = document.getElementById("senderEmail");
    const msgIn = document.getElementById("senderMessage");
    if (nameIn) nameIn.placeholder = t("namePlaceholder");
    if (emailIn) emailIn.placeholder = t("emailPlaceholder");
    if (msgIn) msgIn.placeholder = t("messagePlaceholder");
  }

  function renderProfileAndHero() {
    const p = state.data.profile;
    document.getElementById("navBrandName").textContent = loc(p.name);
    document.getElementById("navBrandSub").textContent = `${loc(p.role)} · ${loc(p.experienceShort || p.experienceBadge)}`;

    document.getElementById("heroAvailability").textContent = loc(p.availability);
    document.getElementById("heroRole").textContent = loc(p.role);
    document.getElementById("heroExpBadge").textContent = loc(p.experienceBadge);
    document.getElementById("heroHeadline").innerHTML = loc(p.heroHeadline);
    document.getElementById("heroSummary").textContent = loc(p.heroSummary);

    // Portrait showcase
    const portraitImg = document.getElementById("heroPortraitImg");
    if (portraitImg && p.portrait) {
      portraitImg.src = p.portrait;
      portraitImg.alt = loc(p.name);
    }
    document.getElementById("portraitName").textContent = loc(p.name);
    document.getElementById("portraitRole").textContent = loc(p.role);
    document.getElementById("portraitExpPill").textContent = loc(p.experienceShort || p.experienceBadge);

    const socialsHtml = (p.socials || [])
      .map(
        (s) => `
        <a class="hero-social-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener">
          ${SOCIAL_ICONS[s.id] || ""}
          <span>${escapeHtml(s.name)}</span>
        </a>
      `
      )
      .join("");
    document.getElementById("heroSocials").innerHTML = socialsHtml;

    // About
    document.getElementById("aboutTitle").textContent = loc(p.aboutTitle);
    const paras = (p.aboutParagraphs && (p.aboutParagraphs[state.lang] || p.aboutParagraphs.en)) || [];
    document.getElementById("aboutParagraphs").innerHTML = paras.map((text) => `<p>${escapeHtml(text)}</p>`).join("");
    document.getElementById("aboutCardName").textContent = loc(p.name);
    document.getElementById("aboutCardRole").textContent = loc(p.role);
    document.getElementById("aboutCardLocation").textContent = loc(p.location);
    document.getElementById("aboutCardExp").textContent = loc(p.experienceBadge);
    document.getElementById("aboutCardLangs").textContent = state.lang === "ar" ? "العربية · الإنجليزية" : "Arabic · English";

    // Contact
    document.getElementById("contactEmailDisplay").textContent = p.email || "";
    document.getElementById("contactPhoneDisplay").textContent = p.phone || "";
    document.getElementById("contactLocationDisplay").textContent = loc(p.location);
    const waBtn = document.getElementById("whatsappDirectBtn");
    if (waBtn) waBtn.href = p.whatsapp || "#";

    document.getElementById("contactSocials").innerHTML = (p.socials || [])
      .map(
        (s) => `
        <a class="social-pill" href="${escapeHtml(s.url)}" target="_blank" rel="noopener">
          ${SOCIAL_ICONS[s.id] || ""}
          <span>${escapeHtml(s.name)}</span>
          <span style="opacity:0.6;font-size:0.76rem;direction:ltr;">${escapeHtml(s.handle || "↗")}</span>
        </a>
      `
      )
      .join("");

    document.getElementById("footerCopy").textContent = `© ${new Date().getFullYear()} ${loc(p.name)}. ${t("footerRights")}`;
    document.title = `${loc(p.name)} — ${loc(p.role)} (${loc(p.experienceBadge)})`;
  }

  function renderMarquee() {
    const items = (state.data.marqueeItems && (state.data.marqueeItems[state.lang] || state.data.marqueeItems.en)) || [];
    const doubled = [...items, ...items, ...items, ...items];
    document.getElementById("marqueeTrack").innerHTML = doubled
      .map((item) => `<span class="marquee-item">${escapeHtml(item)} <span class="marquee-star">✦</span></span>`)
      .join("");
  }

  function renderStats() {
    document.getElementById("statsGrid").innerHTML = (state.data.stats || [])
      .map((s) => {
        const val = String(s.value || "");
        const suffixMatch = val.match(/[+%]$/);
        const suffix = suffixMatch ? suffixMatch[0] : "";
        const numPart = suffix ? val.slice(0, -1) : val;
        return `
          <div class="stat-card reveal revealed">
            <div class="stat-value">${escapeHtml(numPart)}${suffix ? `<span>${escapeHtml(suffix)}</span>` : ""}</div>
            <div class="stat-label">${escapeHtml(loc(s.label))}</div>
          </div>
        `;
      })
      .join("");
  }

  function getFilteredProjects() {
    const q = state.search.trim().toLowerCase();
    return (state.data.projects || []).filter((proj) => {
      const catMatch = state.category === "all" || proj.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        loc(proj.title),
        proj.title && proj.title.en,
        proj.title && proj.title.ar,
        loc(proj.shortDesc),
        proj.client,
        proj.year,
        getCategoryLabel(proj.category),
        ...(proj.tools || [])
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderFilters() {
    const pillsWrap = document.getElementById("filterPills");
    const projects = state.data.projects || [];
    const visibleCats = (state.data.categories || []).filter((cat) => {
      if (cat.id === "all") return true;
      return projects.some((p) => p.category === cat.id);
    });
    if (!visibleCats.some((c) => c.id === state.category)) {
      state.category = "all";
    }
    pillsWrap.innerHTML = visibleCats
      .map((cat) => {
        const count = cat.id === "all" ? projects.length : projects.filter((p) => p.category === cat.id).length;
        return `
          <button type="button" class="filter-pill ${state.category === cat.id ? "active" : ""}" data-cat="${escapeHtml(cat.id)}" role="tab" aria-selected="${state.category === cat.id}">
            <span>${escapeHtml(loc(cat.label))}</span>
            <span class="filter-count">${count}</span>
          </button>
        `;
      })
      .join("");

    pillsWrap.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-cat");
        renderFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const container = document.getElementById("projectsContainer");
    const list = getFilteredProjects();

    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state">
          <p style="margin:0 0 16px;">${escapeHtml(t("noResults"))}</p>
          <button type="button" class="btn btn-secondary btn-sm" id="resetFilterBtn">${escapeHtml(t("resetFilters"))}</button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFilterBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.category = "all";
          state.search = "";
          document.getElementById("projectSearch").value = "";
          renderFilters();
          renderProjects();
        });
      }
      return;
    }

    if (state.view === "list") {
      container.innerHTML = `
        <div class="projects-list">
          ${list
            .map(
              (proj) => `
            <article class="project-list-row" data-project-id="${escapeHtml(proj.id)}" tabindex="0">
              <span class="list-year">${escapeHtml(proj.year)}</span>
              <img class="list-thumb" src="${escapeHtml(proj.image)}" alt="${escapeHtml(loc(proj.title))}" loading="lazy" />
              <div class="list-title">${escapeHtml(loc(proj.title))}</div>
              <div class="list-client">${escapeHtml(proj.client)}</div>
              <div class="list-cat">${escapeHtml(getCategoryLabel(proj.category))}</div>
              <div class="list-arrow" aria-hidden="true">↗</div>
            </article>
          `
            )
            .join("")}
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="projects-grid">
          ${list
            .map(
              (proj) => `
            <article class="project-card" data-project-id="${escapeHtml(proj.id)}" tabindex="0">
              <div class="project-thumb-wrap">
                <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(loc(proj.title))}" loading="lazy" />
                <span class="project-category-chip">${escapeHtml(getCategoryLabel(proj.category))}</span>
                <span class="project-year-chip">${escapeHtml(proj.year)}</span>
                <div class="project-thumb-overlay">
                  <span class="view-case-pill">${escapeHtml(t("viewCaseStudy"))}</span>
                </div>
              </div>
              <div class="project-body">
                <div class="project-meta-row">
                  <span class="project-client">${escapeHtml(proj.client)}</span>
                  <div class="palette-dots" aria-label="Color palette">
                    ${(proj.palette || [])
                      .slice(0, 4)
                      .map((hex) => `<span class="palette-dot" style="background:${escapeHtml(hex)}" title="${escapeHtml(hex)}"></span>`)
                      .join("")}
                  </div>
                </div>
                <h3 class="project-title">${escapeHtml(loc(proj.title))}</h3>
                <p class="project-desc">${escapeHtml(loc(proj.shortDesc))}</p>
                <div class="project-tags">
                  ${(proj.tools || [])
                    .slice(0, 4)
                    .map((tool) => `<span class="tag-chip">${escapeHtml(tool)}</span>`)
                    .join("")}
                </div>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      `;
    }

    container.querySelectorAll("[data-project-id]").forEach((card) => {
      const open = () => openCaseModalById(card.getAttribute("data-project-id"));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderToolsAndSkills() {
    // 1. Software & Tools (with app icons)
    document.getElementById("softwareList").innerHTML = (state.data.softwareTools || [])
      .map(
        (tool) => `
        <div class="software-card">
          ${SOFTWARE_ICONS[tool.id] || `<div class="software-icon" style="background:var(--brand-gradient);color:#fff;">${escapeHtml(tool.name.slice(0, 2))}</div>`}
          <div class="software-info">
            <div class="software-top">
              <span class="software-name">${escapeHtml(tool.name)}</span>
              <span class="software-role">${escapeHtml(loc(tool.role))}</span>
            </div>
            <div class="skill-bar-track">
              <div class="skill-bar-fill" style="--level:${Number(tool.level) || 90}%"></div>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    // 2. Separated Design & Production Skills
    document.getElementById("craftSkillsList").innerHTML = (state.data.designSkills || [])
      .map(
        (sk) => `
        <div class="craft-skill-card">
          <div class="craft-skill-icon">${SKILL_ICONS[sk.icon] || SKILL_ICONS.brand}</div>
          <div>
            <h4 class="craft-skill-title">${escapeHtml(loc(sk.title))}</h4>
            <p class="craft-skill-desc">${escapeHtml(loc(sk.desc))}</p>
          </div>
        </div>
      `
      )
      .join("");
  }

  function syncExperienceToggleUI() {
    const card = document.getElementById("experienceToggleCard");
    const collapsible = document.getElementById("experienceCollapsible");
    const btn = document.getElementById("toggleExperienceBtn");
    const label = document.getElementById("toggleExperienceLabel");
    if (!card || !collapsible || !btn || !label) return;

    card.classList.toggle("is-open", state.experienceOpen);
    collapsible.classList.toggle("open", state.experienceOpen);
    collapsible.setAttribute("aria-hidden", String(!state.experienceOpen));
    btn.setAttribute("aria-expanded", String(state.experienceOpen));

    const rolesCount = (state.data.experience || []).length;
    if (state.experienceOpen) {
      label.textContent = t("expHideShort");
    } else {
      label.textContent =
        state.lang === "ar"
          ? `عرض التسلسل الوظيفي بالكامل (${rolesCount} خبرات)`
          : `View Full Experience (${rolesCount} Roles)`;
    }
  }

  function renderExperienceAndCredentials() {
    const quickPillsEl = document.getElementById("expQuickPills");
    if (quickPillsEl) {
      const rolesCount = (state.data.experience || []).length;
      const pills =
        state.lang === "ar"
          ? [`${rolesCount} محطات وظيفية`, "٢٠١٨ — الآن", "جامعة الأزهر", "دبلومات Adobe Academy"]
          : [`${rolesCount} Career Roles`, "2018 — Present", "Al Azhar University", "2 Adobe Academy Diplomas"];
      quickPillsEl.innerHTML = pills.map((txt) => `<span class="exp-quick-pill">${escapeHtml(txt)}</span>`).join("");
    }
    syncExperienceToggleUI();

    document.getElementById("experienceTimeline").innerHTML = (state.data.experience || [])
      .map((exp) => {
        const bullets = (exp.highlights && (exp.highlights[state.lang] || exp.highlights.en)) || [];
        return `
          <article class="timeline-item">
            <div>
              <div class="timeline-period">${escapeHtml(loc(exp.period))}</div>
              ${exp.type ? `<span class="timeline-type">${escapeHtml(loc(exp.type))}</span>` : ""}
            </div>
            <div>
              <h3 class="timeline-role">${escapeHtml(loc(exp.role))}</h3>
              <div class="timeline-company">${escapeHtml(loc(exp.company))}</div>
              <p class="timeline-desc">${escapeHtml(loc(exp.description))}</p>
              ${
                bullets.length
                  ? `<ul class="timeline-highlights">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    document.getElementById("educationList").innerHTML = (state.data.education || [])
      .map(
        (ed) => `
        <div class="award-row">
          <div class="award-meta"><span>${escapeHtml(loc(ed.period))}</span></div>
          <div class="award-title">${escapeHtml(loc(ed.degree))}</div>
          <div class="award-sub">${escapeHtml(loc(ed.institution))}</div>
        </div>
      `
      )
      .join("");

    document.getElementById("coursesList").innerHTML = (state.data.courses || [])
      .map(
        (cr) => `
        <div class="award-row">
          <div class="award-meta"><span>${escapeHtml(loc(cr.period))}</span></div>
          <div class="award-title">${escapeHtml(loc(cr.title))}</div>
          <div class="award-sub">${escapeHtml(loc(cr.place))}</div>
        </div>
      `
      )
      .join("");

    document.getElementById("languagesList").innerHTML = (state.data.languagesAndOs || [])
      .map(
        (item) => `
        <div class="award-row">
          <div class="award-meta">
            <span>${escapeHtml(loc(item.label))}</span>
            <span style="color:var(--text);">${escapeHtml(loc(item.value))}</span>
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderServicesAndTestimonials() {
    document.getElementById("servicesGrid").innerHTML = (state.data.services || [])
      .map((srv) => {
        const items = (srv.items && (srv.items[state.lang] || srv.items.en)) || [];
        return `
          <article class="service-card">
            <div class="service-num">${escapeHtml(srv.number)}</div>
            <h3 class="service-title">${escapeHtml(loc(srv.title))}</h3>
            <p class="service-desc">${escapeHtml(loc(srv.desc))}</p>
            <ul class="service-list">
              ${items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
            </ul>
          </article>
        `;
      })
      .join("");

    document.getElementById("processGrid").innerHTML = (state.data.process || [])
      .map(
        (pr) => `
        <article class="process-card">
          <div class="process-step">${escapeHtml(pr.step)}</div>
          <h4 class="process-title">${escapeHtml(loc(pr.title))}</h4>
          <p class="process-desc">${escapeHtml(loc(pr.desc))}</p>
        </article>
      `
      )
      .join("");

    document.getElementById("testimonialsGrid").innerHTML = (state.data.testimonials || [])
      .map(
        (tm) => `
        <article class="testimonial-card">
          <div>
            <div class="quote-mark">“</div>
            <p class="testimonial-quote">${escapeHtml(loc(tm.quote))}</p>
          </div>
          <div class="testimonial-author">
            <div class="author-name">${escapeHtml(loc(tm.author))}</div>
            <div class="author-role">${escapeHtml(loc(tm.title))}</div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderScopeChips() {
    const scopes = UI_TEXT[state.lang].scopes;
    const wrap = document.getElementById("scopeChips");
    wrap.innerHTML = scopes
      .map(
        (label) =>
          `<button type="button" class="scope-chip ${state.selectedScopes.includes(label) ? "selected" : ""}" data-scope="${escapeHtml(label)}">${escapeHtml(label)}</button>`
      )
      .join("");

    wrap.querySelectorAll(".scope-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sc = btn.getAttribute("data-scope");
        if (state.selectedScopes.includes(sc)) {
          state.selectedScopes = state.selectedScopes.filter((s) => s !== sc);
        } else {
          state.selectedScopes.push(sc);
        }
        renderScopeChips();
      });
    });
  }

  // =========================================================================
  // CASE STUDY MODAL
  // =========================================================================
  function openCaseModalById(projectId) {
    const idx = state.data.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return;
    state.activeCaseIndex = idx;
    populateCaseModal(state.data.projects[idx]);
    document.getElementById("caseModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function populateCaseModal(proj) {
    document.getElementById("caseModalCategory").textContent = getCategoryLabel(proj.category);
    document.getElementById("caseModalYear").textContent = proj.year;
    document.getElementById("caseModalTitle").textContent = loc(proj.title);

    const extBtn = document.getElementById("caseModalExternal");
    if (proj.link) {
      extBtn.style.display = "inline-flex";
      extBtn.href = proj.link;
      extBtn.textContent = t("externalLink");
    } else {
      extBtn.style.display = "none";
    }

    const heroImg = document.getElementById("caseModalHeroImg");
    const gallery = Array.isArray(proj.gallery) && proj.gallery.length ? proj.gallery : [proj.image];
    heroImg.src = gallery[0];
    heroImg.alt = loc(proj.title);

    const thumbsWrap = document.getElementById("caseGalleryThumbs");
    if (gallery.length > 1) {
      thumbsWrap.style.display = "flex";
      thumbsWrap.innerHTML = gallery
        .map(
          (src, idx) =>
            `<button type="button" class="case-gallery-thumb ${idx === 0 ? "active" : ""}" data-src="${escapeHtml(src)}"><img src="${escapeHtml(src)}" alt="" /></button>`
        )
        .join("");
      thumbsWrap.querySelectorAll(".case-gallery-thumb").forEach((btn) => {
        btn.addEventListener("click", () => {
          heroImg.src = btn.getAttribute("data-src");
          thumbsWrap.querySelectorAll(".case-gallery-thumb").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    } else {
      thumbsWrap.style.display = "none";
      thumbsWrap.innerHTML = "";
    }

    document.getElementById("caseMetaGrid").innerHTML = `
      <div>
        <div class="case-meta-label">${escapeHtml(t("metaClient"))}</div>
        <div class="case-meta-val">${escapeHtml(proj.client)}</div>
      </div>
      <div>
        <div class="case-meta-label">${escapeHtml(t("metaRole"))}</div>
        <div class="case-meta-val">${escapeHtml(t("roleLead"))}</div>
      </div>
      <div>
        <div class="case-meta-label">${escapeHtml(t("metaYear"))}</div>
        <div class="case-meta-val">${escapeHtml(proj.year)}</div>
      </div>
      <div>
        <div class="case-meta-label">${escapeHtml(t("metaDiscipline"))}</div>
        <div class="case-meta-val">${escapeHtml(getCategoryLabel(proj.category))}</div>
      </div>
    `;

    document.getElementById("caseOverview").textContent = loc(proj.overview) || loc(proj.shortDesc);
    document.getElementById("caseChallenge").textContent = loc(proj.challenge) || "—";
    document.getElementById("caseDirection").textContent = loc(proj.direction) || "—";

    const delivList = (proj.deliverables && (proj.deliverables[state.lang] || proj.deliverables.en)) || [];
    document.getElementById("caseDeliverables").innerHTML = delivList.map((d) => `<li>${escapeHtml(d)}</li>`).join("");

    const swatchWrap = document.getElementById("caseSwatches");
    swatchWrap.innerHTML = (proj.palette || [])
      .map(
        (hex) => `
        <button type="button" class="swatch-btn" data-hex="${escapeHtml(hex)}">
          <span class="swatch-box" style="background:${escapeHtml(hex)}"></span>
          <span>${escapeHtml(hex.toUpperCase())}</span>
        </button>
      `
      )
      .join("");
    swatchWrap.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hex = btn.getAttribute("data-hex");
        copyToClipboard(hex, `${t("copiedHex")} ${hex}`);
      });
    });

    document.getElementById("caseTools").innerHTML = (proj.tools || [])
      .map((tool) => `<span class="tag-chip">${escapeHtml(tool)}</span>`)
      .join("");

    document.getElementById("prevCaseBtn").textContent = t("prevProject");
    document.getElementById("nextCaseBtn").textContent = t("nextProject");
  }

  function closeCaseModal() {
    document.getElementById("caseModal").classList.remove("open");
    document.body.style.overflow = "";
    state.activeCaseIndex = -1;
  }

  function navigateCase(delta) {
    if (state.activeCaseIndex === -1 || !state.data.projects.length) return;
    const total = state.data.projects.length;
    state.activeCaseIndex = (state.activeCaseIndex + delta + total) % total;
    populateCaseModal(state.data.projects[state.activeCaseIndex]);
  }

  // =========================================================================
  // CV MODAL (Reflects Full Real CV)
  // =========================================================================
  function openCvModal() {
    const p = state.data.profile;
    const cvArea = document.getElementById("cvPrintArea");
    const paras = (p.aboutParagraphs && (p.aboutParagraphs[state.lang] || p.aboutParagraphs.en)) || [];

    cvArea.innerHTML = `
      <div class="cv-header">
        <div>
          <h2 class="cv-name">${escapeHtml(loc(p.name))}</h2>
          <div class="cv-role">${escapeHtml(loc(p.role))} · ${escapeHtml(loc(p.experienceBadge))}</div>
        </div>
        <div class="cv-contact-col">
          <div>${escapeHtml(p.email)}</div>
          <div style="direction:ltr;">${escapeHtml(p.phone)}</div>
          <div>${escapeHtml(loc(p.location))}</div>
          <div>${escapeHtml(p.website || "")}</div>
        </div>
      </div>

      <div class="cv-grid">
        <div>
          <h3 class="cv-section-title">${escapeHtml(t("cvSummary"))}</h3>
          <p style="font-size:0.86rem;line-height:1.65;color:#333;margin:0 0 20px;">${escapeHtml(paras[0] || loc(p.heroSummary))}</p>

          <h3 class="cv-section-title">${escapeHtml(t("cvExperience"))}</h3>
          ${(state.data.experience || [])
            .map(
              (exp) => `
            <div class="cv-entry">
              <div class="cv-entry-head">
                <span>${escapeHtml(loc(exp.role))} ${exp.type ? `(${escapeHtml(loc(exp.type))})` : ""}</span>
                <span style="color:#2056dd;">${escapeHtml(loc(exp.period))}</span>
              </div>
              <div class="cv-entry-sub">${escapeHtml(loc(exp.company))}</div>
              <p>${escapeHtml(loc(exp.description))}</p>
            </div>
          `
            )
            .join("")}
        </div>

        <div>
          <h3 class="cv-section-title">${escapeHtml(t("cvSoftware"))}</h3>
          <div class="cv-pill-list">
            ${(state.data.softwareTools || [])
              .map((sw) => `<span class="cv-pill">${escapeHtml(sw.name)}</span>`)
              .join("")}
          </div>

          <h3 class="cv-section-title">${escapeHtml(t("cvSkills"))}</h3>
          <div class="cv-pill-list">
            ${(state.data.designSkills || [])
              .map((sk) => `<span class="cv-pill">${escapeHtml(loc(sk.title))}</span>`)
              .join("")}
          </div>

          <h3 class="cv-section-title">${escapeHtml(t("cvEducation"))}</h3>
          ${(state.data.education || [])
            .map(
              (ed) => `
            <div class="cv-entry" style="margin-bottom:10px;">
              <div style="font-weight:800;font-size:0.86rem;">${escapeHtml(loc(ed.degree))}</div>
              <div style="font-size:0.78rem;color:#555;">${escapeHtml(loc(ed.institution))} · ${escapeHtml(loc(ed.period))}</div>
            </div>
          `
            )
            .join("")}
          ${(state.data.courses || [])
            .map(
              (cr) => `
            <div class="cv-entry" style="margin-bottom:10px;">
              <div style="font-weight:700;font-size:0.84rem;">${escapeHtml(loc(cr.title))}</div>
              <div style="font-size:0.77rem;color:#666;">${escapeHtml(loc(cr.place))} · ${escapeHtml(loc(cr.period))}</div>
            </div>
          `
            )
            .join("")}

          <h3 class="cv-section-title" style="margin-top:16px;">${escapeHtml(t("cvLanguages"))}</h3>
          ${(state.data.languagesAndOs || [])
            .map(
              (item) => `<div style="font-size:0.82rem;margin-bottom:4px;"><strong>${escapeHtml(loc(item.label))}:</strong> ${escapeHtml(loc(item.value))}</div>`
            )
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("cvModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCvModal() {
    document.getElementById("cvModal").classList.remove("open");
    document.body.style.overflow = "";
  }

  // =========================================================================
  // INTERACTIONS & INIT
  // =========================================================================
  function renderAll() {
    applyThemeAndLang();
    renderProfileAndHero();
    renderMarquee();
    renderStats();
    renderFilters();
    renderProjects();
    renderToolsAndSkills();
    renderExperienceAndCredentials();
    renderServicesAndTestimonials();
    renderScopeChips();
  }

  function setupEvents() {
    document.getElementById("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY_THEME, state.theme);
      applyThemeAndLang();
    });

    document.getElementById("langToggle").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "ar" : "en";
      state.selectedScopes = [];
      localStorage.setItem(STORAGE_KEY_LANG, state.lang);
      renderAll();
      if (window.StudioEditor && window.StudioEditor.isOpen()) {
        window.StudioEditor.render();
      }
    });

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    mobileBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );

    document.getElementById("projectSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderProjects();
    });

    const gridBtn = document.getElementById("gridViewBtn");
    const listBtn = document.getElementById("listViewBtn");
    gridBtn.addEventListener("click", () => {
      state.view = "grid";
      gridBtn.classList.add("active");
      listBtn.classList.remove("active");
      renderProjects();
    });
    listBtn.addEventListener("click", () => {
      state.view = "list";
      listBtn.classList.add("active");
      gridBtn.classList.remove("active");
      renderProjects();
    });

    document.getElementById("closeCaseModal").addEventListener("click", closeCaseModal);
    document.getElementById("prevCaseBtn").addEventListener("click", () => navigateCase(-1));
    document.getElementById("nextCaseBtn").addEventListener("click", () => navigateCase(1));
    document.getElementById("caseModal").addEventListener("click", (e) => {
      if (e.target.id === "caseModal") closeCaseModal();
    });

    ["openCvBtn", "aboutCvBtn", "footerCvBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", openCvModal);
    });
    document.getElementById("closeCvModal").addEventListener("click", closeCvModal);
    document.getElementById("printCvBtn").addEventListener("click", () => window.print());
    document.getElementById("cvModal").addEventListener("click", (e) => {
      if (e.target.id === "cvModal") closeCvModal();
    });

    document.getElementById("copyEmailBtn").addEventListener("click", () => {
      copyToClipboard(state.data.profile.email, t("copiedEmail"));
    });

    document.getElementById("contactForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const msg = document.getElementById("senderMessage").value.trim();
      const scopes = state.selectedScopes.length ? state.selectedScopes.join(", ") : "Graphic Design Inquiry";
      const subject = encodeURIComponent(`[Portfolio Inquiry] ${scopes} — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nScope: ${scopes}\n\nProject Brief:\n${msg}`);
      showToast(t("emailOpened"));
      window.location.href = `mailto:${state.data.profile.email}?subject=${subject}&body=${body}`;
    });

    document.getElementById("sendWhatsappFormBtn").addEventListener("click", () => {
      const name = document.getElementById("senderName").value.trim() || "Client";
      const msg = document.getElementById("senderMessage").value.trim() || "Hi Zain, I'd love to discuss a design project.";
      const scopes = state.selectedScopes.length ? state.selectedScopes.join(", ") : "Design Project";
      const baseWa = state.data.profile.whatsapp || "https://wa.me/201015315083";
      const text = encodeURIComponent(`Hello Zain! I'm ${name}.\nScope: ${scopes}\n\n${msg}`);
      const sep = baseWa.includes("?") ? "&" : "?";
      showToast(t("waOpened"));
      window.open(`${baseWa}${sep}text=${text}`, "_blank", "noopener");
    });

    const toggleExpBtn = document.getElementById("toggleExperienceBtn");
    if (toggleExpBtn) {
      toggleExpBtn.addEventListener("click", () => {
        state.experienceOpen = !state.experienceOpen;
        syncExperienceToggleUI();
      });
    }
    const collapseBottomBtn = document.getElementById("collapseExperienceBottomBtn");
    if (collapseBottomBtn) {
      collapseBottomBtn.addEventListener("click", () => {
        state.experienceOpen = false;
        syncExperienceToggleUI();
        const expSec = document.getElementById("experience");
        if (expSec) expSec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    ["openStudioBtn", "footerStudioBtn", "quickAddProjectBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", () => {
          if (window.StudioEditor) {
            window.StudioEditor.open("projects");
          }
        });
      }
    });

    // Admin-only Studio visibility:
    // - On published domains (e.g. github.io), hidden from visitors unless ?studio=1 or Ctrl+Shift+E
    // - On localhost / file://, visible by default for convenient local editing
    const params = new URLSearchParams(window.location.search);
    const isLocalHost =
      window.location.protocol === "file:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const studioQueryOn = params.get("studio") === "1" || params.get("admin") === "1";
    if (studioQueryOn) {
      sessionStorage.setItem("zain_studio_unlocked", "1");
    }
    const studioUnlocked = isLocalHost || sessionStorage.getItem("zain_studio_unlocked") === "1";
    if (!studioUnlocked) {
      document.body.classList.add("visitor-mode");
    }

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        sessionStorage.setItem("zain_studio_unlocked", "1");
        document.body.classList.remove("visitor-mode");
        if (window.StudioEditor) {
          if (window.StudioEditor.isOpen()) window.StudioEditor.close();
          else window.StudioEditor.open("projects");
        }
        return;
      }
      if (e.key === "Escape") {
        closeCaseModal();
        closeCvModal();
        if (window.StudioEditor) window.StudioEditor.close();
      } else if (state.activeCaseIndex !== -1 && e.key === "ArrowRight") {
        navigateCase(state.lang === "ar" ? -1 : 1);
      } else if (state.activeCaseIndex !== -1 && e.key === "ArrowLeft") {
        navigateCase(state.lang === "ar" ? 1 : -1);
      }
    });

    // Scroll reveal observer
    const revealVisibleOrPassed = () => {
      document.querySelectorAll(".reveal:not(.revealed)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight + 60) {
          el.classList.add("revealed");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    revealVisibleOrPassed();
    window.addEventListener("scroll", revealVisibleOrPassed, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(revealVisibleOrPassed, 120));

    // Ambient desktop cursor
    const dot = document.getElementById("cursorDot");
    if (dot && window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("mousemove", (e) => {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        dot.classList.add("visible");
      });
      document.addEventListener("mouseover", (e) => {
        if (e.target.closest("a, button, .project-card, .project-list-row")) {
          dot.classList.add("hovering");
        } else {
          dot.classList.remove("hovering");
        }
      });
      document.addEventListener("mouseleave", () => dot.classList.remove("visible"));
    }
  }

  window.ZainPortfolio = {
    getData: () => JSON.parse(JSON.stringify(state.data)),
    setData: saveData,
    resetData,
    getLang: () => state.lang,
    showToast,
    rerenderAll: renderAll
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderAll();
    setupEvents();
  });
})();
