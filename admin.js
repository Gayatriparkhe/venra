/* ==========================================================================
   VENRA DIGITAL STUDIO — CMS Admin Panel Controller
   ========================================================================== */
(function () {
  'use strict';

  let cmsData = null;
  let mediaFiles = [];
  let submissions = [];
  let activeTab = 'settings';
  let isDirty = false;
  let pickerCallback = null;
  let storageMode = 'local';

  const loginView = document.getElementById('loginView');
  const dashboardView = document.getElementById('dashboardView');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const backendNotice = document.getElementById('backendNotice');
  const panelTitle = document.getElementById('panelTitle');
  const panelContent = document.getElementById('panelContent');
  const saveStatus = document.getElementById('saveStatus');
  const saveAllBtn = document.getElementById('saveAllBtn');
  const reloadBtn = document.getElementById('reloadBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const loggedUserLabel = document.getElementById('loggedUserLabel');
  const newLeadsBadge = document.getElementById('newLeadsBadge');
  const adminToast = document.getElementById('adminToast');

  const mediaPickerModal = document.getElementById('mediaPickerModal');
  const closePickerBtn = document.getElementById('closePickerBtn');
  const pickerFileInput = document.getElementById('pickerFileInput');
  const pickerGrid = document.getElementById('pickerGrid');

  const TAB_TITLES = {
    settings: 'Brand & Global Settings',
    hero: 'Hero Section & Quick Pills',
    services: 'All 10 Services & Rates',
    portfolio: 'Created Works / Portfolio',
    pricing: 'Pricing Tiers & Plans',
    pages: 'Custom Website Pages',
    media: 'Media Library & Uploads',
    submissions: 'Client Project Briefs',
    security: 'Admin Login Credentials',
  };

  let toastTimer = null;
  function showToast(msg) {
    adminToast.textContent = msg;
    adminToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      adminToast.hidden = true;
    }, 3200);
  }

  function markDirty() {
    isDirty = true;
    saveStatus.textContent = 'Unsaved changes — click "Save & Publish Changes"';
    saveStatus.className = 'save-status is-dirty';
  }

  function markClean(text) {
    isDirty = false;
    if (storageMode === 'ephemeral') {
      saveStatus.textContent =
        text || 'Temporary Vercel storage — connect Upstash Redis in Vercel Storage for permanent saves';
      saveStatus.className = 'save-status is-dirty';
      return;
    }
    saveStatus.textContent =
      text || (storageMode === 'redis' ? 'All changes synced with Cloud Redis' : 'All changes saved & live on website');
    saveStatus.className = 'save-status';
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // ------------------------------------------------------------------------
  // Auth Bootstrap
  // ------------------------------------------------------------------------
  async function checkSession() {
    try {
      const me = await api('/api/admin/me');
      storageMode = me.storageMode || 'local';
      loggedUserLabel.textContent = me.username;
      await loadAllAdminData();
      loginView.hidden = true;
      dashboardView.hidden = false;
    } catch (err) {
      dashboardView.hidden = true;
      loginView.hidden = false;
      if (err.status === 404 || err.status === 501 || !err.status) {
        backendNotice.textContent = 'CMS backend server required. Run "node server.js" (npm start) inside the venra folder to enable live login & publishing.';
        backendNotice.hidden = false;
      }
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const loginBtn = document.getElementById('loginBtn');
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    try {
      if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.textContent = 'Signing in...';
      }
      const res = await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      loggedUserLabel.textContent = res.username;
      storageMode = res.storageMode || 'local';
      await loadAllAdminData();
      loginView.hidden = true;
      dashboardView.hidden = false;
      showToast('Signed in to VENRA CMS');
    } catch (err) {
      dashboardView.hidden = true;
      loginView.hidden = false;
      loginError.textContent = err.message;
      loginError.hidden = false;
    } finally {
      if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In to CMS Panel →';
      }
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    loginError.hidden = true;
    dashboardView.hidden = true;
    loginView.hidden = false;
    document.getElementById('loginPassword').value = '';
  });

  // ------------------------------------------------------------------------
  // Load & Save Data
  // ------------------------------------------------------------------------
  async function loadAllAdminData() {
    const [content, mediaRes, subsRes] = await Promise.all([
      api('/api/admin/content'),
      api('/api/admin/media'),
      api('/api/admin/submissions'),
    ]);
    cmsData = content;
    mediaFiles = mediaRes.files || [];
    submissions = subsRes.submissions || [];
    updateLeadsBadge();
    markClean();
    renderTab();
  }

  function updateLeadsBadge() {
    const newCount = submissions.filter((s) => s.status === 'New').length;
    newLeadsBadge.textContent = newCount;
    newLeadsBadge.hidden = newCount === 0;
  }

  async function saveCmsData() {
    try {
      saveAllBtn.disabled = true;
      saveAllBtn.textContent = 'Saving...';
      await api('/api/admin/content', {
        method: 'PUT',
        body: JSON.stringify(cmsData),
      });
      markClean(`Saved & published at ${new Date().toLocaleTimeString()}`);
      showToast('VENRA website updated and published!');
    } catch (err) {
      showToast('Save error: ' + err.message);
    } finally {
      saveAllBtn.disabled = false;
      saveAllBtn.textContent = 'Save & Publish Changes →';
    }
  }

  saveAllBtn.addEventListener('click', saveCmsData);
  reloadBtn.addEventListener('click', async () => {
    await loadAllAdminData();
    showToast('Reloaded saved content from server');
  });

  document.querySelectorAll('#sidebarNav .nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sidebarNav .nav-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeTab = btn.dataset.tab;
      panelTitle.textContent = TAB_TITLES[activeTab] || 'CMS';
      renderTab();
    });
  });

  // ------------------------------------------------------------------------
  // Path Helpers
  // ------------------------------------------------------------------------
  function getAt(obj, pathStr) {
    return pathStr.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }

  function setAt(obj, pathStr, value) {
    const keys = pathStr.split('.');
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (cur[keys[i]] == null) cur[keys[i]] = {};
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
  }

  function fieldHtml(label, path, type = 'text', rows = 3) {
    const val = getAt(cmsData, path) ?? '';
    if (type === 'textarea') {
      return `
        <div class="field">
          <label>${esc(label)}</label>
          <textarea rows="${rows}" data-bind="${esc(path)}">${esc(val)}</textarea>
        </div>`;
    }
    return `
      <div class="field">
        <label>${esc(label)}</label>
        <input type="${type}" value="${esc(val)}" data-bind="${esc(path)}" />
      </div>`;
  }

  function cleanMediaSrc(val) {
    const s = String(val || 'venra-logo.jpg').trim();
    if (/^https?:\/\//i.test(s) || s.startsWith('/')) return s;
    return '/' + s.replace(/^\/+/, '');
  }

  function imageFieldHtml(label, path) {
    const val = getAt(cmsData, path) || '';
    const previewSrc = cleanMediaSrc(val);
    return `
      <div class="field">
        <label>${esc(label)}</label>
        <div class="image-picker-row">
          <img src="${esc(previewSrc)}" alt="" class="image-thumb" data-thumb-for="${esc(path)}" />
          <div class="image-picker-controls">
            <input type="text" value="${esc(val)}" data-bind="${esc(path)}" placeholder="image filename or uploads/..." />
            <button type="button" class="btn btn-sm btn-white js-open-picker" data-target-path="${esc(path)}">Choose / Upload</button>
          </div>
        </div>
      </div>`;
  }

  // ------------------------------------------------------------------------
  // Media Picker & Upload
  // ------------------------------------------------------------------------
  async function uploadImageFile(file) {
    if (!file) return null;
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    const res = await api('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    const mediaRes = await api('/api/admin/media');
    mediaFiles = mediaRes.files || [];
    showToast(`Uploaded ${res.name}`);
    return res.url;
  }

  function openMediaPicker(onSelect) {
    pickerCallback = onSelect;
    renderPickerGrid();
    mediaPickerModal.hidden = false;
  }

  function renderPickerGrid() {
    pickerGrid.innerHTML = mediaFiles
      .map(
        (f) => `
        <div class="media-card">
          <img src="/${esc(f.url)}" alt="${esc(f.name)}" />
          <div class="media-name">${esc(f.url)}</div>
          <button type="button" class="btn btn-sm btn-spotify js-pick-file" data-url="${esc(f.url)}">Select Image</button>
        </div>`
      )
      .join('');

    pickerGrid.querySelectorAll('.js-pick-file').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (pickerCallback) pickerCallback(btn.dataset.url);
        mediaPickerModal.hidden = true;
      });
    });
  }

  closePickerBtn.addEventListener('click', () => {
    mediaPickerModal.hidden = true;
  });

  pickerFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageFile(file);
      renderPickerGrid();
      if (pickerCallback && url) {
        pickerCallback(url);
        mediaPickerModal.hidden = true;
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      pickerFileInput.value = '';
    }
  });

  // ------------------------------------------------------------------------
  // Tab Renderers
  // ------------------------------------------------------------------------
  function renderTab() {
    if (!cmsData) return;

    if (activeTab === 'settings') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Brand Identity &amp; Logo</h3>
          <div class="grid-2">
            ${fieldHtml('Brand Name', 'settings.brandName')}
            ${fieldHtml('Brand Tagline', 'settings.brandSub')}
          </div>
          ${fieldHtml('Browser Tab Title', 'settings.siteTitle')}
          ${fieldHtml('SEO Meta Description', 'settings.metaDescription', 'textarea', 2)}
          <div class="grid-2">
            ${imageFieldHtml('Brand Logo Image (Header, Footer & Modal)', 'settings.logoUrl')}
            ${imageFieldHtml('Browser Favicon Image', 'settings.faviconUrl')}
          </div>
          <div class="grid-2">
            ${fieldHtml('Header Student Button Text', 'settings.headerStudentText')}
            ${fieldHtml('Header Start CTA Text', 'settings.headerProText')}
          </div>
        </div>

        <div class="editor-card">
          <h3>Contact Email &amp; Footer Copy</h3>
          ${fieldHtml('Studio Inquiries Email (Form + Mailto Target)', 'settings.studioEmail', 'email')}
          <div class="grid-2">
            ${fieldHtml('Footer Copyright Line', 'settings.copyrightText')}
            ${fieldHtml('Footer Services Discipline Strip', 'settings.footerDisciplines')}
          </div>
        </div>
      `;
    } else if (activeTab === 'hero') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Homepage Hero Copy &amp; Actions</h3>
          ${fieldHtml('Live Status Pill', 'hero.eyebrow')}
          <div class="grid-3">
            ${fieldHtml('Title Prefix', 'hero.titlePrefix')}
            ${fieldHtml('Green Highlight Phrase', 'hero.titleHighlight')}
            ${fieldHtml('Title Suffix', 'hero.titleSuffix')}
          </div>
          ${fieldHtml('Hero Subtitle', 'hero.subtitle', 'textarea', 2)}
          <div class="grid-2">
            ${fieldHtml('Primary Button Text', 'hero.primaryCtaText')}
            ${fieldHtml('Secondary Button Text', 'hero.secondaryCtaText')}
          </div>
        </div>

        <div class="editor-card">
          <h3>Hero Showcase Image &amp; Floating Labels</h3>
          ${imageFieldHtml('Hero Featured Artwork', 'hero.heroImageUrl')}
          <div class="grid-2">
            ${fieldHtml('Top-Right Floating Pill Text', 'hero.floatPillText')}
            ${fieldHtml('Atelier Tag Label', 'hero.floatBadgeTag')}
          </div>
          <div class="grid-2">
            ${fieldHtml('Atelier Card Title', 'hero.floatTitle')}
            ${fieldHtml('Atelier Card Subtitle', 'hero.floatSub')}
          </div>
        </div>

        <div class="editor-card">
          <h3>Hero Trust Stats Row</h3>
          <div class="repeater-list" id="trustStatsList"></div>
          <button type="button" class="btn btn-sm btn-white" id="addTrustBtn">+ Add Trust Stat</button>
        </div>

        <div class="editor-card">
          <h3>Quick-Book Hero Service Pills</h3>
          <div class="repeater-list" id="quickPillsList"></div>
          <button type="button" class="btn btn-sm btn-white" id="addQuickPillBtn">+ Add Quick Pill</button>
        </div>
      `;
      renderHeroRepeaters();
    } else if (activeTab === 'services') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Services Section Header</h3>
          <div class="grid-3">
            ${fieldHtml('Eyebrow', 'servicesSection.eyebrow')}
            ${fieldHtml('Title Prefix', 'servicesSection.titlePrefix')}
            ${fieldHtml('Green Highlight', 'servicesSection.titleHighlight')}
          </div>
        </div>

        <div class="editor-card">
          <h3>All Studio Services &amp; Quote Calculator Rates</h3>
          <p class="hint-text" style="margin-bottom:14px;">Edit titles, descriptions, display prices, and Student / Professional base INR rates (automatically powers both service cards and the Quote Calculator).</p>
          <div class="repeater-list" id="servicesEditorList"></div>
        </div>
      `;
      renderServicesEditor();
    } else if (activeTab === 'portfolio') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Portfolio Section Header</h3>
          <div class="grid-3">
            ${fieldHtml('Eyebrow', 'portfolio.eyebrow')}
            ${fieldHtml('Title Prefix', 'portfolio.titlePrefix')}
            ${fieldHtml('Green Highlight', 'portfolio.titleHighlight')}
          </div>
        </div>

        <div class="editor-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <h3 style="margin:0;border:0;padding:0;">Created Works Cards</h3>
            <button type="button" class="btn btn-spotify btn-sm" id="addProjectBtn">+ Add Project</button>
          </div>
          <div class="repeater-list" id="portfolioListEditor"></div>
        </div>
      `;
      renderPortfolioEditor();
    } else if (activeTab === 'pricing') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Pricing Section Header</h3>
          <div class="grid-3">
            ${fieldHtml('Eyebrow', 'pricing.eyebrow')}
            ${fieldHtml('Title Prefix', 'pricing.titlePrefix')}
            ${fieldHtml('Green Highlight', 'pricing.titleHighlight')}
          </div>
          ${fieldHtml('Pricing Note / Description', 'pricing.description', 'textarea', 2)}
        </div>

        <div class="editor-card">
          <h3>Pricing Tiers</h3>
          <div class="repeater-list" id="pricingTiersList"></div>
        </div>
      `;
      renderPricingTiersEditor();
    } else if (activeTab === 'pages') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <h3 style="margin:0;border:0;padding:0;">Custom Website Pages</h3>
            <button type="button" class="btn btn-spotify btn-sm" id="addPageBtn">+ Create New Page</button>
          </div>
          <p class="hint-text" style="margin-bottom:16px;">
            Create custom pages (such as Process Guide, FAQ, Case Studies, or Terms). Toggle <strong>Show in Footer</strong> or <strong>Show in Top Navbar</strong> to link them automatically.
          </p>
          <div class="repeater-list" id="pagesList"></div>
        </div>
      `;
      renderPagesEditor();
    } else if (activeTab === 'media') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Upload &amp; Manage Images</h3>
          <div class="picker-upload-bar">
            <label class="btn btn-spotify">
              Upload New Image
              <input type="file" id="libraryFileInput" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden />
            </label>
            <span class="hint-text">Uploaded images save cleanly on the server and appear in all image pickers.</span>
          </div>
          <div class="media-grid" id="libraryMediaGrid"></div>
        </div>
      `;
      renderMediaLibrary();
    } else if (activeTab === 'submissions') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Client Project Briefs &amp; Quote Requests</h3>
          <div class="repeater-list" id="submissionsList"></div>
        </div>
      `;
      renderSubmissions();
    } else if (activeTab === 'security') {
      panelContent.innerHTML = `
        <div class="editor-card">
          <h3>Change Admin Username &amp; Password</h3>
          <form id="changePasswordForm" style="max-width:440px;">
            <div class="field">
              <label for="secNewUser">Admin Username</label>
              <input type="text" id="secNewUser" value="${esc(loggedUserLabel.textContent)}" required />
            </div>
            <div class="field">
              <label for="secCurrentPass">Current Password</label>
              <input type="password" id="secCurrentPass" required />
            </div>
            <div class="field">
              <label for="secNewPass">New Password (min 6 characters)</label>
              <input type="password" id="secNewPass" minlength="6" required />
            </div>
            <button type="submit" class="btn btn-spotify">Update Credentials</button>
          </form>
        </div>
      `;
      document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('/api/admin/password', {
            method: 'POST',
            body: JSON.stringify({
              newUsername: document.getElementById('secNewUser').value.trim(),
              currentPassword: document.getElementById('secCurrentPass').value,
              newPassword: document.getElementById('secNewPass').value,
            }),
          });
          loggedUserLabel.textContent = res.username;
          storageMode = res.storageMode || 'local';
          e.target.reset();
          document.getElementById('secNewUser').value = res.username;
          showToast('Admin credentials updated!');
        } catch (err) {
          showToast('Error: ' + err.message);
        }
      });
    }

    wireBoundInputs();
  }

  function wireBoundInputs() {
    panelContent.querySelectorAll('[data-bind]').forEach((el) => {
      el.addEventListener('input', () => {
        const path = el.dataset.bind;
        setAt(cmsData, path, el.value);
        markDirty();
        const thumb = panelContent.querySelector(`[data-thumb-for="${CSS.escape(path)}"]`);
        if (thumb && el.value.trim()) {
          thumb.src = cleanMediaSrc(el.value);
        }
      });
    });

    panelContent.querySelectorAll('.js-open-picker').forEach((btn) => {
      btn.addEventListener('click', () => {
        const path = btn.dataset.targetPath;
        openMediaPicker((selectedUrl) => {
          setAt(cmsData, path, selectedUrl);
          markDirty();
          renderTab();
        });
      });
    });
  }

  function renderHeroRepeaters() {
    const trustBox = document.getElementById('trustStatsList');
    const trust = cmsData.hero.trustStats || (cmsData.hero.trustStats = []);
    const drawTrust = () => {
      trustBox.innerHTML = trust
        .map(
          (item, i) => `
          <div class="repeater-item">
            <div class="grid-3" style="align-items:end;">
              <div class="field" style="margin:0;"><label>Stat Value</label><input type="text" value="${esc(item.value)}" data-ti="${i}" data-tk="value" /></div>
              <div class="field" style="margin:0;"><label>Stat Label</label><input type="text" value="${esc(item.label)}" data-ti="${i}" data-tk="label" /></div>
              <button type="button" class="btn btn-sm btn-danger-outline js-del-trust" data-idx="${i}">Remove</button>
            </div>
          </div>`
        )
        .join('');
      trustBox.querySelectorAll('[data-ti]').forEach((inp) => {
        inp.addEventListener('input', () => {
          trust[Number(inp.dataset.ti)][inp.dataset.tk] = inp.value;
          markDirty();
        });
      });
      trustBox.querySelectorAll('.js-del-trust').forEach((btn) => {
        btn.addEventListener('click', () => {
          trust.splice(Number(btn.dataset.idx), 1);
          markDirty();
          drawTrust();
        });
      });
    };
    drawTrust();
    document.getElementById('addTrustBtn').addEventListener('click', () => {
      trust.push({ value: '24h', label: 'Fast Reply' });
      markDirty();
      drawTrust();
    });

    const pillBox = document.getElementById('quickPillsList');
    const pills = cmsData.hero.quickServices || (cmsData.hero.quickServices = []);
    const drawPills = () => {
      pillBox.innerHTML = pills
        .map(
          (p, i) => `
          <div class="repeater-item">
            <div class="grid-3">
              <div class="field" style="margin:0;"><label>Pill Label</label><input type="text" value="${esc(p.label)}" data-qi="${i}" data-qk="label" /></div>
              <div class="field" style="margin:0;"><label>Target Service</label><input type="text" value="${esc(p.service)}" data-qi="${i}" data-qk="service" /></div>
              <div class="field" style="margin:0;"><label>Price Tag</label><input type="text" value="${esc(p.price)}" data-qi="${i}" data-qk="price" /></div>
            </div>
            <div style="margin-top:8px;text-align:right;">
              <button type="button" class="btn btn-sm btn-danger-outline js-del-pill" data-idx="${i}">Remove</button>
            </div>
          </div>`
        )
        .join('');
      pillBox.querySelectorAll('[data-qi]').forEach((inp) => {
        inp.addEventListener('input', () => {
          pills[Number(inp.dataset.qi)][inp.dataset.qk] = inp.value;
          markDirty();
        });
      });
      pillBox.querySelectorAll('.js-del-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          pills.splice(Number(btn.dataset.idx), 1);
          markDirty();
          drawPills();
        });
      });
    };
    drawPills();
    document.getElementById('addQuickPillBtn').addEventListener('click', () => {
      pills.push({ label: 'Custom', service: 'Full VENRA Suite', price: '₹4,999+' });
      markDirty();
      drawPills();
    });
  }

  function renderServicesEditor() {
    const container = document.getElementById('servicesEditorList');
    const services = cmsData.services || [];
    container.innerHTML = services
      .map(
        (s, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>#${i + 1} — ${esc(s.title)} (${esc(s.key)})</strong>
            <span>Student: ₹${esc(s.studentRateInr)} | Pro: ₹${esc(s.proRateInr)}</span>
          </div>
          <div class="grid-3">
            <div class="field"><label>Service Title</label><input type="text" value="${esc(s.title)}" data-si="${i}" data-sk="title" /></div>
            <div class="field"><label>Category Badge</label><input type="text" value="${esc(s.badge)}" data-si="${i}" data-sk="badge" /></div>
            <div class="field"><label>Button Text</label><input type="text" value="${esc(s.ctaText)}" data-si="${i}" data-sk="ctaText" /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>Price Label (Starting / Monthly)</label><input type="text" value="${esc(s.pricePeriod || 'Starting')}" data-si="${i}" data-sk="pricePeriod" /></div>
            <div class="field"><label>Student Rate INR (Calculator)</label><input type="number" value="${esc(s.studentRateInr)}" data-si="${i}" data-sk="studentRateInr" data-num="1" /></div>
            <div class="field"><label>Pro Rate INR (Calculator)</label><input type="number" value="${esc(s.proRateInr)}" data-si="${i}" data-sk="proRateInr" data-num="1" /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>INR Display (All)</label><input type="text" value="${esc(s.priceInrAll)}" data-si="${i}" data-sk="priceInrAll" /></div>
            <div class="field"><label>INR Display (Student)</label><input type="text" value="${esc(s.priceInrStudent)}" data-si="${i}" data-sk="priceInrStudent" /></div>
            <div class="field"><label>INR Display (Pro)</label><input type="text" value="${esc(s.priceInrPro)}" data-si="${i}" data-sk="priceInrPro" /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>USD Display (All)</label><input type="text" value="${esc(s.priceUsdAll)}" data-si="${i}" data-sk="priceUsdAll" /></div>
            <div class="field"><label>USD Display (Student)</label><input type="text" value="${esc(s.priceUsdStudent)}" data-si="${i}" data-sk="priceUsdStudent" /></div>
            <div class="field"><label>USD Display (Pro)</label><input type="text" value="${esc(s.priceUsdPro)}" data-si="${i}" data-sk="priceUsdPro" /></div>
          </div>
          <div class="grid-3">
            <div class="field" style="margin:0;"><label>Bullets (All Mode, one per line)</label><textarea rows="2" data-slist="${i}" data-slk="bulletsAll">${esc((s.bulletsAll || []).join('\n'))}</textarea></div>
            <div class="field" style="margin:0;"><label>Bullets (Student Mode)</label><textarea rows="2" data-slist="${i}" data-slk="bulletsStudent">${esc((s.bulletsStudent || []).join('\n'))}</textarea></div>
            <div class="field" style="margin:0;"><label>Bullets (Pro Mode)</label><textarea rows="2" data-slist="${i}" data-slk="bulletsPro">${esc((s.bulletsPro || []).join('\n'))}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    container.querySelectorAll('[data-si][data-sk]').forEach((el) => {
      el.addEventListener('input', () => {
        const val = el.dataset.num ? Number(el.value || 0) : el.value;
        services[Number(el.dataset.si)][el.dataset.sk] = val;
        markDirty();
      });
    });

    container.querySelectorAll('[data-slist]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const lines = ta.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
        services[Number(ta.dataset.slist)][ta.dataset.slk] = lines;
        markDirty();
      });
    });
  }

  function renderPortfolioEditor() {
    const container = document.getElementById('portfolioListEditor');
    const projects = cmsData.portfolio?.projects || (cmsData.portfolio.projects = []);

    const draw = () => {
      container.innerHTML = projects
        .map(
          (p, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>PROJECT #${i + 1}: ${esc(p.title)}</strong>
              <button type="button" class="btn btn-sm btn-danger-outline js-del-proj" data-idx="${i}">Delete</button>
            </div>
            <div class="grid-3">
              <div class="field"><label>Title</label><input type="text" value="${esc(p.title)}" data-pi="${i}" data-pk="title" /></div>
              <div class="field"><label>Category Filter</label>
                <select data-pi="${i}" data-pk="category">
                  <option value="web-app" ${p.category === 'web-app' ? 'selected' : ''}>Web</option>
                  <option value="uiux" ${p.category === 'uiux' ? 'selected' : ''}>App &amp; UI/UX</option>
                  <option value="graphics" ${p.category === 'graphics' ? 'selected' : ''}>Graphic Designing</option>
                  <option value="ebook" ${p.category === 'ebook' ? 'selected' : ''}>E-Books</option>
                </select>
              </div>
              <div class="field"><label>Category Badge Label</label><input type="text" value="${esc(p.categoryLabel)}" data-pi="${i}" data-pk="categoryLabel" /></div>
            </div>
            <div class="field">
              <label>Project Image</label>
              <div class="image-picker-row">
                <img src="${esc(cleanMediaSrc(p.imageUrl))}" alt="" class="image-thumb" />
                <div class="image-picker-controls">
                  <input type="text" value="${esc(p.imageUrl)}" data-pi="${i}" data-pk="imageUrl" />
                  <button type="button" class="btn btn-sm btn-white js-pick-proj-img" data-pi="${i}">Choose / Upload</button>
                </div>
              </div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Card Summary</label><textarea rows="2" data-pi="${i}" data-pk="summary">${esc(p.summary)}</textarea></div>
              <div class="field"><label>Modal Case Study Description</label><textarea rows="2" data-pi="${i}" data-pk="desc">${esc(p.desc)}</textarea></div>
            </div>
            <div class="grid-2">
              <div class="field" style="margin:0;"><label>Modal Tag</label><input type="text" value="${esc(p.tag)}" data-pi="${i}" data-pk="tag" /></div>
              <div class="field" style="margin:0;"><label>Specs Chips (comma-separated)</label><input type="text" value="${esc((p.specs || []).join(', '))}" data-pspecs="${i}" /></div>
            </div>
          </div>`
        )
        .join('');

      container.querySelectorAll('[data-pi][data-pk]').forEach((el) => {
        el.addEventListener('input', () => {
          projects[Number(el.dataset.pi)][el.dataset.pk] = el.value;
          markDirty();
        });
      });

      container.querySelectorAll('[data-pspecs]').forEach((el) => {
        el.addEventListener('input', () => {
          projects[Number(el.dataset.pspecs)].specs = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          markDirty();
        });
      });

      container.querySelectorAll('.js-pick-proj-img').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.pi);
          openMediaPicker((url) => {
            projects[idx].imageUrl = url;
            markDirty();
            draw();
          });
        });
      });

      container.querySelectorAll('.js-del-proj').forEach((btn) => {
        btn.addEventListener('click', () => {
          projects.splice(Number(btn.dataset.idx), 1);
          markDirty();
          draw();
        });
      });
    };
    draw();

    document.getElementById('addProjectBtn').addEventListener('click', () => {
      projects.push({
        id: `work-${Date.now()}`,
        category: 'web-app',
        categoryLabel: 'Web Development',
        imageUrl: 'portfolio-web.jpg',
        tag: 'Web Development',
        title: 'New Client Project',
        summary: 'Custom digital product crafted by VENRA Studio.',
        desc: 'Designed and developed a conversion-ready experience tailored to the client brief.',
        specs: ['Responsive Design', 'Fast Performance', 'Custom Assets']
      });
      markDirty();
      draw();
    });
  }

  function renderPricingTiersEditor() {
    const container = document.getElementById('pricingTiersList');
    const tiers = cmsData.pricing?.tiers || [];
    container.innerHTML = tiers
      .map(
        (t, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>TIER #${i + 1}: ${esc(t.badge)} — ${esc(t.title)}</strong>
            <label class="check-row"><input type="checkbox" data-ti="${i}" data-tchk="featured" ${t.featured ? 'checked' : ''} /> Featured Highlight</label>
          </div>
          <div class="grid-3">
            <div class="field"><label>Badge</label><input type="text" value="${esc(t.badge)}" data-ti="${i}" data-tk="badge" /></div>
            <div class="field"><label>Tier Title</label><input type="text" value="${esc(t.title)}" data-ti="${i}" data-tk="title" /></div>
            <div class="field"><label>Period Label</label><input type="text" value="${esc(t.period)}" data-ti="${i}" data-tk="period" /></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Student INR</label><input type="text" value="${esc(t.inrStudent)}" data-ti="${i}" data-tk="inrStudent" /></div>
            <div class="field"><label>Pro INR</label><input type="text" value="${esc(t.inrPro)}" data-ti="${i}" data-tk="inrPro" /></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Student USD</label><input type="text" value="${esc(t.usdStudent)}" data-ti="${i}" data-tk="usdStudent" /></div>
            <div class="field"><label>Pro USD</label><input type="text" value="${esc(t.usdPro)}" data-ti="${i}" data-tk="usdPro" /></div>
          </div>
          <div class="grid-2">
            <div class="field" style="margin:0;"><label>CTA Button Text</label><input type="text" value="${esc(t.buttonText)}" data-ti="${i}" data-tk="buttonText" /></div>
            <div class="field" style="margin:0;"><label>Features (one per line)</label><textarea rows="2" data-tfeat="${i}">${esc((t.features || []).join('\n'))}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    container.querySelectorAll('[data-ti][data-tk]').forEach((el) => {
      el.addEventListener('input', () => {
        tiers[Number(el.dataset.ti)][el.dataset.tk] = el.value;
        markDirty();
      });
    });

    container.querySelectorAll('[data-tchk]').forEach((chk) => {
      chk.addEventListener('change', () => {
        tiers[Number(chk.dataset.ti)].featured = chk.checked;
        markDirty();
      });
    });

    container.querySelectorAll('[data-tfeat]').forEach((ta) => {
      ta.addEventListener('input', () => {
        tiers[Number(ta.dataset.tfeat)].features = ta.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        markDirty();
      });
    });
  }

  function renderPagesEditor() {
    const container = document.getElementById('pagesList');
    if (!Array.isArray(cmsData.pages)) cmsData.pages = [];
    const pages = cmsData.pages;

    const draw = () => {
      if (!pages.length) {
        container.innerHTML = `<p class="hint-text">No custom pages yet. Click "+ Create New Page" to add one.</p>`;
        return;
      }

      container.innerHTML = pages
        .map(
          (p, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>PAGE: /page/${esc(p.slug)}</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <a href="/page/${esc(p.slug)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-white">Preview ↗</a>
                <button type="button" class="btn btn-sm btn-danger-outline js-del-page" data-idx="${i}">Delete Page</button>
              </div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Page Title</label><input type="text" value="${esc(p.title)}" data-pidx="${i}" data-pk="title" /></div>
              <div class="field"><label>URL Slug</label><input type="text" value="${esc(p.slug)}" data-pidx="${i}" data-pk="slug" /></div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Menu Label</label><input type="text" value="${esc(p.navLabel || p.title)}" data-pidx="${i}" data-pk="navLabel" /></div>
              <div class="field"><label>Subtitle</label><input type="text" value="${esc(p.subtitle || '')}" data-pidx="${i}" data-pk="subtitle" /></div>
            </div>
            <div class="field">
              <label>Banner Image</label>
              <div class="image-picker-row">
                <img src="${esc(cleanMediaSrc(p.imageUrl))}" alt="" class="image-thumb" />
                <div class="image-picker-controls">
                  <input type="text" value="${esc(p.imageUrl || '')}" data-pidx="${i}" data-pk="imageUrl" placeholder="Optional banner image" />
                  <button type="button" class="btn btn-sm btn-white js-pick-page-img" data-pidx="${i}">Choose / Upload</button>
                </div>
              </div>
            </div>
            <div class="field">
              <label>Page Content ("### Heading" for headings, "- item" or "1. item" for lists)</label>
              <textarea rows="5" data-pidx="${i}" data-pk="content">${esc(p.content || '')}</textarea>
            </div>
            <div class="grid-2">
              <div class="field"><label>Optional CTA Text</label><input type="text" value="${esc(p.ctaText || '')}" data-pidx="${i}" data-pk="ctaText" /></div>
              <div class="field"><label>Optional CTA URL</label><input type="text" value="${esc(p.ctaUrl || '')}" data-pidx="${i}" data-pk="ctaUrl" /></div>
            </div>
            <div style="display:flex;gap:20px;flex-wrap:wrap;margin-top:6px;">
              <label class="check-row"><input type="checkbox" data-pidx="${i}" data-pchk="published" ${p.published !== false ? 'checked' : ''} /> Published</label>
              <label class="check-row"><input type="checkbox" data-pidx="${i}" data-pchk="showInNavbar" ${p.showInNavbar ? 'checked' : ''} /> Show in Top Navbar</label>
              <label class="check-row"><input type="checkbox" data-pidx="${i}" data-pchk="showInFooter" ${p.showInFooter !== false ? 'checked' : ''} /> Show in Footer</label>
            </div>
          </div>`
        )
        .join('');

      container.querySelectorAll('[data-pidx][data-pk]').forEach((el) => {
        el.addEventListener('input', () => {
          const idx = Number(el.dataset.pidx);
          const key = el.dataset.pk;
          let val = el.value;
          if (key === 'slug') {
            val = val.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
          }
          pages[idx][key] = val;
          markDirty();
        });
      });

      container.querySelectorAll('[data-pidx][data-pchk]').forEach((chk) => {
        chk.addEventListener('change', () => {
          pages[Number(chk.dataset.pidx)][chk.dataset.pchk] = chk.checked;
          markDirty();
        });
      });

      container.querySelectorAll('.js-pick-page-img').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.pidx);
          openMediaPicker((url) => {
            pages[idx].imageUrl = url;
            markDirty();
            draw();
          });
        });
      });

      container.querySelectorAll('.js-del-page').forEach((btn) => {
        btn.addEventListener('click', () => {
          pages.splice(Number(btn.dataset.idx), 1);
          markDirty();
          draw();
        });
      });
    };
    draw();

    document.getElementById('addPageBtn').addEventListener('click', () => {
      const n = pages.length + 1;
      pages.push({
        id: `page-${Date.now()}`,
        slug: `studio-page-${n}`,
        title: `Custom Page ${n}`,
        navLabel: `Page ${n}`,
        showInNavbar: false,
        showInFooter: true,
        published: true,
        subtitle: 'Overview crafted in VENRA CMS.',
        imageUrl: 'hero-studio.jpg',
        content: '### Overview\nWrite your details here.\n\n- Deliverable 1\n- Deliverable 2',
        ctaText: 'Start Project Brief',
        ctaUrl: '/#pricing',
      });
      markDirty();
      draw();
    });
  }

  function renderMediaLibrary() {
    const grid = document.getElementById('libraryMediaGrid');
    const input = document.getElementById('libraryFileInput');

    const drawGrid = () => {
      grid.innerHTML = mediaFiles
        .map(
          (f) => `
          <div class="media-card">
            <img src="/${esc(f.url)}" alt="${esc(f.name)}" />
            <div class="media-name">${esc(f.url)}</div>
            <div class="media-actions">
              <button type="button" class="btn btn-sm btn-white js-copy-url" data-url="${esc(f.url)}">Copy Path</button>
              ${f.deletable ? `<button type="button" class="btn btn-sm btn-danger-outline js-del-media" data-url="${esc(f.url)}">Delete</button>` : ''}
            </div>
          </div>`
        )
        .join('');

      grid.querySelectorAll('.js-copy-url').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await navigator.clipboard?.writeText(btn.dataset.url).catch(() => {});
          showToast(`Copied: ${btn.dataset.url}`);
        });
      });

      grid.querySelectorAll('.js-del-media').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await api(`/api/admin/media?url=${encodeURIComponent(btn.dataset.url)}`, { method: 'DELETE' });
          const res = await api('/api/admin/media');
          mediaFiles = res.files || [];
          drawGrid();
          showToast('Deleted uploaded image');
        });
      });
    };

    drawGrid();

    input.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await uploadImageFile(file);
        drawGrid();
      } catch (err) {
        showToast(err.message);
      } finally {
        input.value = '';
      }
    });
  }

  function renderSubmissions() {
    const container = document.getElementById('submissionsList');
    if (!submissions.length) {
      container.innerHTML = `<p class="hint-text">No client briefs yet. Project briefs submitted from VENRA will appear here automatically.</p>`;
      return;
    }

    container.innerHTML = submissions
      .map(
        (s) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>${esc(s.name)} — ${esc(s.service)} (${esc(s.track)})</strong>
            <div style="display:flex;gap:8px;align-items:center;">
              <select class="js-sub-status" data-id="${esc(s.id)}" style="background:#FFF;color:#2C1A12;border:1px solid rgba(201,164,73,0.7);border-radius:8px;padding:4px 8px;">
                <option value="New" ${s.status === 'New' ? 'selected' : ''}>New</option>
                <option value="Contacted" ${s.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
                <option value="Completed" ${s.status === 'Completed' ? 'selected' : ''}>Completed</option>
              </select>
              <button type="button" class="btn btn-sm btn-danger-outline js-del-sub" data-id="${esc(s.id)}">Delete</button>
            </div>
          </div>
          <p style="margin:4px 0;font-size:0.88rem;"><strong>Email:</strong> ${esc(s.email)} &nbsp;|&nbsp; <strong>Budget:</strong> ${esc(s.budget || 'Flexible')}</p>
          <p style="margin:6px 0 4px;color:#4A3023;font-size:0.88rem;">${esc(s.message || '(No notes)')}</p>
          <small style="color:#705548;">${new Date(s.createdAt).toLocaleString()}</small>
        </div>`
      )
      .join('');

    container.querySelectorAll('.js-sub-status').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await api(`/api/admin/submissions/${encodeURIComponent(sel.dataset.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: sel.value }),
        });
        const found = submissions.find((x) => x.id === sel.dataset.id);
        if (found) found.status = sel.value;
        updateLeadsBadge();
        showToast('Brief status updated');
      });
    });

    container.querySelectorAll('.js-del-sub').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await api(`/api/admin/submissions/${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' });
        submissions = submissions.filter((x) => x.id !== btn.dataset.id);
        updateLeadsBadge();
        renderSubmissions();
        showToast('Brief deleted');
      });
    });
  }

  window.addEventListener('beforeunload', (e) => {
    if (isDirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  checkSession();
})();
