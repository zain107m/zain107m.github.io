/**
 * ============================================================================
 * PORTFOLIO STUDIO MANAGER — FULL ZERO-CODE EDITOR + 1-CLICK GITHUB PUBLISH
 * ============================================================================
 * Lets Zain visually edit Projects, Profile/Portrait, Experience, Stats, and
 * Services with zero coding, upload laptop images, and publish directly to his
 * GitHub repository (auto-updating GitHub Pages in ~30 seconds).
 * ============================================================================
 */

(function () {
  const GH_SETTINGS_KEY = "zain_portfolio_gh_settings_v1";
  const PASS_SESSION_KEY = "zain_studio_pass_ok_v1";

  let activeTab = "projects";
  let editingProjectId = null;
  let editingExpIndex = -1;
  let uploadedImagePreview = "";
  let uploadedImageFileName = "";
  let uploadedPortraitPreview = "";
  let uploadedPortraitFileName = "";

  // Map of repo relative path (e.g. "assets/images/proj-123.jpg") -> { base64, dataUrl }
  const pendingUploads = {};
  let ghStatusHtml = "";
  let ghStatusKind = "";

  function isAr() {
    return window.ZainPortfolio && window.ZainPortfolio.getLang() === "ar";
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeFilename(name) {
    const extMatch = String(name || "image.jpg").match(/\.(jpg|jpeg|png|webp|svg|gif)$/i);
    const ext = extMatch ? extMatch[0].toLowerCase() : ".jpg";
    const base = String(name || "upload")
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36) || "image";
    return `${base}-${Date.now().toString(36)}${ext}`;
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  /* Pure-JS SHA-256 fallback so hashing works identically on https://, localhost, and file:// */
  function sha256Fallback(ascii) {
    function rightRotate(v, amt) { return (v >>> amt) | (v << (32 - amt)); }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const bytes = new TextEncoder().encode(ascii);
    const asciiBitLength = bytes.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    const padded = Array.from(bytes);
    padded.push(0x80);
    while ((padded.length % 64) !== 56) padded.push(0);
    for (let i = 0; i < padded.length; i++) {
      words[i >> 2] |= padded[i] << ((3 - (i % 4)) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength | 0;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j >= 0; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(text) {
    const str = String(text || "");
    if (window.crypto && window.crypto.subtle) {
      try {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch (e) {}
    }
    return sha256Fallback(str);
  }

  function getPasscodeHash() {
    const data = window.ZainPortfolio ? window.ZainPortfolio.getData() : null;
    return (data && data.security && data.security.passcodeHash) || "";
  }

  function isLocked() {
    const hash = getPasscodeHash();
    if (!hash) return false;
    return sessionStorage.getItem(PASS_SESSION_KEY) !== hash;
  }

  function loadGhSettings() {
    try {
      const raw = localStorage.getItem(GH_SETTINGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { owner: "zain107m", repo: "zain107m.github.io", branch: "main", token: "" };
  }

  function saveGhSettings(cfg) {
    try {
      localStorage.setItem(GH_SETTINGS_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function open(tab) {
    if (tab) activeTab = tab;
    const drawer = document.getElementById("studioDrawer");
    if (!drawer) return;
    drawer.classList.add("open");
    document.body.style.overflow = "hidden";
    render();
  }

  function close() {
    const drawer = document.getElementById("studioDrawer");
    if (!drawer) return;
    drawer.classList.remove("open");
    document.body.style.overflow = "";
    editingProjectId = null;
    editingExpIndex = -1;
    uploadedImagePreview = "";
    uploadedImageFileName = "";
    uploadedPortraitPreview = "";
    uploadedPortraitFileName = "";
  }

  function isOpen() {
    const drawer = document.getElementById("studioDrawer");
    return !!(drawer && drawer.classList.contains("open"));
  }

  function renderLockScreen(container) {
    const ar = isAr();
    const tabsBar = document.querySelector(".drawer-tabs");
    if (tabsBar) tabsBar.style.display = "none";

    container.innerHTML = `
      <div style="max-width:380px;margin:48px auto 0;text-align:center;">
        <div style="width:62px;height:62px;margin:0 auto 18px;border-radius:18px;background:var(--brand-gradient);display:grid;place-items:center;box-shadow:0 12px 32px var(--accent-glow);">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:800;">
          ${ar ? "لوحة التحكم مقفولة بكلمة سر" : "Studio Locked"}
        </h3>
        <p style="margin:0 0 22px;font-size:0.88rem;color:var(--text-muted);line-height:1.65;">
          ${ar ? "أدخل الـ Passcode الخاص بك لفتح أدوات تعديل البورتفوليو." : "Enter your Studio passcode to access portfolio editing tools."}
        </p>

        <form id="studioUnlockForm" style="text-align:start;">
          <div class="form-group">
            <label for="studioUnlockInput">${ar ? "كلمة السر (Passcode)" : "Passcode"}</label>
            <input type="password" id="studioUnlockInput" class="form-control" autocomplete="off" required placeholder="••••••••" />
          </div>
          <div id="studioUnlockError" style="color:#fca5a5;font-size:0.83rem;font-weight:700;margin:-6px 0 12px;min-height:18px;"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">
            ${ar ? "فتح لوحة Studio 🔓" : "Unlock Studio 🔓"}
          </button>
        </form>
      </div>
    `;

    const inputEl = document.getElementById("studioUnlockInput");
    if (inputEl) setTimeout(() => inputEl.focus(), 60);

    document.getElementById("studioUnlockForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const entered = document.getElementById("studioUnlockInput").value;
      const enteredHash = await sha256Hex(entered);
      const expectedHash = getPasscodeHash();
      if (enteredHash === expectedHash) {
        sessionStorage.setItem(PASS_SESSION_KEY, expectedHash);
        window.ZainPortfolio.showToast(ar ? "تم فتح لوحة التحكم بنجاح!" : "Studio unlocked!");
        render();
      } else {
        const err = document.getElementById("studioUnlockError");
        if (err) err.textContent = ar ? "كلمة السر غير صحيحة، حاول مرة أخرى." : "Incorrect passcode. Please try again.";
        inputEl.value = "";
        inputEl.focus();
      }
    });
  }

  function render() {
    const content = document.getElementById("studioContent");
    if (!content) return;

    const tabsBar = document.querySelector(".drawer-tabs");
    if (isLocked()) {
      renderLockScreen(content);
      return;
    }
    if (tabsBar) tabsBar.style.display = "flex";

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-studio-tab") === activeTab);
    });

    if (activeTab === "projects") renderProjectsTab(content);
    else if (activeTab === "profile") renderProfileTab(content);
    else if (activeTab === "experience") renderExperienceTab(content);
    else if (activeTab === "services") renderServicesTab(content);
    else renderExportTab(content);
  }

  // =========================================================================
  // TAB 1: PROJECTS
  // =========================================================================
  function renderProjectsTab(container) {
    const data = window.ZainPortfolio.getData();
    const ar = isAr();
    const editingProj = editingProjectId ? data.projects.find((p) => p.id === editingProjectId) : null;

    const listHtml = data.projects
      .map(
        (p, idx) => `
      <div class="studio-project-item">
        <img src="${esc(p.image)}" alt="" />
        <div class="studio-project-info">
          <strong>${esc(ar ? (p.title.ar || p.title.en) : (p.title.en || p.title.ar))}</strong>
          <span>${esc(p.client)} · ${esc(p.year)} · ${esc(p.category)}</span>
        </div>
        <button type="button" class="icon-btn" data-edit-proj="${esc(p.id)}" title="${ar ? "تعديل" : "Edit"}">✎</button>
        ${idx > 0 ? `<button type="button" class="icon-btn" data-up-proj="${idx}" title="${ar ? "أعلى" : "Move Up"}">↑</button>` : ""}
        <button type="button" class="icon-btn" data-del-proj="${esc(p.id)}" title="${ar ? "حذف" : "Delete"}" style="color:#f87171;">✕</button>
      </div>
    `
      )
      .join("");

    const catOptions = (data.categories || [])
      .filter((c) => c.id !== "all")
      .map(
        (c) =>
          `<option value="${esc(c.id)}" ${editingProj && editingProj.category === c.id ? "selected" : ""}>${esc(ar ? c.label.ar : c.label.en)}</option>`
      )
      .join("");

    const currentImgVal = uploadedImagePreview
      ? uploadedImageFileName
      : (editingProj ? editingProj.image : "");

    container.innerHTML = `
      <div class="studio-hint">
        ${
          ar
            ? "أضف مشاريعك أو عدّلها هنا بالماوس بدون أي كود. يمكنك رفع صورة من اللاب مباشرة أو وضع رابط صورة بيهانس، وبعد ما تخلص اضغط <strong>النشر على GitHub</strong>."
            : "Add or edit projects visually with zero code. Upload an image directly from your laptop or paste a Behance cover URL, then hit <strong>GitHub Publish</strong>."
        }
      </div>

      <h4 style="margin:0 0 12px;">${editingProj ? (ar ? "تعديل المشروع" : "Edit Project") : (ar ? "إضافة مشروع جديد" : "Add New Project")}</h4>

      <form id="studioProjectForm">
        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "عنوان المشروع (إنجليزي)" : "Title (English)"}</label>
            <input type="text" id="spTitleEn" class="form-control" required value="${esc(editingProj ? editingProj.title.en : "")}" placeholder="e.g. Brand Name — Identity" />
          </div>
          <div class="form-group">
            <label>${ar ? "عنوان المشروع (عربي)" : "Title (Arabic)"}</label>
            <input type="text" id="spTitleAr" class="form-control" value="${esc(editingProj ? editingProj.title.ar : "")}" placeholder="مثال: اسم العلامة — هوية بصرية" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "اسم العميل" : "Client"}</label>
            <input type="text" id="spClient" class="form-control" required value="${esc(editingProj ? editingProj.client : "")}" placeholder="Client / Brand Name" />
          </div>
          <div class="form-group">
            <label>${ar ? "التصنيف" : "Category"}</label>
            <select id="spCategory" class="form-control">${catOptions}</select>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "السنة" : "Year"}</label>
            <input type="text" id="spYear" class="form-control" value="${esc(editingProj ? editingProj.year : String(new Date().getFullYear()))}" />
          </div>
          <div class="form-group">
            <label>${ar ? "رابط بيهانس للمشروع" : "Behance Project Link"}</label>
            <input type="url" id="spLink" class="form-control" value="${esc(editingProj ? editingProj.link : "")}" placeholder="https://www.behance.net/gallery/..." />
          </div>
        </div>

        <div class="form-group">
          <label>${ar ? "صورة الغلاف (ارفع من اللاب أو الصق رابط صورة)" : "Cover Image (Upload from laptop or paste URL)"}</label>
          <input type="file" id="spImageFile" accept="image/*" class="form-control" style="padding:8px;margin-bottom:8px;" />
          <input type="text" id="spImagePath" class="form-control" value="${esc(currentImgVal)}" placeholder="assets/images/my-project.jpg or https://..." />
          ${uploadedImagePreview ? `<div style="margin-top:8px;"><span class="studio-badge-pending">${ar ? "✓ صورة جاهزة للرفع على GitHub:" : "✓ Ready to upload to GitHub:"} ${esc(uploadedImageFileName)}</span></div>` : ""}
        </div>

        <div class="form-group">
          <label>${ar ? "وصف مختصر (إنجليزي)" : "Short Description (English)"}</label>
          <textarea id="spDescEn" class="form-control" style="min-height:66px;">${esc(editingProj ? editingProj.shortDesc.en : "")}</textarea>
        </div>

        <div class="form-group">
          <label>${ar ? "وصف مختصر (عربي)" : "Short Description (Arabic)"}</label>
          <textarea id="spDescAr" class="form-control" style="min-height:66px;">${esc(editingProj ? editingProj.shortDesc.ar : "")}</textarea>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "البرامج (مفصولة بفاصلة)" : "Tools (comma separated)"}</label>
            <input type="text" id="spTools" class="form-control" value="${esc(editingProj ? (editingProj.tools || []).join(", ") : "Adobe Illustrator, Adobe Photoshop")}" />
          </div>
          <div class="form-group">
            <label>${ar ? "ألوان الهوية (HEX مفصولة بفاصلة)" : "Color Palette (HEX, comma separated)"}</label>
            <input type="text" id="spPalette" class="form-control" value="${esc(editingProj ? (editingProj.palette || []).join(", ") : "#08080E, #7E08FC, #2056DD")}" />
          </div>
        </div>

        <div class="form-group">
          <label>${ar ? "المخرجات (مفصولة بفاصلة)" : "Deliverables (comma separated)"}</label>
          <input type="text" id="spDeliverables" class="form-control" value="${esc(editingProj ? ((editingProj.deliverables && editingProj.deliverables.en) || []).join(", ") : "Logo System, Visual Identity, Mockups")}" />
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary btn-sm">${editingProj ? (ar ? "حفظ التعديلات" : "Save Changes") : (ar ? "+ إضافة المشروع" : "+ Add Project")}</button>
          ${editingProj ? `<button type="button" class="btn btn-ghost btn-sm" id="cancelEditProjBtn">${ar ? "إلغاء التعديل" : "Cancel Edit"}</button>` : ""}
        </div>
      </form>

      <hr class="studio-divider" />
      <h4 style="margin:0 0 12px;">${ar ? `المشاريع الحالية (${data.projects.length})` : `Current Projects (${data.projects.length})`}</h4>
      <div>${listHtml}</div>
    `;

    document.getElementById("spImageFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const repoPath = `assets/images/${sanitizeFilename(file.name)}`;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        uploadedImagePreview = dataUrl;
        uploadedImageFileName = repoPath;
        pendingUploads[repoPath] = { base64, dataUrl };
        window.ZainPortfolio.showToast(ar ? "تم تجهيز الصورة للمعاينة والرفع!" : "Image ready for preview & GitHub upload!");
        render();
      };
      reader.readAsDataURL(file);
    });

    const cancelBtn = document.getElementById("cancelEditProjBtn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        editingProjectId = null;
        uploadedImagePreview = "";
        uploadedImageFileName = "";
        render();
      });
    }

    document.getElementById("studioProjectForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEn = document.getElementById("spTitleEn").value.trim();
      const titleAr = document.getElementById("spTitleAr").value.trim() || titleEn;
      const descEn = document.getElementById("spDescEn").value.trim() || titleEn;
      const descAr = document.getElementById("spDescAr").value.trim() || descEn;
      const typedPath = document.getElementById("spImagePath").value.trim();
      const finalImgSrc = uploadedImagePreview || typedPath || "assets/images/project-branding.jpg";
      const finalRepoPath = uploadedImagePreview ? uploadedImageFileName : (typedPath || finalImgSrc);

      const tools = document.getElementById("spTools").value.split(",").map((s) => s.trim()).filter(Boolean);
      const palette = document.getElementById("spPalette").value.split(",").map((s) => s.trim()).filter(Boolean);
      const delivs = document.getElementById("spDeliverables").value.split(",").map((s) => s.trim()).filter(Boolean);

      const nextProj = {
        id: editingProj ? editingProj.id : `proj-${Date.now()}`,
        featured: true,
        category: document.getElementById("spCategory").value,
        year: document.getElementById("spYear").value.trim() || "2026",
        client: document.getElementById("spClient").value.trim(),
        title: { en: titleEn, ar: titleAr },
        shortDesc: { en: descEn, ar: descAr },
        overview: editingProj ? editingProj.overview : { en: descEn, ar: descAr },
        challenge: editingProj ? editingProj.challenge : { en: "Crafting a distinctive visual solution aligned with brand positioning.", ar: "بناء حل بصري متميز يعكس هوية العلامة التجارية بدقة." },
        direction: editingProj ? editingProj.direction : { en: "Developed a cohesive visual language with disciplined typography and high-craft mockups.", ar: "تطوير لغة بصرية متماسكة مع تايبوجرافي محكم وعرض احترافي." },
        deliverables: { en: delivs, ar: delivs },
        tools,
        palette: palette.length ? palette : ["#08080E", "#7E08FC", "#2056DD"],
        image: finalImgSrc,
        _repoImagePath: finalRepoPath,
        gallery: [finalImgSrc],
        link: document.getElementById("spLink").value.trim()
      };

      const nextData = window.ZainPortfolio.getData();
      if (editingProj) {
        const idx = nextData.projects.findIndex((p) => p.id === editingProj.id);
        if (idx !== -1) nextData.projects[idx] = nextProj;
      } else {
        nextData.projects.unshift(nextProj);
      }

      editingProjectId = null;
      uploadedImagePreview = "";
      uploadedImageFileName = "";
      window.ZainPortfolio.setData(nextData);
      window.ZainPortfolio.showToast(ar ? "تم حفظ المشروع! (اضغط النشر على GitHub لتثبيته أونلاين)" : "Project saved! (Publish to GitHub when ready)");
      render();
    });

    container.querySelectorAll("[data-edit-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingProjectId = btn.getAttribute("data-edit-proj");
        uploadedImagePreview = "";
        uploadedImageFileName = "";
        render();
        container.scrollTop = 0;
      });
    });

    container.querySelectorAll("[data-up-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-up-proj"));
        const nextData = window.ZainPortfolio.getData();
        const tmp = nextData.projects[idx - 1];
        nextData.projects[idx - 1] = nextData.projects[idx];
        nextData.projects[idx] = tmp;
        window.ZainPortfolio.setData(nextData);
        render();
      });
    });

    container.querySelectorAll("[data-del-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-proj");
        const nextData = window.ZainPortfolio.getData();
        nextData.projects = nextData.projects.filter((p) => p.id !== id);
        window.ZainPortfolio.setData(nextData);
        window.ZainPortfolio.showToast(ar ? "تم حذف المشروع" : "Project removed");
        render();
      });
    });
  }

  // =========================================================================
  // TAB 2: PROFILE, PORTRAIT & LINKS
  // =========================================================================
  function renderProfileTab(container) {
    const data = window.ZainPortfolio.getData();
    const p = data.profile;
    const ar = isAr();

    container.innerHTML = `
      <form id="studioProfileForm">
        <div class="form-group">
          <label>${ar ? "تغيير الصورة الشخصية (اختياري — ارفع من اللاب)" : "Change Portrait Photo (Optional — Upload from laptop)"}</label>
          <input type="file" id="prPortraitFile" accept="image/*" class="form-control" style="padding:8px;" />
          ${uploadedPortraitPreview ? `<div style="margin-top:8px;"><span class="studio-badge-pending">${ar ? "✓ صورة شخصية جديدة جاهزة:" : "✓ New portrait ready:"} ${esc(uploadedPortraitFileName)}</span></div>` : ""}
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "الاسم (إنجليزي)" : "Full Name (English)"}</label>
            <input type="text" id="prNameEn" class="form-control" value="${esc(p.name.en)}" required />
          </div>
          <div class="form-group">
            <label>${ar ? "الاسم (عربي)" : "Full Name (Arabic)"}</label>
            <input type="text" id="prNameAr" class="form-control" value="${esc(p.name.ar)}" required />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "المسمى الوظيفي (EN)" : "Role (EN)"}</label>
            <input type="text" id="prRoleEn" class="form-control" value="${esc(p.role.en)}" />
          </div>
          <div class="form-group">
            <label>${ar ? "المسمى الوظيفي (AR)" : "Role (AR)"}</label>
            <input type="text" id="prRoleAr" class="form-control" value="${esc(p.role.ar)}" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "سنوات الخبرة (EN)" : "Experience Badge (EN)"}</label>
            <input type="text" id="prExpEn" class="form-control" value="${esc(p.experienceBadge.en)}" />
          </div>
          <div class="form-group">
            <label>${ar ? "سنوات الخبرة (AR)" : "Experience Badge (AR)"}</label>
            <input type="text" id="prExpAr" class="form-control" value="${esc(p.experienceBadge.ar)}" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "البريد الإلكتروني" : "Email"}</label>
            <input type="email" id="prEmail" class="form-control" value="${esc(p.email)}" />
          </div>
          <div class="form-group">
            <label>${ar ? "رقم الهاتف" : "Phone"}</label>
            <input type="text" id="prPhone" class="form-control" value="${esc(p.phone)}" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "رابط واتساب" : "WhatsApp URL"}</label>
            <input type="url" id="prWhatsapp" class="form-control" value="${esc(p.whatsapp)}" />
          </div>
          <div class="form-group">
            <label>${ar ? "الموقع (EN)" : "Location (EN)"}</label>
            <input type="text" id="prLocEn" class="form-control" value="${esc(p.location.en)}" />
          </div>
        </div>

        <div class="form-group">
          <label>${ar ? "نبذة الهيرو (EN)" : "Hero Summary (EN)"}</label>
          <textarea id="prHeroEn" class="form-control" style="min-height:74px;">${esc(p.heroSummary.en)}</textarea>
        </div>

        <div class="form-group">
          <label>${ar ? "نبذة الهيرو (AR)" : "Hero Summary (AR)"}</label>
          <textarea id="prHeroAr" class="form-control" style="min-height:74px;">${esc(p.heroSummary.ar)}</textarea>
        </div>

        <h4 style="margin:18px 0 10px;">${ar ? "روابط السوشيال ميديا" : "Social Links"}</h4>
        ${(p.socials || [])
          .map(
            (s, i) => `
          <div class="form-grid">
            <div class="form-group">
              <label>${esc(s.name)} URL</label>
              <input type="url" class="form-control" data-social-url="${i}" value="${esc(s.url)}" />
            </div>
            <div class="form-group">
              <label>${esc(s.name)} Handle</label>
              <input type="text" class="form-control" data-social-handle="${i}" value="${esc(s.handle)}" />
            </div>
          </div>
        `
          )
          .join("")}

        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:8px;">${ar ? "حفظ بيانات البروفايل" : "Save Profile Info"}</button>
      </form>
    `;

    document.getElementById("prPortraitFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const repoPath = `assets/images/${sanitizeFilename(file.name)}`;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        uploadedPortraitPreview = dataUrl;
        uploadedPortraitFileName = repoPath;
        pendingUploads[repoPath] = { base64, dataUrl };
        window.ZainPortfolio.showToast(ar ? "تم تحميل الصورة الشخصية للمعاينة!" : "Portrait loaded for preview!");
        render();
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("studioProfileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nextData = window.ZainPortfolio.getData();
      if (uploadedPortraitPreview) {
        nextData.profile.portrait = uploadedPortraitPreview;
        nextData.profile._repoPortraitPath = uploadedPortraitFileName;
      }
      nextData.profile.name.en = document.getElementById("prNameEn").value.trim();
      nextData.profile.name.ar = document.getElementById("prNameAr").value.trim();
      nextData.profile.role.en = document.getElementById("prRoleEn").value.trim();
      nextData.profile.role.ar = document.getElementById("prRoleAr").value.trim();
      nextData.profile.experienceBadge.en = document.getElementById("prExpEn").value.trim();
      nextData.profile.experienceBadge.ar = document.getElementById("prExpAr").value.trim();
      nextData.profile.email = document.getElementById("prEmail").value.trim();
      nextData.profile.phone = document.getElementById("prPhone").value.trim();
      nextData.profile.whatsapp = document.getElementById("prWhatsapp").value.trim();
      nextData.profile.location.en = document.getElementById("prLocEn").value.trim();
      nextData.profile.heroSummary.en = document.getElementById("prHeroEn").value.trim();
      nextData.profile.heroSummary.ar = document.getElementById("prHeroAr").value.trim();

      container.querySelectorAll("[data-social-url]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-social-url"));
        if (nextData.profile.socials[i]) nextData.profile.socials[i].url = inp.value.trim();
      });
      container.querySelectorAll("[data-social-handle]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-social-handle"));
        if (nextData.profile.socials[i]) nextData.profile.socials[i].handle = inp.value.trim();
      });

      uploadedPortraitPreview = "";
      uploadedPortraitFileName = "";
      window.ZainPortfolio.setData(nextData);
      window.ZainPortfolio.showToast(ar ? "تم تحديث بيانات البروفايل!" : "Profile updated!");
    });
  }

  // =========================================================================
  // TAB 3: EXPERIENCE
  // =========================================================================
  function renderExperienceTab(container) {
    const data = window.ZainPortfolio.getData();
    const ar = isAr();
    const expList = data.experience || [];
    const cur = editingExpIndex >= 0 ? expList[editingExpIndex] : null;

    container.innerHTML = `
      <h4 style="margin:0 0 12px;">${cur ? (ar ? "تعديل الخبرة الوظيفية" : "Edit Role") : (ar ? "إضافة خبرة وظيفية جديدة" : "Add New Work Experience")}</h4>

      <form id="studioExpForm">
        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "المسمى الوظيفي (EN)" : "Job Title (EN)"}</label>
            <input type="text" id="seRoleEn" class="form-control" required value="${esc(cur ? cur.role.en : "")}" placeholder="e.g. Senior Art Director" />
          </div>
          <div class="form-group">
            <label>${ar ? "المسمى الوظيفي (AR)" : "Job Title (AR)"}</label>
            <input type="text" id="seRoleAr" class="form-control" value="${esc(cur ? cur.role.ar : "")}" placeholder="مثال: مخرج فني أول" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "اسم الشركة / المكان" : "Company / Studio"}</label>
            <input type="text" id="seCompany" class="form-control" required value="${esc(cur ? cur.company.en : "")}" placeholder="Company Name" />
          </div>
          <div class="form-group">
            <label>${ar ? "نوع الدوام" : "Employment Type"}</label>
            <input type="text" id="seType" class="form-control" value="${esc(cur && cur.type ? cur.type.en : "Full-Time")}" placeholder="Full-Time / Part-Time / Freelance" />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "الفترة الزمنية (EN)" : "Period (EN)"}</label>
            <input type="text" id="sePeriodEn" class="form-control" required value="${esc(cur ? cur.period.en : "")}" placeholder="e.g. Jan 2026 — Present" />
          </div>
          <div class="form-group">
            <label>${ar ? "الفترة الزمنية (AR)" : "Period (AR)"}</label>
            <input type="text" id="sePeriodAr" class="form-control" value="${esc(cur ? cur.period.ar : "")}" placeholder="مثال: يناير ٢٠٢٦ — الآن" />
          </div>
        </div>

        <div class="form-group">
          <label>${ar ? "ملخص الدور (EN)" : "Description (EN)"}</label>
          <textarea id="seDescEn" class="form-control" style="min-height:66px;">${esc(cur ? cur.description.en : "")}</textarea>
        </div>

        <div class="form-group">
          <label>${ar ? "ملخص الدور (AR)" : "Description (AR)"}</label>
          <textarea id="seDescAr" class="form-control" style="min-height:66px;">${esc(cur ? cur.description.ar : "")}</textarea>
        </div>

        <div style="display:flex;gap:10px;">
          <button type="submit" class="btn btn-primary btn-sm">${cur ? (ar ? "حفظ التعديلات" : "Save Role") : (ar ? "+ إضافة الخبرة" : "+ Add Role")}</button>
          ${cur ? `<button type="button" class="btn btn-ghost btn-sm" id="cancelEditExpBtn">${ar ? "إلغاء" : "Cancel"}</button>` : ""}
        </div>
      </form>

      <hr class="studio-divider" />
      <h4 style="margin:0 0 12px;">${ar ? `الخبرات المسجلة (${expList.length})` : `Saved Experience (${expList.length})`}</h4>
      ${expList
        .map(
          (item, i) => `
        <div class="studio-mini-card">
          <div class="studio-mini-row">
            <div>
              <strong style="font-size:0.9rem;">${esc(ar ? item.role.ar : item.role.en)}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">${esc(ar ? item.company.ar : item.company.en)} · ${esc(ar ? item.period.ar : item.period.en)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="icon-btn" data-edit-exp="${i}" title="Edit">✎</button>
              <button type="button" class="icon-btn" data-del-exp="${i}" title="Delete" style="color:#f87171;">✕</button>
            </div>
          </div>
        </div>
      `
        )
        .join("")}
    `;

    const cancelExp = document.getElementById("cancelEditExpBtn");
    if (cancelExp) {
      cancelExp.addEventListener("click", () => {
        editingExpIndex = -1;
        render();
      });
    }

    document.getElementById("studioExpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const roleEn = document.getElementById("seRoleEn").value.trim();
      const roleAr = document.getElementById("seRoleAr").value.trim() || roleEn;
      const comp = document.getElementById("seCompany").value.trim();
      const typeEn = document.getElementById("seType").value.trim() || "Full-Time";
      const periodEn = document.getElementById("sePeriodEn").value.trim();
      const periodAr = document.getElementById("sePeriodAr").value.trim() || periodEn;
      const descEn = document.getElementById("seDescEn").value.trim();
      const descAr = document.getElementById("seDescAr").value.trim() || descEn;

      const entry = {
        period: { en: periodEn, ar: periodAr },
        type: { en: typeEn, ar: typeEn === "Part-Time" ? "دوام جزئي" : typeEn === "Freelance" ? "عمل حر" : "دوام كامل" },
        role: { en: roleEn, ar: roleAr },
        company: { en: comp, ar: comp },
        description: { en: descEn, ar: descAr }
      };

      const nextData = window.ZainPortfolio.getData();
      if (editingExpIndex >= 0) {
        nextData.experience[editingExpIndex] = { ...nextData.experience[editingExpIndex], ...entry };
      } else {
        nextData.experience.unshift(entry);
      }
      editingExpIndex = -1;
      window.ZainPortfolio.setData(nextData);
      window.ZainPortfolio.showToast(ar ? "تم حفظ الخبرة الوظيفية!" : "Experience saved!");
      render();
    });

    container.querySelectorAll("[data-edit-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingExpIndex = Number(btn.getAttribute("data-edit-exp"));
        render();
        container.scrollTop = 0;
      });
    });

    container.querySelectorAll("[data-del-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-del-exp"));
        const nextData = window.ZainPortfolio.getData();
        nextData.experience.splice(idx, 1);
        window.ZainPortfolio.setData(nextData);
        window.ZainPortfolio.showToast(ar ? "تم حذف الخبرة" : "Experience removed");
        render();
      });
    });
  }

  // =========================================================================
  // TAB 4: STATS & SERVICES
  // =========================================================================
  function renderServicesTab(container) {
    const data = window.ZainPortfolio.getData();
    const ar = isAr();

    container.innerHTML = `
      <form id="studioStatsServicesForm">
        <h4 style="margin:0 0 12px;">${ar ? "الأرقام الرئيسية في البورتفوليو" : "Key Highlight Stats"}</h4>
        ${(data.stats || [])
          .map(
            (s, i) => `
          <div class="form-grid" style="margin-bottom:4px;">
            <div class="form-group">
              <label>${ar ? `الرقم #${i + 1}` : `Stat #${i + 1} Value`}</label>
              <input type="text" class="form-control" data-stat-val="${i}" value="${esc(s.value)}" />
            </div>
            <div class="form-group">
              <label>${ar ? "الوصف (EN)" : "Label (EN)"}</label>
              <input type="text" class="form-control" data-stat-en="${i}" value="${esc(s.label.en)}" />
            </div>
          </div>
        `
          )
          .join("")}

        <hr class="studio-divider" />
        <h4 style="margin:0 0 12px;">${ar ? "الخدمات (Services)" : "Services"}</h4>
        ${(data.services || [])
          .map(
            (srv, i) => `
          <div class="studio-mini-card">
            <div class="form-grid">
              <div class="form-group">
                <label>${esc(srv.number)} · ${ar ? "العنوان (EN)" : "Title (EN)"}</label>
                <input type="text" class="form-control" data-srv-en="${i}" value="${esc(srv.title.en)}" />
              </div>
              <div class="form-group">
                <label>${ar ? "العنوان (AR)" : "Title (AR)"}</label>
                <input type="text" class="form-control" data-srv-ar="${i}" value="${esc(srv.title.ar)}" />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label>${ar ? "الوصف (EN)" : "Description (EN)"}</label>
              <textarea class="form-control" style="min-height:58px;" data-srv-desc="${i}">${esc(srv.desc.en)}</textarea>
            </div>
          </div>
        `
          )
          .join("")}

        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">${ar ? "حفظ الأرقام والخدمات" : "Save Stats & Services"}</button>
      </form>
    `;

    document.getElementById("studioStatsServicesForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nextData = window.ZainPortfolio.getData();
      container.querySelectorAll("[data-stat-val]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-stat-val"));
        if (nextData.stats[i]) nextData.stats[i].value = inp.value.trim();
      });
      container.querySelectorAll("[data-stat-en]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-stat-en"));
        if (nextData.stats[i]) nextData.stats[i].label.en = inp.value.trim();
      });
      container.querySelectorAll("[data-srv-en]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-srv-en"));
        if (nextData.services[i]) nextData.services[i].title.en = inp.value.trim();
      });
      container.querySelectorAll("[data-srv-ar]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-srv-ar"));
        if (nextData.services[i]) nextData.services[i].title.ar = inp.value.trim();
      });
      container.querySelectorAll("[data-srv-desc]").forEach((inp) => {
        const i = Number(inp.getAttribute("data-srv-desc"));
        if (nextData.services[i]) nextData.services[i].desc.en = inp.value.trim();
      });

      window.ZainPortfolio.setData(nextData);
      window.ZainPortfolio.showToast(ar ? "تم تحديث الأرقام والخدمات!" : "Stats & services updated!");
    });
  }

  // =========================================================================
  // TAB 5: 1-CLICK GITHUB PUBLISH & VISITOR PREVIEW
  // =========================================================================
  function buildCleanExportData() {
    const clean = window.ZainPortfolio.getData();
    if (clean.profile && clean.profile._repoPortraitPath) {
      clean.profile.portrait = clean.profile._repoPortraitPath;
      delete clean.profile._repoPortraitPath;
    }
    clean.projects = (clean.projects || []).map((proj) => {
      const copy = { ...proj };
      if (copy._repoImagePath) {
        copy.image = copy._repoImagePath;
        copy.gallery = [copy._repoImagePath];
        delete copy._repoImagePath;
      }
      return copy;
    });
    return clean;
  }

  async function githubGetSha(cfg, path) {
    const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: "application/vnd.github+json"
      }
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `GitHub API error (${res.status})`);
    }
    const json = await res.json();
    return json.sha || null;
  }

  async function githubPutFile(cfg, path, base64Content, message) {
    const sha = await githubGetSha(cfg, path);
    const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${path}`;
    const body = {
      message,
      content: base64Content,
      branch: cfg.branch
    };
    if (sha) body.sha = sha;

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `Failed to upload ${path} (${res.status})`);
    }
    return res.json();
  }

  function renderExportTab(container) {
    const ar = isAr();
    const cfg = loadGhSettings();
    const pendingKeys = Object.keys(pendingUploads);
    const isVisitorPreview = document.body.classList.contains("visitor-mode");

    container.innerHTML = `
      <div class="studio-hint">
        ${
          ar
            ? "اربط بورتفوليوك بحساب <strong>GitHub</strong> مرة واحدة بس هنا (بيانات الربط تتحفظ على متصفح اللاب بتاعك فقط ومحدش غيرك يشوفها). بعدها أي تعديل تعمله واضغط <strong>نشر التعديلات</strong> ← يتحدث موقعك أونلاين تلقائياً خلال ٣٠ ثانية بدون كود!"
            : "Connect your <strong>GitHub</strong> repo once here (your token stays ONLY on your laptop browser). After that, click <strong>Publish to GitHub</strong> after any edit and your live website updates automatically in ~30 seconds — zero code!"
        }
      </div>

      <form id="ghConfigForm">
        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "اسم حساب GitHub (Username)" : "GitHub Username"}</label>
            <input type="text" id="ghOwner" class="form-control" value="${esc(cfg.owner)}" placeholder="e.g. zain107m" required />
          </div>
          <div class="form-group">
            <label>${ar ? "اسم الـ Repository" : "Repository Name"}</label>
            <input type="text" id="ghRepo" class="form-control" value="${esc(cfg.repo)}" placeholder="zain-portfolio" required />
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>${ar ? "الفرع (Branch)" : "Branch"}</label>
            <input type="text" id="ghBranch" class="form-control" value="${esc(cfg.branch || "main")}" required />
          </div>
          <div class="form-group">
            <label>${ar ? "مفتاح الربط (Personal Access Token)" : "GitHub Access Token"}</label>
            <input type="password" id="ghToken" class="form-control" value="${esc(cfg.token)}" placeholder="github_pat_..." required />
          </div>
        </div>

        <div style="font-size:0.78rem;color:var(--text-muted);margin:-6px 0 14px;line-height:1.6;">
          ${
            ar
              ? `لإنشاء المفتاح في ٣٠ ثانية: <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener" style="color:var(--highlight);text-decoration:underline;">اضغط هنا لصفحة GitHub Tokens ↗</a> ← اختار المستودع الخاص بالبورتفوليو فقط ← فعل صلاحية <strong>Contents: Read and write</strong>.`
              : `Create a token in 30s: <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener" style="color:var(--highlight);text-decoration:underline;">Open GitHub Fine-Grained Tokens ↗</a> → Select only your portfolio repo → Enable <strong>Contents: Read and write</strong>.`
          }
        </div>

        ${
          pendingKeys.length
            ? `<div style="margin-bottom:12px;"><span class="studio-badge-pending">${ar ? `صور جديدة جاهزة للرفع: ${pendingKeys.length}` : `New images queued for upload: ${pendingKeys.length}`}</span></div>`
            : ""
        }

        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="submit" class="btn btn-primary" id="publishGithubBtn">
            ${ar ? "🚀 نشر التعديلات على GitHub فوراً" : "🚀 Publish Changes to GitHub"}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="testGithubBtn">
            ${ar ? "اختبار الاتصال" : "Test Connection"}
          </button>
        </div>
      </form>

      ${ghStatusHtml ? `<div class="github-status-box ${ghStatusKind}">${ghStatusHtml}</div>` : ""}

      <hr class="studio-divider" />
      <h4 style="margin:0 0 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span>${ar ? "🔒 حماية لوحة Studio بكلمة سر (Passcode)" : "🔒 Studio Passcode Lock"}</span>
        <span class="studio-badge-pending" style="${getPasscodeHash() ? "border-color:rgba(52,211,153,0.45);color:#6ee7b7;background:rgba(52,211,153,0.1);" : ""}">
          ${getPasscodeHash() ? (ar ? "مفعّل ✓" : "Protected ✓") : (ar ? "غير مفعّل" : "Not Set")}
        </span>
      </h4>
      <p style="margin:0 0 12px;font-size:0.8rem;color:var(--text-muted);line-height:1.6;">
        ${
          ar
            ? "اختار كلمة سر خاصة بيك (بتتشفّر تلقائياً بـ SHA-256 ومحدش يقدر يقرأها حتى من GitHub). بعد حفظها، اضغط <strong>نشر التعديلات على GitHub</strong> فوق عشان القفل يتفعّل أونلاين."
            : "Set your own private passcode (stored only as a SHA-256 hash — unreadable even on GitHub). Click <strong>Publish Changes to GitHub</strong> above to activate it live."
        }
      </p>

      <form id="passcodeSetupForm" class="studio-mini-card" style="padding:14px;">
        <div class="form-grid">
          <div class="form-group" style="margin-bottom:10px;">
            <label for="newPasscodeInput">${ar ? "كلمة السر الجديدة" : "New Passcode"}</label>
            <input type="password" id="newPasscodeInput" class="form-control" minlength="4" required placeholder="4+ chars" />
          </div>
          <div class="form-group" style="margin-bottom:10px;">
            <label for="confirmPasscodeInput">${ar ? "تأكيد كلمة السر" : "Confirm Passcode"}</label>
            <input type="password" id="confirmPasscodeInput" class="form-control" minlength="4" required placeholder="4+ chars" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="submit" class="btn btn-primary btn-sm">
            ${getPasscodeHash() ? (ar ? "تحديث كلمة السر" : "Update Passcode") : (ar ? "تفعيل القفل بكلمة سر" : "Enable Passcode Lock")}
          </button>
          ${
            getPasscodeHash()
              ? `<button type="button" class="btn btn-secondary btn-sm" id="lockStudioNowBtn">${ar ? "🔒 قفل الآن" : "🔒 Lock Now"}</button>
                 <button type="button" class="btn btn-ghost btn-sm" id="removePasscodeBtn">${ar ? "إزالة القفل" : "Remove Lock"}</button>`
              : ""
          }
        </div>
      </form>

      <hr class="studio-divider" />
      <h4 style="margin:0 0 10px;">${ar ? "أدوات إضافية والنسخ الاحتياطي" : "Preview & Backup Tools"}</h4>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-secondary btn-sm" id="toggleVisitorPreviewBtn">
          ${
            isVisitorPreview
              ? (ar ? "إظهار أزرار الإدارة (وضع المالك)" : "Show Studio Buttons (Owner Mode)")
              : (ar ? "👁 معاينة الموقع كزائر (إخفاء أزرار Studio)" : "👁 Preview as Visitor (Hide Studio Buttons)")
          }
        </button>

        <button type="button" class="btn btn-secondary btn-sm" id="downloadDataJsBtn">
          ${ar ? "⬇ تحميل نسخة احتياطية من portfolio-data.js" : "⬇ Download Backup portfolio-data.js"}
        </button>

        <button type="button" class="btn btn-ghost btn-sm" id="resetDefaultDataBtn">
          ${ar ? "↺ استعادة البيانات المحفوظة في ملفات الموقع" : "↺ Reset Local Draft to Site Files"}
        </button>
      </div>

      <div style="margin-top:16px;font-size:0.78rem;color:var(--text-subtle);line-height:1.6;">
        ${
          ar
            ? "تذكير: على موقعك الأونلاين، أزرار Studio مخفية تلقائياً عن الزوار. لفتحها على اللاب في أي وقت، افتح رابط موقعك وآخره <code>?studio=1</code> أو اضغط <code>Ctrl + Shift + E</code>."
            : "Tip: On your live site, Studio buttons are hidden from visitors automatically. Open your site with <code>?studio=1</code> or press <code>Ctrl + Shift + E</code> on your laptop anytime."
        }
      </div>
    `;

    function readFormCfg() {
      const next = {
        owner: document.getElementById("ghOwner").value.trim(),
        repo: document.getElementById("ghRepo").value.trim(),
        branch: document.getElementById("ghBranch").value.trim() || "main",
        token: document.getElementById("ghToken").value.trim()
      };
      saveGhSettings(next);
      return next;
    }

    document.getElementById("testGithubBtn").addEventListener("click", async () => {
      const next = readFormCfg();
      if (!next.owner || !next.repo || !next.token) {
        ghStatusKind = "err";
        ghStatusHtml = ar ? "يرجى إدخال اسم الحساب واسم الـ Repository ومفتاح الربط." : "Please fill in Username, Repository, and Access Token.";
        render();
        return;
      }
      ghStatusKind = "";
      ghStatusHtml = ar ? "جارٍ اختبار الاتصال بـ GitHub..." : "Testing connection to GitHub...";
      render();

      try {
        const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(next.owner)}/${encodeURIComponent(next.repo)}`, {
          headers: { Authorization: `Bearer ${next.token}`, Accept: "application/vnd.github+json" }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const repoInfo = await res.json();
        ghStatusKind = "ok";
        ghStatusHtml = ar
          ? `✓ تم الاتصال بنجاح بالمستودع <strong>${esc(repoInfo.full_name)}</strong>! جاهز للنشر بضغطة زر.`
          : `✓ Connected to <strong>${esc(repoInfo.full_name)}</strong>! Ready for 1-click publishing.`;
      } catch (err) {
        ghStatusKind = "err";
        ghStatusHtml = ar
          ? `تعذّر الاتصال: ${esc(err.message)}. تأكد من اسم الحساب والـ Repo وصلاحية المفتاح.`
          : `Connection failed: ${esc(err.message)}. Double-check username, repo name, and token scope.`;
      }
      render();
    });

    document.getElementById("ghConfigForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const next = readFormCfg();
      const publishBtn = document.getElementById("publishGithubBtn");
      if (publishBtn) publishBtn.disabled = true;

      ghStatusKind = "";
      ghStatusHtml = ar ? "جارٍ رفع التعديلات إلى GitHub..." : "Publishing changes to GitHub...";
      render();

      try {
        // 1. Upload any queued local laptop images directly into assets/images/
        const keys = Object.keys(pendingUploads);
        for (let i = 0; i < keys.length; i++) {
          const path = keys[i];
          await githubPutFile(next, path, pendingUploads[path].base64, `Upload image ${path} via Studio Manager`);
          delete pendingUploads[path];
        }

        // 2. Commit clean portfolio-data.js
        const cleanData = buildCleanExportData();
        const fileContent = `/**\n * ZAIN OMAR MITWALLY — PORTFOLIO DATA (Published via Studio Manager)\n */\n\nwindow.PORTFOLIO_DATA = ${JSON.stringify(cleanData, null, 2)};\n`;
        await githubPutFile(next, "assets/js/portfolio-data.js", utf8ToBase64(fileContent), "Update portfolio via Studio Manager");

        const isRootSite = next.repo.toLowerCase() === `${next.owner.toLowerCase()}.github.io`;
        const liveUrl = isRootSite
          ? `https://${next.owner}.github.io/`
          : `https://${next.owner}.github.io/${next.repo}/`;
        ghStatusKind = "ok";
        ghStatusHtml = ar
          ? `✅ <strong>تم النشر بنجاح على GitHub!</strong><br/>سيتحدث موقعك الأونلاين تلقائياً خلال ٣٠ ثانية على:<br/><a href="${esc(liveUrl)}" target="_blank" rel="noopener" style="color:#fff;text-decoration:underline;">${esc(liveUrl)} ↗</a>`
          : `✅ <strong>Published to GitHub!</strong><br/>Your live website updates automatically in ~30 seconds at:<br/><a href="${esc(liveUrl)}" target="_blank" rel="noopener" style="color:#fff;text-decoration:underline;">${esc(liveUrl)} ↗</a>`;
        window.ZainPortfolio.showToast(ar ? "تم النشر على GitHub بنجاح!" : "Published to GitHub!");
      } catch (err) {
        ghStatusKind = "err";
        ghStatusHtml = ar
          ? `حدث خطأ أثناء النشر: ${esc(err.message)}`
          : `Publish error: ${esc(err.message)}`;
      }
      render();
    });

    document.getElementById("passcodeSetupForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const p1 = document.getElementById("newPasscodeInput").value;
      const p2 = document.getElementById("confirmPasscodeInput").value;
      if (p1.length < 4) {
        window.ZainPortfolio.showToast(ar ? "كلمة السر لازم تكون ٤ حروف أو أرقام على الأقل" : "Passcode must be at least 4 characters");
        return;
      }
      if (p1 !== p2) {
        window.ZainPortfolio.showToast(ar ? "كلمتا السر غير متطابقتين!" : "Passcodes do not match!");
        return;
      }
      const hash = await sha256Hex(p1);
      const nextData = window.ZainPortfolio.getData();
      nextData.security = { ...(nextData.security || {}), passcodeHash: hash };
      sessionStorage.setItem(PASS_SESSION_KEY, hash);
      window.ZainPortfolio.setData(nextData);
      window.ZainPortfolio.showToast(ar ? "تم حفظ القفل! اضغط (نشر على GitHub) لتفعيله أونلاين" : "Passcode saved! Click Publish to GitHub to activate online");
      render();
    });

    const lockNowBtn = document.getElementById("lockStudioNowBtn");
    if (lockNowBtn) {
      lockNowBtn.addEventListener("click", () => {
        sessionStorage.removeItem(PASS_SESSION_KEY);
        window.ZainPortfolio.showToast(ar ? "تم قفل لوحة التحكم" : "Studio locked");
        render();
      });
    }

    const removePassBtn = document.getElementById("removePasscodeBtn");
    if (removePassBtn) {
      removePassBtn.addEventListener("click", () => {
        const nextData = window.ZainPortfolio.getData();
        if (nextData.security) delete nextData.security.passcodeHash;
        sessionStorage.removeItem(PASS_SESSION_KEY);
        window.ZainPortfolio.setData(nextData);
        window.ZainPortfolio.showToast(ar ? "تمت إزالة القفل (اضغط نشر على GitHub للتثبيت)" : "Passcode removed (Publish to GitHub to sync)");
        render();
      });
    }

    document.getElementById("toggleVisitorPreviewBtn").addEventListener("click", () => {
      document.body.classList.toggle("visitor-mode");
      const nowVisitor = document.body.classList.contains("visitor-mode");
      window.ZainPortfolio.showToast(
        nowVisitor
          ? (ar ? "أنت الآن تشاهد الموقع تماماً كزائر (اضغط Ctrl+Shift+E للعودة)" : "Visitor preview ON (press Ctrl+Shift+E anytime)")
          : (ar ? "تم إظهار أزرار الإدارة" : "Owner mode restored")
      );
      if (nowVisitor) close();
      else render();
    });

    document.getElementById("downloadDataJsBtn").addEventListener("click", () => {
      const cleanData = buildCleanExportData();
      const fileContent = `/**\n * ZAIN OMAR MITWALLY — PORTFOLIO DATA (Exported from Studio Manager)\n */\n\nwindow.PORTFOLIO_DATA = ${JSON.stringify(cleanData, null, 2)};\n`;
      const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio-data.js";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.ZainPortfolio.showToast(ar ? "تم تحميل ملف portfolio-data.js!" : "Downloaded portfolio-data.js!");
    });

    document.getElementById("resetDefaultDataBtn").addEventListener("click", () => {
      const msg = ar ? "هل تريد مسح المسودة المحلية والعودة لملفات الموقع الأصلية؟" : "Discard local draft edits and reload from site files?";
      if (window.confirm(msg)) {
        window.ZainPortfolio.resetData();
        window.ZainPortfolio.showToast(ar ? "تمت الاستعادة بنجاح" : "Restored from site files");
        render();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const closeBtn = document.getElementById("closeStudioBtn");
    if (closeBtn) closeBtn.addEventListener("click", close);

    const backdrop = document.getElementById("studioDrawer");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target.id === "studioDrawer") close();
      });
    }

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-studio-tab");
        render();
      });
    });
  });

  window.StudioEditor = { open, close, isOpen, render };
})();
