/**
 * PS Workshop Manager - Main UI & Application Logic
 */
(function (global) {
  'use strict';

  const DATA = global.PSData;
  const STORAGE = global.PSStorage;
  const ORDERS = global.PSOrders;

  let state = STORAGE.loadState();

  // Ephemeral UI state
  const ui = {
    activeView: 'orders',
    ordersStatusFilter: 'active',
    ordersPlatformFilter: 'ALL',
    ordersSearch: '',
    selectedOrderId: null,
    mobileDetailOpen: false,

    catalogPlatform: 'PS4',
    catalogAvailFilter: 'ALL',
    catalogGenreFilter: 'ALL',
    catalogDriveFilter: 'ALL',
    catalogSearch: '',

    financePeriod: 'month',
    financeDate: '',
    builder: null
  };

  let confirmCallback = null;

  // ==================== HELPERS ====================
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderGameCover(game, size) {
    const artwork = global.PSGameArtwork || {};
    const id = game.gameId || game.id;
    const file = Object.prototype.hasOwnProperty.call(artwork, id) ? artwork[id] : '';
    return (
      '<span class="game-cover' + (size ? ' game-cover--' + size : '') + '" aria-hidden="true"' +
      (file ? ' data-game-title="' + escapeHtml(game.title) + '"' : '') + '>' +
      (file
        ? '<img src="assets/games/' + escapeHtml(file) + '" alt="" width="96" height="128" loading="lazy" decoding="async">'
        : '') +
      '</span>'
    );
  }

  function bindGameCoverPreview() {
    const preview = document.createElement('div');
    preview.className = 'game-cover-preview';
    preview.hidden = true;
    preview.setAttribute('aria-hidden', 'true');
    preview.innerHTML = '<img alt=""><div class="game-cover-preview-title" dir="ltr"></div>';
    document.body.appendChild(preview);

    const previewImage = preview.querySelector('img');
    const previewTitle = preview.querySelector('.game-cover-preview-title');
    let activeCover = null;
    let timer = null;

    function hidePreview() {
      clearTimeout(timer);
      timer = null;
      activeCover = null;
      preview.hidden = true;
    }

    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      const cover = e.target.closest('.game-cover[data-game-title]');
      if (!cover || cover === activeCover) return;
      hidePreview();
      activeCover = cover;
      timer = setTimeout(function () {
        const image = cover.querySelector('img');
        if (!cover.isConnected || !cover.matches(':hover') || !image || !image.complete || !image.naturalWidth) {
          hidePreview();
          return;
        }

        // Reuse the small local image without downloading a larger version.
        previewImage.src = image.currentSrc || image.src;
        previewTitle.textContent = cover.dataset.gameTitle;
        preview.hidden = false;

        const rect = cover.getBoundingClientRect();
        const bounds = preview.getBoundingClientRect();
        const margin = 12;
        let left = rect.right + margin;
        if (left + bounds.width > global.innerWidth - margin) {
          left = rect.left - bounds.width - margin;
        }
        preview.style.left = Math.max(margin, Math.min(left, global.innerWidth - bounds.width - margin)) + 'px';
        preview.style.top = Math.max(margin, Math.min(
          rect.top + (rect.height - bounds.height) / 2,
          global.innerHeight - bounds.height - margin
        )) + 'px';
      }, 700);
    });

    document.addEventListener('pointerout', function (e) {
      if (activeCover && activeCover.contains(e.target) && !activeCover.contains(e.relatedTarget)) hidePreview();
    });
    previewImage.addEventListener('error', hidePreview);
    document.addEventListener('pointerdown', hidePreview, true);
    document.addEventListener('click', hidePreview, true);
    document.addEventListener('input', hidePreview, true);
    document.addEventListener('change', hidePreview, true);
    document.addEventListener('scroll', hidePreview, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hidePreview();
    });
    global.addEventListener('resize', hidePreview);
    global.addEventListener('blur', hidePreview);
  }

  function formatSize(gb) {
    const n = Number(gb) || 0;
    return n + ' GB';
  }

  function getConsoleModel(modelId) {
    return (
      DATA.CONSOLE_MODELS.find(function (m) {
        return m.id === modelId;
      }) || DATA.CONSOLE_MODELS[1]
    );
  }

  function getServiceLabel(serviceType) {
    if (serviceType === 'flash_games') return 'فلاش + ألعاب';
    if (serviceType === 'games_only') return 'ألعاب فقط';
    if (serviceType === 'repair_games') return 'إصلاح + ألعاب';
    return 'فلاش + ألعاب';
  }

  function getStatusBadge(order) {
    if (order.status === 'delivered') {
      return '<span class="badge badge-muted">تسلمات ✓</span>';
    }
    if (order.status === 'ready') {
      return '<span class="badge badge-success">واجدة للتسليم ✓</span>';
    }
    return '<span class="badge badge-warning">قيد الخدمة</span>';
  }

  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'info');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  function openConfirm(title, message, okLabel, onConfirm) {
    const modal = document.getElementById('modal-confirm');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    document.getElementById('confirm-ok').textContent = okLabel || 'تأكيد';
    confirmCallback = onConfirm;
    modal.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add('hidden');
  }

  function persistAndRender() {
    STORAGE.saveState(state);
    renderAll();
  }

  function applyTheme() {
    const theme = state.settings.theme === 'light' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', theme);
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = theme === 'light' ? '🌙' : '☀️';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f1f5f9' : '#0b0f19');
    }
  }

  function syncActiveViewClasses() {
    document.querySelectorAll('.view').forEach(function (el) {
      el.classList.toggle('active', el.id === 'view-' + ui.activeView);
    });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === ui.activeView);
    });
  }

  function switchView(viewName) {
    ui.activeView = viewName;
    syncActiveViewClasses();
    if (viewName === 'builder') {
      renderBuilder();
    } else if (viewName === 'catalog') {
      renderCatalog();
    } else if (viewName === 'finance') {
      renderFinanceView();
    } else if (viewName === 'settings') {
      renderSettings();
    } else {
      renderOrdersView();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== HEADER & BADGES ====================
  function renderHeader() {
    const shopEl = document.getElementById('header-shop-name');
    if (shopEl) shopEl.textContent = state.settings.shopName || STORAGE.DEFAULT_SETTINGS.shopName;

    const activeOrdersCount = state.orders.filter(function (o) {
      return o.status !== 'delivered';
    }).length;
    const availCatalogCount = state.catalog.filter(function (g) {
      return g.available;
    }).length;

    const badgeOrders = document.getElementById('nav-badge-orders');
    const badgeCatalog = document.getElementById('nav-badge-catalog');
    if (badgeOrders) badgeOrders.textContent = activeOrdersCount;
    if (badgeCatalog) badgeCatalog.textContent = availCatalogCount;
  }

  // ==================== VIEW 1: ORDERS & INSTALL CHECKLIST ====================
  function getFilteredOrders() {
    const q = ui.ordersSearch.trim().toLowerCase();
    return state.orders
      .filter(function (order) {
        if (ui.ordersStatusFilter === 'active') {
          if (order.status === 'delivered') return false;
        } else if (order.status !== ui.ordersStatusFilter) {
          return false;
        }

        if (ui.ordersPlatformFilter !== 'ALL' && order.platform !== ui.ordersPlatformFilter) {
          return false;
        }

        if (q) {
          const model = getConsoleModel(order.consoleModelId);
          const gamesText = (order.games || []).concat(order.removals || [])
            .map(function (g) {
              return g.title;
            })
            .join(' ');
          const haystack = [
            order.customerName,
            order.customerPhone,
            '#' + order.ticketNumber,
            String(order.ticketNumber),
            model.name,
            order.consoleNote,
            gamesText
          ]
            .join(' ')
            .toLowerCase();
          if (haystack.indexOf(q) === -1) return false;
        }
        return true;
      })
      .sort(function (a, b) {
        // In-progress first, then ready, then newest
        const rank = { in_progress: 0, ready: 1, delivered: 2 };
        const ra = rank[a.status] !== undefined ? rank[a.status] : 9;
        const rb = rank[b.status] !== undefined ? rank[b.status] : 9;
        if (ra !== rb) return ra - rb;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }

  function renderOrdersKpis() {
    const kpiEl = document.getElementById('orders-kpis');
    if (!kpiEl) return;

    let inProgressCount = 0;
    let readyCount = 0;
    let deliveredCount = 0;
    let totalRemainingGames = 0;

    state.orders.forEach(function (order) {
      if (order.status === 'in_progress') {
        inProgressCount += 1;
        totalRemainingGames += ORDERS.stats(order).remainingCount;
      } else if (order.status === 'ready') {
        readyCount += 1;
      } else if (order.status === 'delivered') {
        deliveredCount += 1;
      }
    });

    kpiEl.innerHTML =
      '<div class="kpi-card">' +
      '  <span class="kpi-label">قيد الخدمة الآن</span>' +
      '  <strong class="kpi-value kpi-accent-blue">' +
      inProgressCount +
      '</strong>' +
      '</div>' +
      '<div class="kpi-card">' +
      '  <span class="kpi-label">ألعاب باقية للخدمة</span>' +
      '  <strong class="kpi-value kpi-accent-amber">' +
      totalRemainingGames +
      '</strong>' +
      '</div>' +
      '<div class="kpi-card">' +
      '  <span class="kpi-label">واجدة للتسليم</span>' +
      '  <strong class="kpi-value kpi-accent-green">' +
      readyCount +
      '</strong>' +
      '</div>' +
      '<div class="kpi-card">' +
      '  <span class="kpi-label">تسلمات (الأرشيف)</span>' +
      '  <strong class="kpi-value kpi-accent-purple">' +
      deliveredCount +
      '</strong>' +
      '</div>';

    const hasDemo = state.orders.some(function (o) {
      return o.isDemo;
    });
    const demoBanner = document.getElementById('demo-banner');
    if (demoBanner) demoBanner.classList.toggle('hidden', !hasDemo);
  }

  function renderOrdersView() {
    renderOrdersKpis();
    document.querySelectorAll('#orders-status-filters .pill').forEach(function (pill) {
      pill.classList.toggle('active', pill.dataset.statusFilter === ui.ordersStatusFilter);
    });
    document.querySelectorAll('#orders-platform-filters .mini-pill').forEach(function (pill) {
      pill.classList.toggle('active', pill.dataset.platformFilter === ui.ordersPlatformFilter);
    });

    const filtered = getFilteredOrders();
    const listEl = document.getElementById('orders-list');
    const workspaceEl = document.getElementById('orders-workspace');

    // Ensure valid selection on desktop
    const selectedExists = filtered.some(function (o) {
      return o.id === ui.selectedOrderId;
    });
    if (!selectedExists) {
      ui.selectedOrderId = filtered.length > 0 ? filtered[0].id : null;
      if (!ui.selectedOrderId) ui.mobileDetailOpen = false;
    }

    if (workspaceEl) {
      workspaceEl.classList.toggle('mobile-detail-open', Boolean(ui.mobileDetailOpen && ui.selectedOrderId));
    }

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="card detail-empty">' +
        '  <div class="detail-empty-icon">🎮</div>' +
        '  <p>ما كاين حتى طلب فهاد الفلتر دابا.</p>' +
        '  <button type="button" class="btn btn-primary" data-action="quick-new-order">+ سجّل طلب جديد</button>' +
        '</div>';
    } else {
      listEl.innerHTML = filtered
        .map(function (order) {
          const model = getConsoleModel(order.consoleModelId);
          const stats = ORDERS.stats(order);
          const isSelected = order.id === ui.selectedOrderId;
          const platBadgeClass = order.platform === 'PS4' ? 'badge-ps4' : 'badge-ps3';
          const needsFlash = order.serviceType !== 'games_only' && !order.flashDone;

          return (
            '<div class="order-card ' +
            (isSelected ? 'selected' : '') +
            '" data-order-id="' +
            escapeHtml(order.id) +
            '">' +
            '  <div class="order-card-top">' +
            '    <div class="order-customer">' +
            '      <span class="ticket-num">#' +
            order.ticketNumber +
            '</span>' +
            '      <span>' +
            escapeHtml(order.customerName) +
            '</span>' +
            (order.isDemo ? '<span class="badge badge-muted">مثال</span>' : '') +
            '    </div>' +
            getStatusBadge(order) +
            '  </div>' +
            '  <div class="order-meta-line">' +
            '    <span class="badge ' +
            platBadgeClass +
            '" dir="ltr">' +
            escapeHtml(model.name) +
            ' • ' +
            order.diskNominalGb +
            ' GB</span>' +
            '    <span>' +
            escapeHtml(getServiceLabel(order.serviceType)) +
            '</span>' +
            (needsFlash ? '<span class="badge badge-warning">باقي الفلاش</span>' : '') +
            '  </div>' +
            (order.consoleNote
              ? '<div class="order-card-note">📝 ' + escapeHtml(order.consoleNote) + '</div>'
              : '') +
            '  <div class="progress-track"><div class="progress-fill ' +
            (stats.remainingCount === 0 && stats.total > 0 ? 'done' : '') +
            '" style="width:' +
            stats.pct +
            '%"></div></div>' +
            '  <div class="order-card-footer">' +
            '    <span>تكملات: <strong dir="ltr">' +
            stats.doneCount +
            ' / ' +
            stats.total +
            '</strong></span>' +
            (stats.remainingCount > 0
              ? '<span class="badge badge-ps4">باقي ' +
                stats.remainingCount +
                (stats.pendingRemovals.length ? ' • منها للحذف ' + stats.pendingRemovals.length :
                  ' (' + stats.remainingGb + ' GB)') + '</span>'
              : '<span class="badge badge-success">كلشي كمل ✓</span>') +
            '  </div>' +
            '</div>'
          );
        })
        .join('');
    }

    renderOrderDetail();
  }

  function renderChecklistSection(games, removing, done) {
    if (!games.length) return '';
    const heading = removing
      ? (done ? 'تحيدات من بلا الكليان' : 'للحذف من بلا الكليان')
      : (done ? 'تانستالات' : 'للتنصيب');
    const action = done ? 'تراجع ↩' : (removing ? 'تحيدات ✓' : 'تانستالات ✓');
    const bulk = !removing && !done && games.length > 1
      ? '<button type="button" class="btn btn-sm btn-ghost" data-detail-action="install-all">علّم الكل تانستالا ✓</button>'
      : '';
    const rows = games.map(function (g) {
      const catalogGame = !removing && !done && state.catalog.find(function (c) { return c.id === g.gameId; });
      const drive = !removing && !done && (g.driveTag || (catalogGame && catalogGame.driveTag));
      const buttonClass = done ? 'btn-ghost' : (removing ? 'btn-warning' : 'btn-primary');
      return (
        '<div class="install-item ' + (done ? 'done-item' : 'pending-item') +
        '" data-toggle-game="' + escapeHtml(g.gameId) + '" data-task="' + (removing ? 'remove' : 'install') + '">' +
        '  <div class="install-item-main">' +
        '    <button type="button" class="install-check-btn' + (done ? ' checked' : '') +
        '" aria-label="' + action + ' ' + escapeHtml(g.title) + '">✓</button>' +
        renderGameCover(g, 'small') +
        '    <div class="install-game-info">' +
        '      <div class="install-game-title" dir="auto">' + escapeHtml(g.title) + '</div>' +
        '      <div class="install-game-meta">' +
        (g.sizeGb ? '<span dir="ltr">' + formatSize(g.sizeGb) + '</span>' : 'الحجم غير معروف') +
        (drive ? '<span class="badge badge-muted">📁 ' + escapeHtml(drive) + '</span>' : '') +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <button type="button" class="btn btn-sm ' + buttonClass + '">' + action + '</button>' +
        '</div>'
      );
    });
    return (
      '<div class="install-section">' +
      '  <div class="install-section-header"><h4>' + heading + ' (' + games.length + ')</h4>' + bulk + '</div>' +
      '  <div class="checklist-items">' + rows.join('') + '</div>' +
      '</div>'
    );
  }

  function renderOrderDetail() {
    const detailEl = document.getElementById('order-detail');
    if (!detailEl) return;

    const order = state.orders.find(function (o) {
      return o.id === ui.selectedOrderId;
    });

    if (!order) {
      detailEl.innerHTML =
        '<div class="detail-empty">' +
        '  <div class="detail-empty-icon">👈</div>' +
        '  <p>اختار شي طلب باش تتابع التنصيب والحذف.</p>' +
        '</div>';
      return;
    }

    const model = getConsoleModel(order.consoleModelId);
    const stats = ORDERS.stats(order);
    const removals = order.removals || [];
    const doneGames = (order.games || []).filter(function (g) { return g.installed; });
    const doneRemovals = removals.filter(function (g) { return g.removed; });

    const platBadgeClass = order.platform === 'PS4' ? 'badge-ps4' : 'badge-ps3';
    const price = Number(order.priceMad) || 0;
    const paid = Number(order.paidMad) || 0;
    const balanceDue = Math.max(0, price - paid);

    let flashHtml = '';
    if (order.serviceType !== 'games_only') {
      flashHtml =
        '<div class="flash-step-box ' +
        (order.flashDone ? 'done' : '') +
        '">' +
        '  <div>' +
        '    <strong>' +
        (order.flashDone ? '✓ تم الفلاش / التهيئة بنجاح' : '⚡ الخطوة 1: الفلاش / التهيئة مازال ما تدارتش') +
        '</strong>' +
        '    <div class="card-sub">' +
        escapeHtml(getServiceLabel(order.serviceType)) +
        '</div>' +
        '  </div>' +
        '  <button type="button" class="btn btn-sm ' +
        (order.flashDone ? 'btn-ghost' : 'btn-warning') +
        '" data-detail-action="toggle-flash">' +
        (order.flashDone ? 'تراجع ↩' : 'علّم مفلاشية ✓') +
        '</button>' +
        '</div>';
    }

    const checklist =
      renderChecklistSection(stats.pendingRemovals, true, false) +
      renderChecklistSection(stats.pendingGames, false, false) +
      (stats.remainingCount === 0
        ? '<div class="all-installed-banner"><h4>✓ كملتي الخدمة على جميع الألعاب</h4></div>'
        : '') +
      renderChecklistSection(doneRemovals, true, true) +
      renderChecklistSection(doneGames, false, true);

    let statusActionsHtml = '';
    if (order.status === 'in_progress') {
      statusActionsHtml =
        '<button type="button" class="btn btn-success" data-detail-action="mark-ready">واجدة للتسليم ✓</button>';
    } else if (order.status === 'ready') {
      statusActionsHtml =
        '<button type="button" class="btn btn-success" data-detail-action="mark-delivered">تسليم للكليان (أرشفة) 📦</button>' +
        '<button type="button" class="btn btn-ghost" data-detail-action="reopen">إرجاع لقيد الخدمة</button>';
    } else {
      statusActionsHtml =
        '<button type="button" class="btn btn-ghost" data-detail-action="reopen">إعادة فتح الطلب</button>';
    }

    detailEl.innerHTML =
      '<button type="button" class="btn btn-sm btn-ghost detail-back-btn" data-detail-action="mobile-back">← رجوع لقائمة الطلبات</button>' +
      '<div class="detail-header">' +
      '  <div class="detail-title-group">' +
      '    <h3>' +
      '      <span class="ticket-num">#' +
      order.ticketNumber +
      '</span>' +
      '      <span>' +
      escapeHtml(order.customerName) +
      '</span>' +
      getStatusBadge(order) +
      '    </h3>' +
      '    <div class="detail-specs">' +
      '      <span class="badge ' +
      platBadgeClass +
      '" dir="ltr">' +
      escapeHtml(model.name) +
      '</span>' +
      '      <span>الهارد: <strong dir="ltr">' +
      order.diskNominalGb +
      ' GB</strong> (' + (removals.length ? 'متاح بعد الحذف تقريباً' : 'متاح') + ' <span dir="ltr">' +
      ORDERS.capacity(order).available +
      ' GB</span>)</span>' +
      (order.customerPhone
        ? '<span dir="ltr">📞 ' + escapeHtml(order.customerPhone) + '</span>'
        : '') +
      '    </div>' +
      '  </div>' +
      '  <button type="button" class="btn btn-sm btn-outline" data-detail-action="edit-order">✏️ تعديل الطلب / الألعاب</button>' +
      '</div>' +
      (order.consoleNote
        ? '<div class="detail-note-box"><strong>📌 علامة البلا / ملاحظة:</strong> ' +
          escapeHtml(order.consoleNote) +
          '</div>'
        : '') +
      flashHtml +
      '<div class="install-counters">' +
      '  <div class="counter-tile highlight-remaining">' +
      '    <div class="counter-num">' +
      stats.pendingGames.length +
      '</div>' +
      '    <div class="counter-label">باقي للتنصيب<br><bdi dir="ltr">' + formatSize(stats.remainingGb) + '</bdi></div>' +
      '  </div>' +
      '  <div class="counter-tile">' +
      '    <div class="counter-num">' +
      stats.pendingRemovals.length +
      '</div>' +
      '    <div class="counter-label">باقي للحذف<br><bdi dir="ltr">' + removalSizeLabel(stats.pendingRemovals) + '</bdi></div>' +
      '  </div>' +
      '  <div class="counter-tile highlight-done">' +
      '    <div class="counter-num" dir="ltr">' +
      stats.doneCount +
      ' / ' +
      stats.total +
      '</div>' +
      '    <div class="counter-label">تكملات (' +
      stats.pct +
      '%)</div>' +
      '  </div>' +
      '</div>' +
      '<div class="progress-track" style="height:10px">' +
      '  <div class="progress-fill ' +
      (stats.remainingCount === 0 && stats.total > 0 ? 'done' : '') +
      '" style="width:' +
      stats.pct +
      '%"></div>' +
      '</div>' +
      checklist +
      (price > 0 || paid > 0
        ? '<div class="payment-summary-box">' +
          '  <span>💰 الثمن الإجمالي: <strong>' +
          price +
          ' درهم</strong></span>' +
          '  <span>التسبيق: <strong>' +
          paid +
          ' درهم</strong></span>' +
          '  <span>الباقي: <strong style="color:' +
          (balanceDue > 0 ? '#fbbf24' : '#34d399') +
          '">' +
          balanceDue +
          ' درهم</strong></span>' +
          '</div>'
        : '') +
      '<div class="detail-actions">' +
      statusActionsHtml +
      '  <button type="button" class="btn btn-outline" data-detail-action="whatsapp">💬 رسالة واتساب للكليان</button>' +
      '  <button type="button" class="btn btn-outline" data-detail-action="print">🖨️ طباعة تذكرة</button>' +
      '  <button type="button" class="btn btn-ghost" style="color:var(--danger);margin-right:auto" data-detail-action="delete">🗑️ حذف</button>' +
      '</div>';
  }

  function handleDetailAction(action) {
    const order = state.orders.find(function (o) {
      return o.id === ui.selectedOrderId;
    });
    if (!order) return;

    if (action === 'mobile-back') {
      ui.mobileDetailOpen = false;
      renderOrdersView();
      return;
    }

    if (action === 'toggle-flash') {
      order.flashDone = !order.flashDone;
      order.updatedAt = new Date().toISOString();
      persistAndRender();
      showToast(order.flashDone ? '✓ تم تسجيل الفلاش كمكتمل' : 'تم إلغاء حالة الفلاش', 'success');
      return;
    }

    if (action === 'install-all') {
      order.games.forEach(function (g) {
        g.installed = true;
      });
      order.updatedAt = new Date().toISOString();
      persistAndRender();
      showToast('✓ تم تعليم كل الألعاب كمثبتة', 'success');
      return;
    }

    if ((action === 'mark-ready' || action === 'mark-delivered' || action === 'whatsapp') &&
        (order.removals || []).length && ORDERS.stats(order).remainingCount) {
      showToast('كمّل الحذف والتنصيب قبل ما تسجّل الطلب واجد أو تخبر الكليان', 'warning');
      return;
    }

    if (action === 'mark-ready') {
      order.status = 'ready';
      order.updatedAt = new Date().toISOString();
      persistAndRender();
      showToast('✓ الطلب #' + order.ticketNumber + ' ولا واجد للتسليم!', 'success');
      return;
    }

    if (action === 'mark-delivered') {
      order.status = 'delivered';
      order.updatedAt = new Date().toISOString();
      persistAndRender();
      showToast('📦 تم تسجيل تسليم البلا ونقل الطلب للأرشيف', 'success');
      return;
    }

    if (action === 'reopen') {
      order.status = 'in_progress';
      order.updatedAt = new Date().toISOString();
      persistAndRender();
      showToast('تم إرجاع الطلب لقائمة قيد الخدمة');
      return;
    }

    if (action === 'edit-order') {
      startEditOrder(order);
      return;
    }

    if (action === 'whatsapp') {
      sendWhatsAppMessage(order);
      return;
    }

    if (action === 'print') {
      openPrintTicket(order);
      return;
    }

    if (action === 'delete') {
      openConfirm(
        'حذف الطلب',
        'واش بصح بغيتي تمسح طلب الكليان "' + order.customerName + '" (#' + order.ticketNumber + ')؟',
        'نعم، امسح',
        function () {
          state.orders = state.orders.filter(function (o) {
            return o.id !== order.id;
          });
          ui.selectedOrderId = null;
          ui.mobileDetailOpen = false;
          persistAndRender();
          showToast('تم حذف الطلب', 'warning');
        }
      );
    }
  }

  function toggleOrderGame(gameId, removing) {
    const order = state.orders.find(function (o) { return o.id === ui.selectedOrderId; });
    if (!order) return;
    const list = removing ? order.removals : order.games;
    const target = list.find(function (g) { return g.gameId === gameId; });
    if (!target) return;

    const flag = removing ? 'removed' : 'installed';
    target[flag] = !target[flag];
    if (!target[flag] && (order.removals || []).length) order.status = 'in_progress';
    order.updatedAt = new Date().toISOString();
    persistAndRender();

    const remaining = ORDERS.stats(order).remainingCount;
    if (target[flag]) {
      const action = removing ? 'تسجّل الحذف' : 'تسجّل التنصيب';
      showToast('✓ ' + action + ' (باقي ' + remaining + ')', 'success');
    } else {
      showToast('↩ رجعات لقائمة الألعاب لي باقية');
    }
  }

  function sendWhatsAppMessage(order) {
    const model = getConsoleModel(order.consoleModelId);
    const tpl = state.settings.whatsappTemplate || STORAGE.DEFAULT_SETTINGS.whatsappTemplate;
    const msg = ORDERS.message(order, tpl, model.name);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).catch(function () {});
    }

    const rawPhone = (order.customerPhone || '').replace(/[^0-9]/g, '');
    if (rawPhone.length >= 9) {
      let intlPhone = rawPhone;
      if (intlPhone.indexOf('0') === 0) {
        intlPhone = '212' + intlPhone.slice(1);
      }
      const url = 'https://wa.me/' + intlPhone + '?text=' + encodeURIComponent(msg);
      window.open(url, '_blank', 'noopener');
      showToast('✓ تفتح الواتساب ونسخنا الرسالة!', 'success');
    } else {
      showToast('✓ تنسخات رسالة الواتساب! (زيد رقم الهاتف فالطلب باش تفتح ديريكت)', 'success');
    }
  }

  function removalSizeLabel(games) {
    const known = formatSize(ORDERS.sizeOf(games));
    return games.some(function (g) { return !g.sizeGb; }) ? known + ' + ?' : known;
  }

  function ticketGames(games, removing) {
    if (!games || !games.length) return '';
    const title = removing ? 'للحذف من بلا الكليان' : 'للتنصيب';
    const size = removing ? removalSizeLabel(games) : formatSize(ORDERS.sizeOf(games));
    return '<strong>' + title + ' (' + games.length + ' — <bdi dir="ltr">' + size + '</bdi>)</strong>' +
      '<ol class="ticket-games-ol">' + games.map(function (g) {
        const done = removing ? g.removed : g.installed;
        return '<li>' + (done ? '☑ ' : '☐ ') + renderGameCover(g, 'chip') +
          '<bdi>' + escapeHtml(g.title) + '</bdi>' +
          (g.sizeGb ? ' <span dir="ltr">(' + formatSize(g.sizeGb) + ')</span>' : '') + '</li>';
      }).join('') + '</ol>';
  }

  function openPrintTicket(order) {
    const model = getConsoleModel(order.consoleModelId);
    const price = Number(order.priceMad) || 0;
    const paid = Number(order.paidMad) || 0;
    const rem = Math.max(0, price - paid);
    const dateStr = new Date(order.createdAt).toLocaleString('fr-MA');

    const body = document.getElementById('print-ticket-body');
    body.innerHTML =
      '<div class="ticket-sheet">' +
      '  <h4>' +
      escapeHtml(state.settings.shopName) +
      '</h4>' +
      '  <div class="ticket-sheet-meta">' +
      '    <div><strong>تذكرة رقم:</strong> #' +
      order.ticketNumber +
      ' &nbsp;|&nbsp; <strong>التاريخ:</strong> <span dir="ltr">' +
      escapeHtml(dateStr) +
      '</span></div>' +
      '    <div><strong>الكليان:</strong> ' +
      escapeHtml(order.customerName) +
      (order.customerPhone ? ' (<span dir="ltr">' + escapeHtml(order.customerPhone) + '</span>)' : '') +
      '</div>' +
      '    <div><strong>الجهاز:</strong> <span dir="ltr">' +
      escapeHtml(model.name) +
      ' (' +
      order.diskNominalGb +
      ' GB)</span> — ' +
      escapeHtml(getServiceLabel(order.serviceType)) +
      '</div>' +
      (order.consoleNote
        ? '<div><strong>ملاحظة:</strong> ' + escapeHtml(order.consoleNote) + '</div>'
        : '') +
      '  </div>' +
      ticketGames(order.removals, true) +
      ticketGames(order.games, false) +
      (price > 0
        ? '<div style="border-top:1px solid #d1d5db;padding-top:8px;font-size:0.88rem">' +
          'الثمن: <strong>' +
          price +
          ' درهم</strong> | التسبيق: <strong>' +
          paid +
          ' درهم</strong> | الباقي: <strong>' +
          rem +
          ' درهم</strong>' +
          '</div>'
        : '') +
      '</div>';

    document.getElementById('modal-print').classList.remove('hidden');
  }

  // ==================== VIEW 2: ORDER BUILDER ====================
  function resetBuilder() {
    const defModel = getConsoleModel('ps4-slim');
    ui.builder = {
      editingOrderId: null,
      customerName: '',
      customerPhone: '',
      consoleModelId: defModel.id,
      diskNominalGb: defModel.defaultDiskGb,
      usableSpaceGb: DATA.getUsableDiskGb(defModel.defaultDiskGb, defModel.platform),
      serviceType: 'flash_games',
      consoleNote: '',
      priceMad: '',
      paidMad: '',
      availableOnly: true,
      search: '',
      genreFilter: 'ALL',
      gameAction: 'install',
      games: [],
      removals: []
    };
  }

  function startEditOrder(order) {
    ui.builder = {
      editingOrderId: order.id,
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      consoleModelId: order.consoleModelId || 'ps4-slim',
      diskNominalGb: order.diskNominalGb || 500,
      usableSpaceGb: order.usableSpaceGb ?? 408,
      serviceType: order.serviceType || 'flash_games',
      consoleNote: order.consoleNote || '',
      priceMad: order.priceMad ? String(order.priceMad) : '',
      paidMad: order.paidMad ? String(order.paidMad) : '',
      availableOnly: true,
      search: '',
      genreFilter: 'ALL',
      gameAction: (order.games || []).length ? 'install' : 'remove',
      games: (order.games || []).map(function (g) { return { ...g }; }),
      removals: (order.removals || []).map(function (g) { return { ...g }; })
    };
    switchView('builder');
  }

  function syncBuilderInputsFromState() {
    const b = ui.builder;
    document.getElementById('input-customer-name').value = b.customerName;
    document.getElementById('input-customer-phone').value = b.customerPhone;
    document.getElementById('input-usable-space').value = b.usableSpaceGb;
    document.getElementById('input-console-note').value = b.consoleNote;
    document.getElementById('input-price-mad').value = b.priceMad;
    document.getElementById('input-paid-mad').value = b.paidMad;
    document.getElementById('toggle-builder-available-only').checked = b.availableOnly;
    document.getElementById('builder-games-search').value = b.search;
    document.getElementById('builder-genre-filter').value = b.genreFilter;

    const isEditing = Boolean(b.editingOrderId);
    document.getElementById('heading-builder').textContent = isEditing
      ? 'تعديل الطلب والألعاب'
      : 'طلب جديد (كليان جديد)';
    document.getElementById('btn-builder-cancel-edit').classList.toggle('hidden', !isEditing);
    document.getElementById('btn-builder-submit').textContent = isEditing
      ? 'حفظ التعديلات ✓'
      : 'حفظ الطلب ✓';
  }

  function renderBuilder() {
    syncBuilderInputsFromState();
    const b = ui.builder;
    const model = getConsoleModel(b.consoleModelId);

    // Console picker grids
    const ps4Grid = document.getElementById('console-grid-ps4');
    const ps3Grid = document.getElementById('console-grid-ps3');
    ps4Grid.innerHTML = '';
    ps3Grid.innerHTML = '';

    DATA.CONSOLE_MODELS.forEach(function (m) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'console-option ' +
        (m.platform === 'PS3' ? 'ps3-opt ' : '') +
        (m.id === b.consoleModelId ? 'active' : '');
      btn.setAttribute('data-select-console', m.id);
      btn.innerHTML =
        '<div class="console-option-name">' +
        escapeHtml(m.name) +
        '</div>' +
        '<div class="console-option-sub">' +
        escapeHtml(m.subtitle) +
        '</div>';
      if (m.platform === 'PS4') {
        ps4Grid.appendChild(btn);
      } else {
        ps3Grid.appendChild(btn);
      }
    });

    // Disk chips
    const diskChipsEl = document.getElementById('disk-chips');
    diskChipsEl.innerHTML = model.diskOptions
      .map(function (gb) {
        const label = gb >= 1000 ? gb / 1000 + ' TB' : gb + ' GB';
        return (
          '<button type="button" class="disk-chip ' +
          (Number(b.diskNominalGb) === gb ? 'active' : '') +
          '" data-select-disk="' +
          gb +
          '" dir="ltr">' +
          label +
          '</button>'
        );
      })
      .join('');

    // Service type pills
    document.querySelectorAll('#service-type-pills [data-service]').forEach(function (pill) {
      pill.classList.toggle('active', pill.getAttribute('data-service') === b.serviceType);
    });

    // Platform label
    document.getElementById('builder-platform-label').textContent = model.platform;

    renderBuilderGamesList();
    renderBuilderCapacity();
  }

  function renderPickedGames(games, removing) {
    return games.map(function (g) {
      const title = escapeHtml(g.title);
      const size = removing
        ? '<label dir="ltr"><input type="number" min="0" step="0.01" placeholder="?" data-removal-size="' +
          escapeHtml(g.gameId) + '" aria-label="حجم ' + title + ' بالجيغا" value="' +
          (Number(g.sizeGb) || '') + '"> GB</label>'
        : '<span dir="ltr">' + formatSize(g.sizeGb) + '</span>';
      return (
        '<span class="selected-chip' + (removing ? ' removal-chip' : '') + '">' +
        '<span>' + (removing ? 'حذف' : 'تنصيب') + '</span>' + renderGameCover(g, 'chip') +
        '<bdi>' + title + '</bdi>' + size +
        '<button type="button" data-remove-picked="' + escapeHtml(g.gameId) +
        '" aria-label="إلغاء اختيار ' + title + '">✕</button></span>'
      );
    }).join('');
  }

  function renderBuilderGamesList() {
    const b = ui.builder;
    const model = getConsoleModel(b.consoleModelId);
    const q = b.search.trim().toLowerCase();

    const removing = b.gameAction === 'remove';
    const selected = removing ? b.removals : b.games;
    const opposite = removing ? b.games : b.removals;
    document.querySelectorAll('[data-game-action]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.gameAction === b.gameAction));
    });
    document.getElementById('builder-availability').classList.toggle('hidden', removing);
    document.getElementById('removal-hint').classList.toggle('hidden', !removing);
    const manual = document.getElementById('add-manual-removal');
    const exactMatch = removing && q && state.catalog.some(function (g) {
      return g.platform === model.platform && g.title.trim().toLowerCase() === q;
    });
    manual.classList.toggle('hidden', !removing || !q || exactMatch);
    manual.textContent = '+ زيد «' + b.search.trim() + '» للحذف من خارج المكتبة';

    const chipsBar = document.getElementById('builder-selected-chips');
    chipsBar.classList.toggle('hidden', !b.games.length && !b.removals.length);
    chipsBar.innerHTML = renderPickedGames(b.games, false) + renderPickedGames(b.removals, true);

    const games = state.catalog.filter(function (g) {
      if (g.platform !== model.platform) return false;
      if (!removing && b.availableOnly && !g.available && !ORDERS.hasGame(selected, g)) return false;
      if (b.genreFilter !== 'ALL' && g.genre !== b.genreFilter) return false;
      if (q) {
        const hay = (g.title + ' ' + (g.aliases || '') + ' ' + g.genre).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    const listEl = document.getElementById('builder-games-list');
    if (games.length === 0) {
      const totalAvailForPlat = state.catalog.filter(function (g) {
        return g.platform === model.platform && g.available;
      }).length;
      if (!removing && b.availableOnly && totalAvailForPlat === 0) {
        listEl.innerHTML =
          '<div class="detail-empty" style="padding:24px">' +
          '  <p>مازال ما علمتيش على الألعاب المتوفرة عندك لـ ' +
          model.platform +
          '.</p>' +
          '  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
          '    <button type="button" class="btn btn-sm btn-primary" data-action="go-catalog">مكتبة الألعاب</button>' +
          '    <button type="button" class="btn btn-sm btn-ghost" data-action="show-all-builder-games">إظهار كل اللائحة</button>' +
          '  </div>' +
          '</div>';
      } else {
        listEl.innerHTML =
          '<div class="detail-empty" style="padding:24px"><p>ما كاين حتى لعبة بهاد البحث.</p></div>';
      }
      return;
    }

    listEl.innerHTML = games
      .map(function (g) {
        const picked = selected.some(function (item) { return item.gameId === g.id; });
        const conflict = ORDERS.hasGame(opposite, g);
        const label = conflict ? (removing ? 'للتنصيب ✓' : 'للحذف ✓')
          : picked ? 'مختارة ✓' : removing ? 'للحذف' : '+ زيد';
        return (
          '<div class="picker-game-row ' +
          (removing ? 'removal-row ' : '') + (picked ? 'is-selected' : '') +
          (conflict ? ' unavailable">' : '" data-pick-game="' + escapeHtml(g.id) + '">') +
          renderGameCover(g) +
          '  <div class="picker-game-info">' +
          '    <div class="picker-game-title" dir="ltr">' +
          escapeHtml(g.title) +
          '</div>' +
          '    <div class="picker-game-meta">' +
          '      <span>' +
          escapeHtml(g.genre) +
          '</span>' +
          '      <span dir="ltr"><strong>' +
          formatSize(g.sizeGb) +
          '</strong></span>' +
          (!removing && g.driveTag ? '<span>📁 ' + escapeHtml(g.driveTag) + '</span>' : '') +
          (!removing && !g.available ? '<span class="badge badge-muted">غير مفعلة عندي</span>' : '') +
          '    </div>' +
          '  </div>' +
          '  <div class="picker-game-action">' +
          '    <button type="button" class="picker-toggle-btn" aria-pressed="' + picked + '"' +
          (conflict ? ' disabled' : '') + '>' + label +
          '</button>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');
  }

  function toggleBuilderGame(game) {
    const b = ui.builder;
    const removing = b.gameAction === 'remove';
    const selected = removing ? b.removals : b.games;
    const index = selected.findIndex(function (g) { return g.gameId === game.id; });
    if (index !== -1) {
      selected.splice(index, 1);
    } else if (ORDERS.hasGame(b.games, game) || ORDERS.hasGame(b.removals, game)) {
      renderBuilderGamesList();
      showToast('هاد اللعبة راه مختارة فهاد الطلب', 'warning');
      return;
    } else {
      // Re-selecting an existing task during an edit preserves its progress and size.
      const original = state.orders.find(function (o) { return o.id === b.editingOrderId; });
      const tasks = original && (removing ? original.removals : original.games);
      const saved = tasks && tasks.find(function (g) { return g.gameId === game.id; });
      const item = { gameId: game.id, title: game.title, sizeGb: Number(game.sizeGb) || 0 };
      const task = removing ? { removed: false } : { driveTag: game.driveTag || '', installed: false };
      selected.push({ ...item, ...task, ...saved });
    }
    renderBuilderGamesList();
    renderBuilderCapacity();
  }

  function renderBuilderCapacity() {
    const b = ui.builder;
    const model = getConsoleModel(b.consoleModelId);
    const capacity = ORDERS.capacity({ ...b, platform: model.platform });
    const totalGb = capacity.required;
    const usable = capacity.available;
    const pct = totalGb > usable ? 100 : usable ? Math.round(totalGb / usable * 100) : 0;

    document.getElementById('builder-count').textContent = b.games.length;
    document.getElementById('builder-removal-count').textContent = b.removals.length;
    const info = document.getElementById('builder-removal-space');
    info.classList.toggle('hidden', !b.removals.length);
    info.textContent = 'حجم الحذف: ' + formatSize(capacity.reclaimed) +
      ' · المتاح تقريباً: ' + formatSize(usable) +
      (b.removals.some(function (g) { return !g.sizeGb; }) ? ' (بلا الأحجام المجهولة)' : '');
    document.getElementById('builder-total-gb').textContent = totalGb;
    document.getElementById('builder-usable-gb').textContent = usable;

    const bar = document.getElementById('builder-space-bar');
    bar.style.width = pct + '%';
    bar.classList.remove('done', 'warn', 'over');
    if (totalGb > usable) {
      bar.classList.add('over');
    } else if (usable && totalGb / usable >= 0.88) {
      bar.classList.add('warn');
    } else if (totalGb > 0) {
      bar.classList.add('done');
    }

    document.getElementById('builder-space-warning').classList.toggle('hidden', totalGb <= usable);
  }

  function handleBuilderSubmit(e) {
    e.preventDefault();
    const b = ui.builder;
    b.customerName = document.getElementById('input-customer-name').value.trim();
    b.customerPhone = document.getElementById('input-customer-phone').value.trim();
    b.usableSpaceGb = Math.max(0, Number(document.getElementById('input-usable-space').value));
    b.consoleNote = document.getElementById('input-console-note').value.trim();
    b.priceMad = document.getElementById('input-price-mad').value;
    b.paidMad = document.getElementById('input-paid-mad').value;

    if (!b.customerName) {
      showToast('عافاك اكتب اسم الكليان أولاً', 'warning');
      document.getElementById('input-customer-name').focus();
      return;
    }

    if (!b.games.length && !b.removals.length) {
      showToast('اختار لعبة واحدة على الأقل للتنصيب أو للحذف', 'warning');
      return;
    }

    const model = getConsoleModel(b.consoleModelId);
    const nowIso = new Date().toISOString();
    const todayLocal = localDateKey(new Date());

    const existing = state.orders.find(function (o) { return o.id === b.editingOrderId; });
    const order = existing || {
      id: 'ord_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      ticketNumber: state.nextTicketNumber++,
      status: 'in_progress',
      isDemo: false,
      createdAt: nowIso
    };

    const previousPaid = existing ? (Number(existing.paidMad) || 0) : 0;
    const nextPaid = Number(b.paidMad) || 0;
    order.paymentHistory = Array.isArray(order.paymentHistory) ? order.paymentHistory : [];
    if (nextPaid > previousPaid) {
      order.paymentHistory.push({ id: 'pay_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7), amountMad: Math.round((nextPaid - previousPaid) * 100) / 100, date: todayLocal, createdAt: nowIso });
    }

    Object.assign(order, {
      customerName: b.customerName,
      customerPhone: b.customerPhone,
      consoleModelId: model.id,
      platform: model.platform,
      diskNominalGb: b.diskNominalGb,
      usableSpaceGb: b.usableSpaceGb,
      serviceType: b.serviceType,
      flashDone: b.serviceType === 'games_only' || Boolean(order.flashDone),
      consoleNote: b.consoleNote,
      priceMad: Number(b.priceMad) || 0,
      paidMad: Number(b.paidMad) || 0,
      games: b.games,
      removals: b.removals,
      updatedAt: nowIso
    });

    if (!existing) state.orders.unshift(order);
    if (order.removals.length && ORDERS.stats(order).remainingCount) order.status = 'in_progress';
    ui.ordersStatusFilter = order.status === 'delivered' ? 'delivered' : 'active';
    ui.ordersPlatformFilter = 'ALL';
    ui.ordersSearch = '';
    document.getElementById('orders-search').value = '';
    ui.selectedOrderId = order.id;
    ui.mobileDetailOpen = true;
    resetBuilder();
    persistAndRender();
    switchView('orders');
    showToast((existing ? '✓ تم تعديل الطلب #' : '✓ تسجّل طلب #') + order.ticketNumber, 'success');
  }

  // ==================== VIEW 3: CATALOG ====================
  function getFilteredCatalogGames() {
    const q = ui.catalogSearch.trim().toLowerCase();
    const filtered = state.catalog.filter(function (g) {
      if (g.platform !== ui.catalogPlatform) return false;
      if (ui.catalogAvailFilter === 'AVAILABLE' && !g.available) return false;
      if (ui.catalogAvailFilter === 'UNAVAILABLE' && g.available) return false;
      if (ui.catalogAvailFilter === 'RECOMMENDED' && (!g.recommended || g.available)) return false;
      if (ui.catalogGenreFilter !== 'ALL' && g.genre !== ui.catalogGenreFilter) return false;
      if (ui.catalogDriveFilter !== 'ALL' && (g.driveTag || '') !== ui.catalogDriveFilter) return false;
      if (q) {
        const hay = (g.title + ' ' + (g.aliases || '') + ' ' + g.genre + ' ' + (g.driveTag || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (ui.catalogAvailFilter === 'RECOMMENDED') {
      const recommendations = DATA.RECOMMENDATIONS.games;
      filtered.sort(function (a, b) {
        const priorityA = recommendations[a.id] ? recommendations[a.id].priority : Infinity;
        const priorityB = recommendations[b.id] ? recommendations[b.id].priority : Infinity;
        return priorityA - priorityB;
      });
    }
    return filtered;
  }

  function renderRecommendation(game) {
    const research = DATA.RECOMMENDATIONS;
    const recommendation = research.games[game.id];
    if (!recommendation) return '';
    const source = research.sources[recommendation.sourceId];
    return '<div class="catalog-recommendation">' +
      '<p><strong>الأولوية ' + recommendation.priority + '</strong> · ' + escapeHtml(recommendation.reason) + '</p>' +
      '<a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.label) + ' ↗</a>' +
      (recommendation.note ? '<p class="catalog-recommendation-note">' + escapeHtml(recommendation.note) + '</p>' : '') +
      '</div>';
  }

  function populateDriveFilter() {
    const sel = document.getElementById('catalog-drive-filter');
    if (!sel) return;
    const drives = [];
    state.catalog.forEach(function (g) {
      if (g.platform === ui.catalogPlatform && g.driveTag && drives.indexOf(g.driveTag) === -1) {
        drives.push(g.driveTag);
      }
    });
    if (ui.catalogDriveFilter !== 'ALL' && drives.indexOf(ui.catalogDriveFilter) === -1) {
      ui.catalogDriveFilter = 'ALL';
    }
    sel.innerHTML =
      '<option value="ALL">كل الديسكات</option>' +
      drives
        .map(function (d) {
          return '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
        })
        .join('');
    sel.value = ui.catalogDriveFilter;
  }

  function renderCatalog() {
    const ps4All = state.catalog.filter(function (g) {
      return g.platform === 'PS4';
    });
    const ps4Avail = ps4All.filter(function (g) {
      return g.available;
    });
    const ps3All = state.catalog.filter(function (g) {
      return g.platform === 'PS3';
    });
    const ps3Avail = ps3All.filter(function (g) {
      return g.available;
    });

    const recCount = state.catalog.filter(function (g) {
      return g.platform === ui.catalogPlatform && g.recommended && !g.available;
    }).length;

    document.getElementById('catalog-count-ps4').textContent = ps4Avail.length + ' / ' + ps4All.length;
    document.getElementById('catalog-count-ps3').textContent = ps3Avail.length + ' / ' + ps3All.length;
    const recEl = document.getElementById('catalog-rec-count');
    if (recEl) recEl.textContent = recCount;

    const recBanner = document.getElementById('catalog-recommended-banner');
    if (recBanner) recBanner.classList.toggle('hidden', ui.catalogAvailFilter !== 'RECOMMENDED');

    populateDriveFilter();

    document.querySelectorAll('#catalog-platform-tabs [data-catalog-platform]').forEach(function (tab) {
      tab.classList.toggle('active', tab.getAttribute('data-catalog-platform') === ui.catalogPlatform);
    });

    document.querySelectorAll('#catalog-avail-filters [data-avail]').forEach(function (pill) {
      pill.classList.toggle('active', pill.getAttribute('data-avail') === ui.catalogAvailFilter);
    });

    const filtered = getFilteredCatalogGames();
    const listEl = document.getElementById('catalog-list');

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="card detail-empty" style="grid-column:1/-1">' +
        '  <p>ما كاين حتى لعبة فهاد البحث أو الفلتر.</p>' +
        '  <button type="button" class="btn btn-primary" data-action="open-add-game">+ زيد هاد اللعبة</button>' +
        '</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map(function (g) {
        const isRecMissing = Boolean(g.recommended && !g.available);
        return (
          '<div class="catalog-card ' +
          (g.available ? 'is-available ' : '') +
          (isRecMissing ? 'is-recommended-missing' : '') +
          '">' +
          renderGameCover(g) +
          '  <div class="catalog-card-info">' +
          '    <div class="catalog-card-title" dir="ltr">' +
          escapeHtml(g.title) +
          '</div>' +
          '    <div class="catalog-card-meta">' +
          '      <span>' +
          escapeHtml(g.genre) +
          '</span>' +
          '      <span dir="ltr"><strong>' +
          formatSize(g.sizeGb) +
          '</strong></span>' +
          (g.driveTag ? '<span class="badge badge-muted">📁 ' + escapeHtml(g.driveTag) + '</span>' : '') +
          (isRecMissing ? '<span class="badge badge-warning">⭐ من الأفضل تكون عندك</span>' : '') +
          (g.custom ? '<span class="badge badge-ps4">مضافة</span>' : '') +
          '    </div>' +
          (isRecMissing ? renderRecommendation(g) : '') +
          '  </div>' +
          '  <div class="catalog-card-controls">' +
          '    <button type="button" class="btn btn-sm btn-ghost" data-edit-game="' +
          escapeHtml(g.id) +
          '" title="تعديل المعلومات أو الهارد ديسك">✏️</button>' +
          '    <label class="switch-inline" title="متوفرة عندي">' +
          '      <input type="checkbox" data-toggle-avail="' +
          escapeHtml(g.id) +
          '" ' +
          (g.available ? 'checked' : '') +
          ' />' +
          '      <span class="switch-slider"></span>' +
          '    </label>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openGameModal(gameId) {
    const modal = document.getElementById('modal-game');
    const delBtn = document.getElementById('btn-game-modal-delete');
    const existing = gameId
      ? state.catalog.find(function (g) {
          return g.id === gameId;
        })
      : null;

    if (existing) {
      document.getElementById('modal-game-title').textContent = 'تعديل معلومات اللعبة';
      document.getElementById('game-modal-id').value = existing.id;
      document.getElementById('game-modal-title').value = existing.title;
      document.getElementById('game-modal-platform').value = existing.platform;
      document.getElementById('game-modal-size').value = existing.sizeGb;
      document.getElementById('game-modal-genre').value = existing.genre;
      document.getElementById('game-modal-drive').value = existing.driveTag || '';
      document.getElementById('game-modal-aliases').value = existing.aliases || '';
      document.getElementById('game-modal-available').checked = Boolean(existing.available);
      document.getElementById('game-modal-recommended').checked = Boolean(existing.recommended);
      delBtn.classList.remove('hidden');
    } else {
      document.getElementById('modal-game-title').textContent = 'إضافة لعبة جديدة للمكتبة';
      document.getElementById('game-modal-id').value = '';
      document.getElementById('game-modal-title').value = '';
      document.getElementById('game-modal-platform').value = ui.catalogPlatform;
      document.getElementById('game-modal-size').value = ui.catalogPlatform === 'PS4' ? 35 : 10;
      document.getElementById('game-modal-genre').value = DATA.GENRES[0];
      document.getElementById('game-modal-drive').value = '';
      document.getElementById('game-modal-aliases').value = '';
      document.getElementById('game-modal-available').checked = true;
      document.getElementById('game-modal-recommended').checked = false;
      delBtn.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    document.getElementById('game-modal-title').focus();
  }

  function handleGameModalSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('game-modal-id').value;
    const title = document.getElementById('game-modal-title').value.trim();
    const platform = document.getElementById('game-modal-platform').value;
    const sizeGb = Math.max(1, Number(document.getElementById('game-modal-size').value) || 10);
    const genre = document.getElementById('game-modal-genre').value;
    const driveTag = document.getElementById('game-modal-drive').value.trim();
    const aliases = document.getElementById('game-modal-aliases').value.trim();
    const available = document.getElementById('game-modal-available').checked;
    const recommended = document.getElementById('game-modal-recommended').checked;

    if (!title) {
      showToast('اكتب اسم اللعبة أولاً', 'warning');
      return;
    }

    if (id) {
      const target = state.catalog.find(function (g) {
        return g.id === id;
      });
      if (target) {
        target.title = title;
        target.platform = platform;
        target.sizeGb = sizeGb;
        target.genre = genre;
        target.driveTag = driveTag;
        target.aliases = aliases;
        target.available = available;
        target.recommended = recommended;
      }
      showToast('✓ تم تحديث معلومات اللعبة', 'success');
    } else {
      const newGame = {
        id: 'custom-' + platform.toLowerCase() + '-' + Date.now(),
        title: title,
        aliases: aliases,
        platform: platform,
        genre: genre,
        sizeGb: sizeGb,
        available: available,
        driveTag: driveTag,
        recommended: recommended,
        custom: true
      };
      state.catalog.unshift(newGame);
      ui.catalogPlatform = platform;
      showToast('✓ تزادت اللعبة للمكتبة!', 'success');
    }

    closeModal('modal-game');
    persistAndRender();
  }

  // ==================== VIEW 4: SETTINGS ====================
  function renderSettings() {
    document.getElementById('setting-shop-name').value = state.settings.shopName || '';
    document.getElementById('setting-wa-template').value = state.settings.whatsappTemplate || '';
    updatePwaUi();
  }

  function localDateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  function renderFinanceView() {
    const period = ui.financePeriod || 'month';
    const input = document.getElementById('finance-date');
    if (!input) return;
    if (!ui.financeDate) {
      const today = localDateKey(new Date());
      ui.financeDate = period === 'day' ? today : (period === 'month' ? today.slice(0, 7) : today.slice(0, 4));
    }
    input.type = period === 'day' ? 'date' : (period === 'month' ? 'month' : 'number');
    if (period === 'year') { input.min = '2000'; input.max = '2100'; }
    input.value = ui.financeDate;
    const key = ui.financeDate;
    const payments = [];
    state.orders.forEach(function (order) {
      (Array.isArray(order.paymentHistory) ? order.paymentHistory : []).forEach(function (payment) {
        if (!payment || !/^\\d{4}-\\d{2}-\\d{2}$/.test(payment.date || '')) return;
        const matches = period === 'day' ? payment.date === key : (period === 'month' ? payment.date.slice(0, 7) === key : payment.date.slice(0, 4) === key);
        const amount = Number(payment.amountMad) || 0;
        if (matches && amount > 0) payments.push({ order: order, payment: payment, amount: amount });
      });
    });
    const total = payments.reduce(function (sum, item) { return sum + item.amount; }, 0);
    document.getElementById('finance-total').textContent = total.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' DH';
    document.getElementById('finance-period-label').textContent = period === 'day' ? 'نهار ' + key : (period === 'month' ? 'شهر ' + key : 'سنة ' + key);
    const list = document.getElementById('finance-payments-list');
    list.innerHTML = payments.length ? payments.sort(function (a, b) { return b.payment.date.localeCompare(a.payment.date); }).map(function (item) {
      return '<div class="finance-payment-row"><div><strong>' + escapeHtml(item.order.customerName || 'كليان') + '</strong><small>طلب #' + escapeHtml(item.order.ticketNumber) + ' · ' + escapeHtml(item.payment.date) + '</small></div><strong dir="ltr">+' + item.amount.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' DH</strong></div>';
    }).join('') : '<p class="field-hint">ما كاين حتى مبلغ مقبوض فهاد الفترة.</p>';
  }

  function populateGenreSelects() {
    const selects = [
      document.getElementById('builder-genre-filter'),
      document.getElementById('catalog-genre-filter'),
      document.getElementById('game-modal-genre')
    ];
    selects.forEach(function (sel, idx) {
      if (!sel) return;
      const includeAll = idx < 2;
      sel.innerHTML = (includeAll ? '<option value="ALL">كل الأنواع</option>' : '') +
        DATA.GENRES.map(function (genre) {
          return '<option value="' + escapeHtml(genre) + '">' + escapeHtml(genre) + '</option>';
        }).join('');
    });
  }

  function renderAll() {
    applyTheme();
    renderHeader();
    if (ui.activeView === 'orders') renderOrdersView();
    if (ui.activeView === 'builder') renderBuilder();
    if (ui.activeView === 'catalog') renderCatalog();
    if (ui.activeView === 'settings') renderSettings();
    if (ui.activeView === 'finance') renderFinanceView();
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    bindGameCoverPreview();

    document.addEventListener('change', function (e) {
      if (e.target.id === 'finance-period') {
        ui.financePeriod = e.target.value;
        const today = localDateKey(new Date());
        ui.financeDate = ui.financePeriod === 'day' ? today : (ui.financePeriod === 'month' ? today.slice(0, 7) : today.slice(0, 4));
        renderFinanceView();
      } else if (e.target.id === 'finance-date') {
        ui.financeDate = e.target.value;
        renderFinanceView();
      }
    });

    // Keep the controller placeholder visible if a local cover cannot be loaded.
    document.addEventListener('error', function (e) {
      if (e.target.matches && e.target.matches('.game-cover img')) e.target.remove();
    }, true);

    // Navigation buttons
    document.addEventListener('click', function (e) {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        const dest = navBtn.getAttribute('data-nav');
        if (dest === 'builder' && ui.activeView !== 'builder' && !ui.builder.editingOrderId) {
          resetBuilder();
        }
        switchView(dest);
        return;
      }

      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
        return;
      }

      // Orders status filters
      const statusPill = e.target.closest('#orders-status-filters [data-status-filter]');
      if (statusPill) {
        ui.ordersStatusFilter = statusPill.getAttribute('data-status-filter');
        ui.mobileDetailOpen = false;
        renderOrdersView();
        return;
      }

      // Orders platform filters
      const platPill = e.target.closest('#orders-platform-filters [data-platform-filter]');
      if (platPill) {
        ui.ordersPlatformFilter = platPill.getAttribute('data-platform-filter');
        renderOrdersView();
        return;
      }

      // Order card select
      const orderCard = e.target.closest('[data-order-id]');
      if (orderCard) {
        ui.selectedOrderId = orderCard.getAttribute('data-order-id');
        ui.mobileDetailOpen = true;
        renderOrdersView();
        return;
      }

      // Order detail actions
      const detailActionBtn = e.target.closest('[data-detail-action]');
      if (detailActionBtn) {
        handleDetailAction(detailActionBtn.getAttribute('data-detail-action'));
        return;
      }

      // Record or undo one installation or removal
      const toggleGameRow = e.target.closest('[data-toggle-game]');
      if (toggleGameRow) {
        toggleOrderGame(toggleGameRow.dataset.toggleGame, toggleGameRow.dataset.task === 'remove');
        return;
      }

      // Quick actions
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.getAttribute('data-action');
        if (act === 'quick-new-order') {
          resetBuilder();
          switchView('builder');
        } else if (act === 'go-catalog') {
          switchView('catalog');
        } else if (act === 'show-all-builder-games') {
          ui.builder.availableOnly = false;
          document.getElementById('toggle-builder-available-only').checked = false;
          renderBuilderGamesList();
        } else if (act === 'open-add-game') {
          openGameModal(null);
        }
        return;
      }

      // Builder: console model pick
      const consoleOpt = e.target.closest('[data-select-console]');
      if (consoleOpt) {
        const nextModel = getConsoleModel(consoleOpt.getAttribute('data-select-console'));
        const prevModel = getConsoleModel(ui.builder.consoleModelId);
        ui.builder.consoleModelId = nextModel.id;
        ui.builder.diskNominalGb = nextModel.defaultDiskGb;
        ui.builder.usableSpaceGb = DATA.getUsableDiskGb(nextModel.defaultDiskGb, nextModel.platform);
        if (nextModel.platform !== prevModel.platform) {
          ui.builder.games = [];
          ui.builder.removals = [];
        }
        renderBuilder();
        return;
      }

      // Builder: disk capacity pick
      const diskOpt = e.target.closest('[data-select-disk]');
      if (diskOpt) {
        const gb = Number(diskOpt.getAttribute('data-select-disk'));
        const m = getConsoleModel(ui.builder.consoleModelId);
        ui.builder.diskNominalGb = gb;
        ui.builder.usableSpaceGb = DATA.getUsableDiskGb(gb, m.platform);
        document.getElementById('input-usable-space').value = ui.builder.usableSpaceGb;
        renderBuilder();
        return;
      }

      // Builder: service type pick
      const svcBtn = e.target.closest('#service-type-pills [data-service]');
      if (svcBtn) {
        ui.builder.serviceType = svcBtn.getAttribute('data-service');
        document.querySelectorAll('#service-type-pills .pill').forEach(function (p) {
          p.classList.toggle('active', p === svcBtn);
        });
        return;
      }

      const gameAction = e.target.closest('[data-game-action]');
      if (gameAction) {
        ui.builder.gameAction = gameAction.dataset.gameAction;
        ui.builder.search = '';
        ui.builder.genreFilter = 'ALL';
        syncBuilderInputsFromState();
        renderBuilderGamesList();
        document.getElementById('builder-games-list').scrollTop = 0;
        return;
      }

      const pickRow = e.target.closest('[data-pick-game]');
      if (pickRow) {
        const game = state.catalog.find(function (g) { return g.id === pickRow.dataset.pickGame; });
        toggleBuilderGame(game);
        return;
      }

      const removeChip = e.target.closest('[data-remove-picked]');
      if (removeChip) {
        const gid = removeChip.dataset.removePicked;
        ui.builder.games = ui.builder.games.filter(function (g) { return g.gameId !== gid; });
        ui.builder.removals = ui.builder.removals.filter(function (g) { return g.gameId !== gid; });
        renderBuilderGamesList();
        renderBuilderCapacity();
        return;
      }

      // Catalog: platform tabs
      const catPlatTab = e.target.closest('[data-catalog-platform]');
      if (catPlatTab) {
        ui.catalogPlatform = catPlatTab.getAttribute('data-catalog-platform');
        renderCatalog();
        return;
      }

      // Catalog: availability filter
      const catAvailPill = e.target.closest('#catalog-avail-filters [data-avail]');
      if (catAvailPill) {
        ui.catalogAvailFilter = catAvailPill.getAttribute('data-avail');
        renderCatalog();
        return;
      }

      // Catalog: edit game modal
      const editGameBtn = e.target.closest('[data-edit-game]');
      if (editGameBtn) {
        openGameModal(editGameBtn.getAttribute('data-edit-game'));
      }
    });

    // Catalog availability checkbox toggle
    document.addEventListener('change', function (e) {
      const availToggle = e.target.closest('[data-toggle-avail]');
      if (availToggle) {
        const gid = availToggle.getAttribute('data-toggle-avail');
        const game = state.catalog.find(function (g) {
          return g.id === gid;
        });
        if (game) {
          game.available = availToggle.checked;
          persistAndRender();
          showToast(
            game.available ? '✓ ولا متوفر عندك: ' + game.title : 'تحيد من المتوفر: ' + game.title,
            game.available ? 'success' : 'info'
          );
        }
      }
    });

    // Theme toggle
    document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('btn-settings-theme').addEventListener('click', toggleTheme);

    // Inline new order button
    document.getElementById('btn-orders-new').addEventListener('click', function () {
      resetBuilder();
      switchView('builder');
    });

    // Clear demo banner button
    document.getElementById('btn-clear-demo').addEventListener('click', clearDemoOrders);
    document.getElementById('btn-settings-clear-demo').addEventListener('click', clearDemoOrders);
    document.getElementById('btn-settings-restore-demo').addEventListener('click', function () {
      const existingIds = {};
      state.orders.forEach(function (o) {
        existingIds[o.id] = true;
      });
      STORAGE.createDemoOrders().forEach(function (demo) {
        if (!existingIds[demo.id]) state.orders.push(demo);
      });
      persistAndRender();
      switchView('orders');
      showToast('تم إرجاع الأمثلة التجريبية', 'success');
    });

    // Orders search
    document.getElementById('orders-search').addEventListener('input', function (e) {
      ui.ordersSearch = e.target.value;
      renderOrdersView();
    });

    document.getElementById('add-manual-removal').addEventListener('click', function () {
      const title = ui.builder.search.trim();
      if (!title || ui.builder.gameAction !== 'remove') return;
      ui.builder.search = '';
      document.getElementById('builder-games-search').value = '';
      toggleBuilderGame({ id: 'manual_' + Date.now(), title: title });
    });
    document.getElementById('builder-selected-chips').addEventListener('input', function (e) {
      const id = e.target.dataset.removalSize;
      if (!id) return;
      const game = ui.builder.removals.find(function (g) { return g.gameId === id; });
      game.sizeGb = Math.max(0, Number(e.target.value));
      renderBuilderCapacity();
    });
    document.getElementById('builder-games-search').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') e.preventDefault();
    });

    // Builder inputs
    document.getElementById('input-customer-name').addEventListener('input', function (e) {
      ui.builder.customerName = e.target.value;
    });
    document.getElementById('input-customer-phone').addEventListener('input', function (e) {
      ui.builder.customerPhone = e.target.value;
    });
    document.getElementById('input-usable-space').addEventListener('input', function (e) {
      ui.builder.usableSpaceGb = Number(e.target.value) || 0;
      renderBuilderCapacity();
    });
    document.getElementById('input-console-note').addEventListener('input', function (e) {
      ui.builder.consoleNote = e.target.value;
    });
    document.getElementById('input-price-mad').addEventListener('input', function (e) {
      ui.builder.priceMad = e.target.value;
    });
    document.getElementById('input-paid-mad').addEventListener('input', function (e) {
      ui.builder.paidMad = e.target.value;
    });
    document.getElementById('toggle-builder-available-only').addEventListener('change', function (e) {
      ui.builder.availableOnly = e.target.checked;
      renderBuilderGamesList();
    });
    document.getElementById('builder-games-search').addEventListener('input', function (e) {
      ui.builder.search = e.target.value;
      renderBuilderGamesList();
    });
    document.getElementById('builder-genre-filter').addEventListener('change', function (e) {
      ui.builder.genreFilter = e.target.value;
      renderBuilderGamesList();
    });
    document.getElementById('btn-builder-cancel-edit').addEventListener('click', function () {
      resetBuilder();
      switchView('orders');
    });
    document.getElementById('order-builder-form').addEventListener('submit', handleBuilderSubmit);

    // Catalog filters & bulk actions
    document.getElementById('catalog-search').addEventListener('input', function (e) {
      ui.catalogSearch = e.target.value;
      renderCatalog();
    });
    document.getElementById('catalog-genre-filter').addEventListener('change', function (e) {
      ui.catalogGenreFilter = e.target.value;
      renderCatalog();
    });
    document.getElementById('catalog-drive-filter').addEventListener('change', function (e) {
      ui.catalogDriveFilter = e.target.value;
      renderCatalog();
    });
    document.getElementById('btn-add-game').addEventListener('click', function () {
      openGameModal(null);
    });
    document.getElementById('btn-catalog-enable-all').addEventListener('click', function () {
      const targets = getFilteredCatalogGames();
      if (targets.length === 0) return;
      openConfirm(
        'تفعيل كل الألعاب الظاهرة',
        'واش بغيتي تعلم على هاد ' + targets.length + ' لعبة كاملة بأنها متوفرة عندك فالمحل؟',
        'نعم، فعّل الكل',
        function () {
          targets.forEach(function (g) {
            g.available = true;
          });
          persistAndRender();
          showToast('✓ تم تفعيل ' + targets.length + ' لعبة', 'success');
        }
      );
    });
    document.getElementById('btn-catalog-disable-all').addEventListener('click', function () {
      const targets = getFilteredCatalogGames();
      if (targets.length === 0) return;
      openConfirm(
        'إلغاء تحديد الألعاب الظاهرة',
        'واش بغيتي تحيد التفعيل على هاد ' + targets.length + ' لعبة؟',
        'نعم، حيد التحديد',
        function () {
          targets.forEach(function (g) {
            g.available = false;
          });
          persistAndRender();
          showToast('تم إلغاء تحديد الألعاب الظاهرة', 'warning');
        }
      );
    });

    // Game Modal
    document.getElementById('form-game-modal').addEventListener('submit', handleGameModalSubmit);
    document.getElementById('btn-game-modal-delete').addEventListener('click', function () {
      const gid = document.getElementById('game-modal-id').value;
      const g = state.catalog.find(function (item) {
        return item.id === gid;
      });
      if (!g) return;
      closeModal('modal-game');
      openConfirm(
        'حذف لعبة من المكتبة',
        'واش بغيتي تحذف "' + g.title + '" نهائياً من المكتبة؟',
        'نعم، احذف',
        function () {
          state.catalog = state.catalog.filter(function (item) {
            return item.id !== gid;
          });
          persistAndRender();
          showToast('تم حذف اللعبة من المكتبة', 'warning');
        }
      );
    });

    // Confirm Modal
    document.getElementById('confirm-cancel').addEventListener('click', function () {
      confirmCallback = null;
      closeModal('modal-confirm');
    });
    document.getElementById('confirm-ok').addEventListener('click', function () {
      const cb = confirmCallback;
      confirmCallback = null;
      closeModal('modal-confirm');
      if (typeof cb === 'function') cb();
    });

    // Print ticket
    document.getElementById('btn-do-print').addEventListener('click', function () {
      window.print();
    });

    // Settings
    document.getElementById('btn-save-settings').addEventListener('click', function () {
      state.settings.shopName =
        document.getElementById('setting-shop-name').value.trim() || STORAGE.DEFAULT_SETTINGS.shopName;
      state.settings.whatsappTemplate =
        document.getElementById('setting-wa-template').value.trim() ||
        STORAGE.DEFAULT_SETTINGS.whatsappTemplate;
      persistAndRender();
      showToast('✓ تم حفظ الإعدادات', 'success');
    });

    document.getElementById('btn-export-backup').addEventListener('click', function () {
      const json = STORAGE.exportStateJson(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ps-workshop-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('✓ تم تحميل النسخة الاحتياطية', 'success');
    });

    document.getElementById('input-import-backup').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const imported = STORAGE.parseImportedJson(reader.result);
          openConfirm(
            'استيراد نسخة احتياطية',
            'غادي نعوضو البيانات الحالية بهاد النسخة الاحتياطية (' +
              imported.orders.length +
              ' طلب). واش متأكد؟',
            'نعم، استورد',
            function () {
              state = imported;
              ui.selectedOrderId = null;
              ui.mobileDetailOpen = false;
              persistAndRender();
              showToast('✓ تم استرجاع النسخة الاحتياطية بنجاح', 'success');
            }
          );
        } catch (err) {
          showToast(err.message || 'خطأ فقراءة الملف', 'danger');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'light' ? 'dark' : 'light';
    persistAndRender();
  }

  function clearDemoOrders() {
    state.orders = state.orders.filter(function (o) {
      return !o.isDemo;
    });
    ui.selectedOrderId = null;
    ui.mobileDetailOpen = false;
    persistAndRender();
    showToast('✓ تم مسح الأمثلة التجريبية — المحل جاهز للخدمة!', 'success');
  }

  // ==================== PWA & OFFLINE SUPPORT ====================
  const pwa = {
    deferredPrompt: null,
    registration: null,
    waitingWorker: null,
    reloading: false,
    artworkWarmSent: false,
    cacheStats: null,
    persisted: null
  };

  function getArtworkUrls() {
    const artwork = global.PSGameArtwork || {};
    const seen = Object.create(null);
    const urls = [];
    Object.keys(artwork).forEach(function (key) {
      const file = artwork[key];
      if (!file) return;
      const path = './assets/games/' + file;
      if (!seen[path]) {
        seen[path] = true;
        urls.push(path);
      }
    });
    return urls;
  }

  function isStandaloneMode() {
    const standaloneMedia =
      typeof global.matchMedia === 'function' &&
      global.matchMedia('(display-mode: standalone)').matches;
    return Boolean(standaloneMedia || global.navigator.standalone === true);
  }

  function isIosDevice() {
    const ua = global.navigator.userAgent || '';
    const isTouchMac =
      global.navigator.platform === 'MacIntel' && (global.navigator.maxTouchPoints || 0) > 1;
    return /iphone|ipad|ipod/i.test(ua) || isTouchMac;
  }

  function postSwMessage(payload) {
    const target =
      (global.navigator.serviceWorker && global.navigator.serviceWorker.controller) ||
      (pwa.registration && pwa.registration.active);
    if (target) {
      target.postMessage(payload);
      return true;
    }
    return false;
  }

  function requestPersistentStorage() {
    if (!global.navigator.storage || typeof global.navigator.storage.persist !== 'function') {
      return;
    }
    global.navigator.storage
      .persist()
      .then(function (granted) {
        pwa.persisted = Boolean(granted);
        updatePwaUi();
      })
      .catch(function () {});
  }

  function warmArtworkCache() {
    if (pwa.artworkWarmSent || !global.navigator.onLine) return;
    if (document.readyState !== 'complete') {
      if (!pwa.warmScheduledOnLoad) {
        pwa.warmScheduledOnLoad = true;
        global.addEventListener(
          'load',
          function () {
            setTimeout(warmArtworkCache, 600);
          },
          { once: true }
        );
      }
      return;
    }
    const urls = getArtworkUrls();
    if (postSwMessage({ type: 'CACHE_ARTWORK', urls: urls })) {
      pwa.artworkWarmSent = true;
    }
  }

  function updateOnlineStatus() {
    const offlinePill = document.getElementById('pwa-offline-pill');
    if (offlinePill) {
      offlinePill.classList.toggle('hidden', global.navigator.onLine);
    }
    if (global.navigator.onLine) {
      warmArtworkCache();
    }
    updatePwaUi();
  }

  function updatePwaUi() {
    const canInstall = Boolean(pwa.deferredPrompt && !isStandaloneMode());
    const topInstallBtn = document.getElementById('btn-pwa-install');
    const settingsInstallBtn = document.getElementById('btn-settings-install');
    const updateBanner = document.getElementById('pwa-update-banner');
    const statusText = document.getElementById('pwa-status-text');
    const guideBox = document.getElementById('pwa-guide-box');
    const checkBtn = document.getElementById('btn-check-update');

    if (topInstallBtn) topInstallBtn.classList.toggle('hidden', !canInstall);
    if (settingsInstallBtn) settingsInstallBtn.classList.toggle('hidden', !canInstall);
    if (updateBanner) updateBanner.classList.toggle('hidden', !pwa.waitingWorker);

    const standalone = isStandaloneMode();
    const secure = Boolean(global.isSecureContext);
    const hasSw = Boolean('serviceWorker' in global.navigator && secure);

    if (checkBtn) {
      checkBtn.classList.toggle('hidden', !hasSw);
    }

    if (statusText) {
      const parts = [];
      parts.push(standalone ? 'الوضع الحالي: مثبت كتطبيق مستقل ✓' : 'الوضع الحالي: مفتوح عبر المتصفح');
      parts.push(global.navigator.onLine ? 'متصل بالأنترنيت' : 'بدون أنترنيت (البيانات محفوظة محلياً)');
      if (hasSw && pwa.cacheStats) {
        parts.push(
          'جاهز بدون أنترنيت ✓ (' +
            pwa.cacheStats.artworkCount +
            ' صورة لعبة محفوظة)'
        );
      } else if (hasSw) {
        parts.push('جاري تهيئة ملفات الأوفلاين...');
      } else {
        parts.push('العمل بدون أنترنيت يحتاج رابط HTTPS أو localhost');
      }
      if (pwa.persisted === true) {
        parts.push('حفظ دائم مفعّل ✓');
      }
      statusText.textContent = parts.join(' • ');
    }

    if (guideBox) {
      let guideHtml = '';
      if (!secure) {
        guideHtml =
          'باش يخدم التثبيت والأوفلاين على التليفون، خاص التطبيق يتحل عبر رابط <strong>HTTPS</strong> (بحال GitHub Pages أو Cloudflare Pages) أو <code>localhost</code>. حالياً التطبيق مفتوح من ملف محلي أو HTTP عادي.';
      } else if (!standalone && isIosDevice()) {
        guideHtml =
          '<strong>لتثبيت التطبيق على iPhone / iPad:</strong> افتح التطبيق فـ Safari، اضغط على زر <strong>المشاركة (Share ⬆)</strong> لتحت، ومن بعد اختار <strong>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</strong>.';
      } else if (!standalone && !canInstall) {
        guideHtml =
          'تقدر تثبت التطبيق من قائمة المتصفح (⋮) عبر اختيار <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>. المعلومات ديالك كتبقى مسجلة محلياً فكل جهاز بوحدو — استعمل النسخ الاحتياطي (JSON) ملي تبغي تنقلها بين البيسي والتليفون.';
      } else if (standalone) {
        guideHtml =
          'التطبيق راه خدام دابا كتطبيق مستقل وبدون أنترنيت. تذكر تصدّر نسخة احتياطية (JSON) من الفوق ملي تبغي تنقل الطلبات بين التليفون والبيسي.';
      }
      guideBox.innerHTML = guideHtml;
      guideBox.classList.toggle('hidden', !guideHtml);
    }
  }

  function promptInstallApp() {
    if (!pwa.deferredPrompt) return;
    const promptEvent = pwa.deferredPrompt;
    pwa.deferredPrompt = null;
    updatePwaUi();
    promptEvent.prompt();
    promptEvent.userChoice
      .then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          requestPersistentStorage();
          showToast('✓ جاري تثبيت التطبيق على جهازك...', 'success');
        }
      })
      .catch(function () {});
  }

  function watchInstallingWorker(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', function () {
      if (worker.state === 'installed' && global.navigator.serviceWorker.controller) {
        pwa.waitingWorker = (pwa.registration && pwa.registration.waiting) || worker;
        updatePwaUi();
      }
    });
  }

  function initPwa() {
    function checkForUpdate() {
      if (pwa.registration && global.navigator.onLine) {
        pwa.registration.update().catch(function () {});
      }
    }

    global.addEventListener('online', function () {
      updateOnlineStatus();
      checkForUpdate();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
    global.addEventListener('offline', updateOnlineStatus);

    global.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      pwa.deferredPrompt = e;
      updatePwaUi();
    });

    global.addEventListener('appinstalled', function () {
      pwa.deferredPrompt = null;
      requestPersistentStorage();
      updatePwaUi();
      showToast('✓ تم تثبيت LYAZIDI GAMES كتطبيق بنجاح', 'success');
    });

    const topInstallBtn = document.getElementById('btn-pwa-install');
    const settingsInstallBtn = document.getElementById('btn-settings-install');
    const updateBtn = document.getElementById('btn-pwa-update');
    const checkBtn = document.getElementById('btn-check-update');

    if (topInstallBtn) topInstallBtn.addEventListener('click', promptInstallApp);
    if (settingsInstallBtn) settingsInstallBtn.addEventListener('click', promptInstallApp);

    if (updateBtn) {
      updateBtn.addEventListener('click', function () {
        if (!pwa.waitingWorker) return;
        updateBtn.disabled = true;
        pwa.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      });
    }

    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        if (!global.navigator.onLine) {
          showToast('راكم حالياً بدون أنترنيت — التحديث يحتاج اتصال', 'warning');
          return;
        }
        checkForUpdate();
        if (postSwMessage({ type: 'REFRESH_CACHE', urls: getArtworkUrls() })) {
          showToast('جاري التحقق من التحديثات وحفظ صور الألعاب...', 'info');
        } else {
          showToast('ملفات الأوفلاين مازال كتتهيأ، حاول بعد لحظات', 'info');
        }
      });
    }

    if (isStandaloneMode()) {
      requestPersistentStorage();
    }

    if ('serviceWorker' in global.navigator && global.isSecureContext) {
      global.navigator.serviceWorker.addEventListener('message', function (event) {
        const msg = event.data || {};
        if (msg.type === 'ARTWORK_CACHED') {
          postSwMessage({ type: 'GET_CACHE_STATUS' });
        } else if (msg.type === 'CACHE_STATUS') {
          pwa.cacheStats = msg;
          updatePwaUi();
        } else if (msg.type === 'CACHE_REFRESHED') {
          pwa.cacheStats = msg;
          updatePwaUi();
          showToast('✓ تم فحص ملفات الأوفلاين وحفظ ' + msg.artworkCount + ' صورة لعبة للأوفلاين', 'success');
        } else if (msg.type === 'CACHE_ERROR') {
          showToast('تعذر تحديث بعض الملفات، تأكد من الاتصال بالأنترنيت', 'warning');
        }
      });

      global.navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (pwa.reloading) return;
        pwa.reloading = true;
        global.location.reload();
      });

      global.navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then(function (reg) {
          pwa.registration = reg;
          if (reg.waiting) {
            pwa.waitingWorker = reg.waiting;
          }
          if (reg.installing) {
            watchInstallingWorker(reg.installing);
          }
          reg.addEventListener('updatefound', function () {
            watchInstallingWorker(reg.installing);
          });
          updatePwaUi();
          return global.navigator.serviceWorker.ready;
        })
        .then(function () {
          postSwMessage({ type: 'GET_CACHE_STATUS' });
          warmArtworkCache();
          updatePwaUi();
        })
        .catch(function (err) {
          console.warn('Service Worker registration skipped:', err);
          updatePwaUi();
        });
    }

    updateOnlineStatus();
  }

  function applyInitialViewFromUrl() {
    try {
      const params = new URLSearchParams(global.location.search);
      const requested = params.get('view');
      if (requested && ['orders', 'builder', 'catalog', 'finance', 'settings'].indexOf(requested) !== -1) {
        ui.activeView = requested;
        syncActiveViewClasses();
      }
    } catch (err) {}
  }

  // ==================== INIT ====================
  function init() {
    populateGenreSelects();
    resetBuilder();
    bindEvents();
    applyInitialViewFromUrl();
    initPwa();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
