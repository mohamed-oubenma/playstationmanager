/**
 * PS Workshop Manager - Main UI & Application Logic
 */
(function (global) {
  'use strict';

  const DATA = global.PSData;
  const STORAGE = global.PSStorage;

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

    builder: {
      editingOrderId: null,
      customerName: '',
      customerPhone: '',
      consoleModelId: 'ps4-slim',
      diskNominalGb: 500,
      usableSpaceGb: 408,
      serviceType: 'flash_games',
      consoleNote: '',
      priceMad: '',
      paidMad: '',
      availableOnly: true,
      search: '',
      genreFilter: 'ALL',
      selectedGameIds: []
    }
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
    return '<span class="badge badge-warning">قيد التنصيب</span>';
  }

  function getOrderStats(order) {
    const games = Array.isArray(order.games) ? order.games : [];
    const total = games.length;
    let doneCount = 0;
    let totalGb = 0;
    let remainingGb = 0;

    games.forEach(function (g) {
      const sz = Number(g.sizeGb) || 0;
      totalGb += sz;
      if (g.installed) {
        doneCount += 1;
      } else {
        remainingGb += sz;
      }
    });

    const remainingCount = total - doneCount;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    return {
      total: total,
      doneCount: doneCount,
      remainingCount: remainingCount,
      totalGb: totalGb,
      remainingGb: remainingGb,
      pct: pct
    };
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

  function switchView(viewName) {
    ui.activeView = viewName;
    document.querySelectorAll('.view').forEach(function (el) {
      el.classList.toggle('active', el.id === 'view-' + viewName);
    });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === viewName);
    });
    if (viewName === 'builder') {
      renderBuilder();
    } else if (viewName === 'catalog') {
      renderCatalog();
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
          const gamesText = (order.games || [])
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
        totalRemainingGames += getOrderStats(order).remainingCount;
      } else if (order.status === 'ready') {
        readyCount += 1;
      } else if (order.status === 'delivered') {
        deliveredCount += 1;
      }
    });

    kpiEl.innerHTML =
      '<div class="kpi-card">' +
      '  <span class="kpi-label">قيد التنصيب الآن</span>' +
      '  <strong class="kpi-value kpi-accent-blue">' +
      inProgressCount +
      '</strong>' +
      '</div>' +
      '<div class="kpi-card">' +
      '  <span class="kpi-label">ألعاب باقية للتنصيب</span>' +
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
          const stats = getOrderStats(order);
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
            '    <span>تانستالات: <strong>' +
            stats.doneCount +
            ' / ' +
            stats.total +
            '</strong></span>' +
            (stats.remainingCount > 0
              ? '<span class="badge badge-ps4">باقي ' +
                stats.remainingCount +
                ' (' +
                stats.remainingGb +
                ' GB)</span>'
              : '<span class="badge badge-success">كلشي تانستالا ✓</span>') +
            '  </div>' +
            '</div>'
          );
        })
        .join('');
    }

    renderOrderDetail();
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
        '  <p>اختار شي طلب من القائمة باش تبدا تعلم على الألعاب لي تانستالات وتشوف شحال باقي.</p>' +
        '</div>';
      return;
    }

    const model = getConsoleModel(order.consoleModelId);
    const stats = getOrderStats(order);
    const pendingGames = (order.games || []).filter(function (g) {
      return !g.installed;
    });
    const doneGames = (order.games || []).filter(function (g) {
      return g.installed;
    });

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

    let pendingSectionHtml = '';
    if (pendingGames.length === 0) {
      const canMarkReady = order.status === 'in_progress';
      pendingSectionHtml =
        '<div class="all-installed-banner">' +
        '  <h4>🎉 تبارك الله! جميع الألعاب تانستالات (0 باقي)</h4>' +
        '  <p class="card-sub">تحيدو كاملين من لائحة الانتظار وتقدر تسلم البلا للكليان.</p>' +
        (canMarkReady
          ? '<button type="button" class="btn btn-success" style="margin-top:10px" data-detail-action="mark-ready">تحديد الطلب كـ (واجد للتسليم) ✓</button>'
          : '') +
        '</div>';
    } else {
      pendingSectionHtml =
        '<div class="checklist-items">' +
        pendingGames
          .map(function (g) {
            const catItem = state.catalog.find(function (c) {
              return c.id === g.gameId;
            });
            const driveTag = g.driveTag || (catItem && catItem.driveTag) || '';
            return (
              '<div class="install-item pending-item" data-toggle-game="' +
              escapeHtml(g.gameId) +
              '">' +
              '  <div class="install-item-main">' +
              '    <button type="button" class="install-check-btn" title="اضغط باش تسجل أنها تانستالات">✓</button>' +
              renderGameCover(g, 'small') +
              '    <div class="install-game-info">' +
              '      <div class="install-game-title" dir="ltr">' +
              escapeHtml(g.title) +
              '</div>' +
              '      <div class="install-game-meta">' +
              '        <span dir="ltr">' +
              formatSize(g.sizeGb) +
              '</span>' +
              (driveTag ? '<span class="badge badge-muted">📁 ' + escapeHtml(driveTag) + '</span>' : '') +
              '      </div>' +
              '    </div>' +
              '  </div>' +
              '  <button type="button" class="btn btn-sm btn-primary">تانستالات ✓</button>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    }

    let doneSectionHtml = '';
    if (doneGames.length > 0) {
      doneSectionHtml =
        '<div class="install-section">' +
        '  <div class="install-section-header">' +
        '    <h4>✅ تانستالات وتحيدات من الحساب (' +
        doneGames.length +
        ')</h4>' +
        '  </div>' +
        '  <div class="checklist-items">' +
        doneGames
          .map(function (g) {
            return (
              '<div class="install-item done-item" data-toggle-game="' +
              escapeHtml(g.gameId) +
              '">' +
              '  <div class="install-item-main">' +
              '    <button type="button" class="install-check-btn checked" title="إرجاع للباقي">✓</button>' +
              renderGameCover(g, 'small') +
              '    <div class="install-game-info">' +
              '      <div class="install-game-title" dir="ltr">' +
              escapeHtml(g.title) +
              '</div>' +
              '      <div class="install-game-meta"><span dir="ltr">' +
              formatSize(g.sizeGb) +
              '</span></div>' +
              '    </div>' +
              '  </div>' +
              '  <button type="button" class="btn btn-sm btn-ghost">إرجاع ↩</button>' +
              '</div>'
            );
          })
          .join('') +
        '  </div>' +
        '</div>';
    }

    let statusActionsHtml = '';
    if (order.status === 'in_progress') {
      statusActionsHtml =
        '<button type="button" class="btn btn-success" data-detail-action="mark-ready">واجدة للتسليم ✓</button>';
    } else if (order.status === 'ready') {
      statusActionsHtml =
        '<button type="button" class="btn btn-success" data-detail-action="mark-delivered">تسليم للكليان (أرشفة) 📦</button>' +
        '<button type="button" class="btn btn-ghost" data-detail-action="reopen">إرجاع لقيد التنصيب</button>';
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
      ' GB</strong> (متاح <span dir="ltr">' +
      order.usableSpaceGb +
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
      stats.remainingCount +
      '</div>' +
      '    <div class="counter-label">باقي للتنصيب</div>' +
      '  </div>' +
      '  <div class="counter-tile">' +
      '    <div class="counter-num" dir="ltr">' +
      stats.remainingGb +
      ' GB</div>' +
      '    <div class="counter-label">الحجم لي باقي</div>' +
      '  </div>' +
      '  <div class="counter-tile highlight-done">' +
      '    <div class="counter-num">' +
      stats.doneCount +
      ' / ' +
      stats.total +
      '</div>' +
      '    <div class="counter-label">تانستالات (' +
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
      '<div class="install-section">' +
      '  <div class="install-section-header">' +
      '    <h4>⏳ مازال ما تانستالاتش (' +
      pendingGames.length +
      ')</h4>' +
      (pendingGames.length > 1
        ? '<button type="button" class="btn btn-sm btn-ghost" data-detail-action="install-all">علّم الكل تانستالا ✓</button>'
        : '') +
      '  </div>' +
      pendingSectionHtml +
      '</div>' +
      doneSectionHtml +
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
      showToast('تم إرجاع الطلب لقائمة قيد التنصيب');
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

  function toggleOrderGameInstalled(gameId) {
    const order = state.orders.find(function (o) {
      return o.id === ui.selectedOrderId;
    });
    if (!order) return;

    const target = (order.games || []).find(function (g) {
      return g.gameId === gameId;
    });
    if (!target) return;

    target.installed = !target.installed;
    order.updatedAt = new Date().toISOString();
    persistAndRender();

    const stats = getOrderStats(order);
    if (target.installed) {
      if (stats.remainingCount === 0) {
        showToast('🎉 تبارك الله! كملتي آخر لعبة — ما بقى والو فالحساب', 'success');
      } else {
        showToast('✓ تحيدات من الحساب (باقي ' + stats.remainingCount + ' ألعاب)', 'success');
      }
    } else {
      showToast('↩ رجعات لقائمة الألعاب لي باقية');
    }
  }

  function sendWhatsAppMessage(order) {
    const model = getConsoleModel(order.consoleModelId);
    const tpl = state.settings.whatsappTemplate || STORAGE.DEFAULT_SETTINGS.whatsappTemplate;
    const msg = tpl
      .replace(/\{name\}/g, order.customerName)
      .replace(/\{console\}/g, model.name + ' ' + order.diskNominalGb + 'GB')
      .replace(/\{totalGames\}/g, String((order.games || []).length));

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

  function openPrintTicket(order) {
    const model = getConsoleModel(order.consoleModelId);
    const stats = getOrderStats(order);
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
      '  <strong>الألعاب المختارة (' +
      stats.total +
      ' — ' +
      stats.totalGb +
      ' GB):</strong>' +
      '  <ol class="ticket-games-ol">' +
      (order.games || [])
        .map(function (g) {
          return (
            '<li>' +
            (g.installed ? '☑ ' : '☐ ') +
            renderGameCover(g, 'chip') +
            '<span dir="ltr">' +
            escapeHtml(g.title) +
            ' (' +
            g.sizeGb +
            ' GB)</span></li>'
          );
        })
        .join('') +
      '  </ol>' +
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
      selectedGameIds: []
    };
  }

  function startEditOrder(order) {
    ui.builder = {
      editingOrderId: order.id,
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      consoleModelId: order.consoleModelId || 'ps4-slim',
      diskNominalGb: order.diskNominalGb || 500,
      usableSpaceGb: order.usableSpaceGb || 408,
      serviceType: order.serviceType || 'flash_games',
      consoleNote: order.consoleNote || '',
      priceMad: order.priceMad ? String(order.priceMad) : '',
      paidMad: order.paidMad ? String(order.paidMad) : '',
      availableOnly: true,
      search: '',
      genreFilter: 'ALL',
      selectedGameIds: (order.games || []).map(function (g) {
        return g.gameId;
      })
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
      : 'حفظ الطلب وبدء التنصيب ✓';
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

  function renderBuilderGamesList() {
    const b = ui.builder;
    const model = getConsoleModel(b.consoleModelId);
    const q = b.search.trim().toLowerCase();

    // Selected chips bar
    const chipsBar = document.getElementById('builder-selected-chips');
    if (b.selectedGameIds.length === 0) {
      chipsBar.classList.add('hidden');
      chipsBar.innerHTML = '';
    } else {
      chipsBar.classList.remove('hidden');
      chipsBar.innerHTML = b.selectedGameIds
        .map(function (gid) {
          const g = state.catalog.find(function (item) {
            return item.id === gid;
          });
          if (!g) return '';
          return (
            '<span class="selected-chip">' +
            renderGameCover(g, 'chip') +
            '<span dir="ltr">' +
            escapeHtml(g.title) +
            ' (' +
            g.sizeGb +
            'G)</span>' +
            '<button type="button" data-remove-picked="' +
            escapeHtml(g.id) +
            '" aria-label="إزالة">✕</button>' +
            '</span>'
          );
        })
        .join('');
    }

    const games = state.catalog.filter(function (g) {
      if (g.platform !== model.platform) return false;
      const isPicked = b.selectedGameIds.indexOf(g.id) !== -1;
      if (b.availableOnly && !g.available && !isPicked) return false;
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
      if (b.availableOnly && totalAvailForPlat === 0) {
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
        const picked = b.selectedGameIds.indexOf(g.id) !== -1;
        return (
          '<div class="picker-game-row ' +
          (picked ? 'is-selected' : '') +
          '" data-pick-game="' +
          escapeHtml(g.id) +
          '">' +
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
          (g.driveTag ? '<span>📁 ' + escapeHtml(g.driveTag) + '</span>' : '') +
          (!g.available ? '<span class="badge badge-muted">غير مفعلة عندي</span>' : '') +
          '    </div>' +
          '  </div>' +
          '  <div class="picker-game-action">' +
          '    <button type="button" class="picker-toggle-btn">' +
          (picked ? 'مختارة ✓' : '+ زيد') +
          '</button>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderBuilderCapacity() {
    const b = ui.builder;
    let totalGb = 0;
    b.selectedGameIds.forEach(function (gid) {
      const g = state.catalog.find(function (item) {
        return item.id === gid;
      });
      if (g) totalGb += Number(g.sizeGb) || 0;
    });

    const usable = Math.max(1, Number(b.usableSpaceGb) || 1);
    const pct = Math.min(100, Math.round((totalGb / usable) * 100));

    document.getElementById('builder-count').textContent = b.selectedGameIds.length;
    document.getElementById('builder-total-gb').textContent = totalGb;
    document.getElementById('builder-usable-gb').textContent = usable;

    const bar = document.getElementById('builder-space-bar');
    bar.style.width = pct + '%';
    bar.classList.remove('done', 'warn', 'over');
    if (totalGb > usable) {
      bar.classList.add('over');
    } else if (totalGb / usable >= 0.88) {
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
    b.usableSpaceGb = Number(document.getElementById('input-usable-space').value) || 400;
    b.consoleNote = document.getElementById('input-console-note').value.trim();
    b.priceMad = document.getElementById('input-price-mad').value;
    b.paidMad = document.getElementById('input-paid-mad').value;

    if (!b.customerName) {
      showToast('عافاك اكتب اسم الكليان أولاً', 'warning');
      document.getElementById('input-customer-name').focus();
      return;
    }

    if (b.selectedGameIds.length === 0) {
      showToast('اختار لعبة واحدة على الأقل لي بغا الكليان', 'warning');
      return;
    }

    const model = getConsoleModel(b.consoleModelId);
    const nowIso = new Date().toISOString();

    if (b.editingOrderId) {
      const existing = state.orders.find(function (o) {
        return o.id === b.editingOrderId;
      });
      if (existing) {
        const installedByGameId = {};
        (existing.games || []).forEach(function (g) {
          installedByGameId[g.gameId] = Boolean(g.installed);
        });

        existing.customerName = b.customerName;
        existing.customerPhone = b.customerPhone;
        existing.consoleModelId = model.id;
        existing.platform = model.platform;
        existing.diskNominalGb = b.diskNominalGb;
        existing.usableSpaceGb = b.usableSpaceGb;
        existing.serviceType = b.serviceType;
        if (b.serviceType === 'games_only') existing.flashDone = true;
        existing.consoleNote = b.consoleNote;
        existing.priceMad = Number(b.priceMad) || 0;
        existing.paidMad = Number(b.paidMad) || 0;
        existing.games = b.selectedGameIds.map(function (gid) {
          const catGame = state.catalog.find(function (item) {
            return item.id === gid;
          });
          return {
            gameId: gid,
            title: catGame ? catGame.title : gid,
            sizeGb: catGame ? Number(catGame.sizeGb) || 0 : 0,
            driveTag: catGame ? catGame.driveTag || '' : '',
            installed: Boolean(installedByGameId[gid])
          };
        });
        existing.updatedAt = nowIso;

        ui.selectedOrderId = existing.id;
        ui.mobileDetailOpen = true;
        resetBuilder();
        persistAndRender();
        switchView('orders');
        showToast('✓ تم تعديل الطلب #' + existing.ticketNumber + ' بنجاح', 'success');
        return;
      }
    }

    const ticketNum = state.nextTicketNumber;
    state.nextTicketNumber += 1;

    const newOrder = {
      id: 'ord_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      ticketNumber: ticketNum,
      customerName: b.customerName,
      customerPhone: b.customerPhone,
      consoleModelId: model.id,
      platform: model.platform,
      diskNominalGb: b.diskNominalGb,
      usableSpaceGb: b.usableSpaceGb,
      serviceType: b.serviceType,
      flashDone: b.serviceType === 'games_only',
      consoleNote: b.consoleNote,
      priceMad: Number(b.priceMad) || 0,
      paidMad: Number(b.paidMad) || 0,
      games: b.selectedGameIds.map(function (gid) {
        const catGame = state.catalog.find(function (item) {
          return item.id === gid;
        });
        return {
          gameId: gid,
          title: catGame ? catGame.title : gid,
          sizeGb: catGame ? Number(catGame.sizeGb) || 0 : 0,
          driveTag: catGame ? catGame.driveTag || '' : '',
          installed: false
        };
      }),
      status: 'in_progress',
      isDemo: false,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    state.orders.unshift(newOrder);
    ui.ordersStatusFilter = 'active';
    ui.ordersPlatformFilter = 'ALL';
    ui.selectedOrderId = newOrder.id;
    ui.mobileDetailOpen = true;
    resetBuilder();
    persistAndRender();
    switchView('orders');
    showToast('✓ تسجّل طلب #' + ticketNum + ' — تقدر تبدا التنصيب دابا!', 'success');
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
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    bindGameCoverPreview();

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
        document.querySelectorAll('#orders-status-filters .pill').forEach(function (p) {
          p.classList.toggle('active', p === statusPill);
        });
        ui.mobileDetailOpen = false;
        renderOrdersView();
        return;
      }

      // Orders platform filters
      const platPill = e.target.closest('#orders-platform-filters [data-platform-filter]');
      if (platPill) {
        ui.ordersPlatformFilter = platPill.getAttribute('data-platform-filter');
        document.querySelectorAll('#orders-platform-filters .mini-pill').forEach(function (p) {
          p.classList.toggle('active', p === platPill);
        });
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

      // Toggle game installed inside order checklist
      const toggleGameRow = e.target.closest('[data-toggle-game]');
      if (toggleGameRow) {
        toggleOrderGameInstalled(toggleGameRow.getAttribute('data-toggle-game'));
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
          ui.builder.selectedGameIds = [];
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

      // Builder: pick/unpick game
      const pickRow = e.target.closest('[data-pick-game]');
      if (pickRow) {
        const gid = pickRow.getAttribute('data-pick-game');
        const idx = ui.builder.selectedGameIds.indexOf(gid);
        if (idx === -1) {
          ui.builder.selectedGameIds.push(gid);
        } else {
          ui.builder.selectedGameIds.splice(idx, 1);
        }
        renderBuilderGamesList();
        renderBuilderCapacity();
        return;
      }

      // Builder: remove picked chip
      const removeChip = e.target.closest('[data-remove-picked]');
      if (removeChip) {
        const gid = removeChip.getAttribute('data-remove-picked');
        ui.builder.selectedGameIds = ui.builder.selectedGameIds.filter(function (id) {
          return id !== gid;
        });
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

  // ==================== INIT ====================
  function init() {
    populateGenreSelects();
    resetBuilder();
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
