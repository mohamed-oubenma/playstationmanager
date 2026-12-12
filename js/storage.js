/**
 * Offline-first persistence layer using localStorage with v1 -> v2 catalog sync
 * and JSON backup/restore.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ps_shop_manager_v2';
  const LEGACY_STORAGE_KEY = 'ps_shop_manager_v1';

  const DEFAULT_SETTINGS = {
    theme: 'dark',
    shopName: 'ورشة فلاش وتعمير البلايستيشن',
    whatsappTemplate:
      'السلام {name}، البلايستيشن ديالك ({console}) راها واجدة وتعمرات بالألعاب لي طلبتي ({totalGames} ألعاب). تقدر دوز تاخدها فالمحل، مرحبا!'
  };

  function createInitialCatalog() {
    return global.PSData.STARTER_GAMES.map(function (game) {
      return {
        id: game.id,
        title: game.title,
        aliases: game.aliases || '',
        platform: game.platform,
        genre: game.genre,
        sizeGb: Number(game.sizeGb) || 10,
        available: Boolean(game.defaultAvailable),
        driveTag: game.defaultDriveTag || '',
        recommended: Boolean(game.recommended),
        custom: false
      };
    });
  }

  function createDemoOrders() {
    const now = Date.now();
    return [
      {
        id: 'demo-order-1',
        ticketNumber: 1,
        customerName: 'سعد العلمي',
        customerPhone: '0661000000',
        consoleModelId: 'ps4-slim',
        platform: 'PS4',
        diskNominalGb: 500,
        usableSpaceGb: 408,
        serviceType: 'flash_games',
        flashDone: true,
        consoleNote: 'كحلة + ستيكر زرق (FW 9.00)',
        priceMad: 250,
        paidMad: 100,
        games: [
          {
            gameId: 'ps4-fc-26',
            title: 'EA Sports FC 26 (CUSA52342)',
            sizeGb: 44,
            driveTag: 'Disque F:',
            installed: true
          },
          {
            gameId: 'ps4-gta-v',
            title: 'Grand Theft Auto V (GTA V)',
            sizeGb: 44,
            driveTag: 'Disque F: / D:',
            installed: true
          },
          {
            gameId: 'ps4-gow-ragnarok',
            title: 'God of War Ragnarök',
            sizeGb: 108,
            driveTag: 'Disque 3',
            installed: false
          },
          {
            gameId: 'ps4-spiderman-miles',
            title: "Marvel's Spider-Man: Miles Morales",
            sizeGb: 50,
            driveTag: 'Disque E: / F:',
            installed: false
          },
          {
            gameId: 'ps4-re4-remake',
            title: 'Resident Evil 4 Remake',
            sizeGb: 31,
            driveTag: 'Disque F:',
            installed: false
          }
        ],
        status: 'in_progress',
        isDemo: true,
        createdAt: new Date(now - 3600 * 1000 * 2).toISOString(),
        updatedAt: new Date(now - 1800 * 1000).toISOString()
      },
      {
        id: 'demo-order-2',
        ticketNumber: 2,
        customerName: 'ياسين المنصوري',
        customerPhone: '',
        consoleModelId: 'ps3-super-slim',
        platform: 'PS3',
        diskNominalGb: 500,
        usableSpaceGb: 413,
        serviceType: 'games_only',
        flashDone: true,
        consoleNote: 'HEN واجد - بغا غير الألعاب',
        priceMad: 100,
        paidMad: 0,
        games: [
          {
            gameId: 'ps3-efootball-2027',
            title: 'eFootball PES 2027 (VR Patch)',
            sizeGb: 14,
            driveTag: 'Disque D:',
            installed: false
          },
          {
            gameId: 'ps3-gta-v',
            title: 'Grand Theft Auto V (GTA V)',
            sizeGb: 19,
            driveTag: 'Disque D:',
            installed: false
          },
          {
            gameId: 'ps3-blur',
            title: 'Blur (4 Players Split Screen)',
            sizeGb: 6,
            driveTag: 'Disque D:',
            installed: false
          },
          {
            gameId: 'ps3-cod-bo2',
            title: 'Call of Duty: Black Ops II',
            sizeGb: 27,
            driveTag: 'Disque D:',
            installed: false
          }
        ],
        status: 'in_progress',
        isDemo: true,
        createdAt: new Date(now - 3600 * 1000).toISOString(),
        updatedAt: new Date(now - 3600 * 1000).toISOString()
      }
    ];
  }

  function createDefaultState() {
    return {
      version: 2,
      recommendationsRevision: global.PSData.RECOMMENDATIONS.revision,
      nextTicketNumber: 3,
      catalog: createInitialCatalog(),
      orders: createDemoOrders(),
      settings: Object.assign({}, DEFAULT_SETTINGS)
    };
  }

  function mergeStarterCatalog(existingCatalog) {
    const byId = {};
    existingCatalog.forEach(function (item) {
      byId[item.id] = item;
    });
    global.PSData.STARTER_GAMES.forEach(function (starter) {
      if (!byId[starter.id]) {
        existingCatalog.push({
          id: starter.id,
          title: starter.title,
          aliases: starter.aliases || '',
          platform: starter.platform,
          genre: starter.genre,
          sizeGb: Number(starter.sizeGb) || 10,
          available: Boolean(starter.defaultAvailable),
          driveTag: starter.defaultDriveTag || '',
          recommended: Boolean(starter.recommended),
          custom: false
        });
      } else {
        if (byId[starter.id].recommended === undefined) {
          byId[starter.id].recommended = Boolean(starter.recommended);
        }
        if (!byId[starter.id].driveTag && starter.defaultDriveTag) {
          byId[starter.id].driveTag = starter.defaultDriveTag;
        }
      }
    });
    return existingCatalog;
  }

  function refreshRecommendations(state) {
    const research = global.PSData.RECOMMENDATIONS;
    if (state.recommendationsRevision === research.revision) return false;
    const starterIds = new Set(global.PSData.STARTER_GAMES.map(function (game) {
      return game.id;
    }));
    state.catalog.forEach(function (game) {
      if (!game.custom && starterIds.has(game.id)) {
        game.recommended = Boolean(research.games[game.id]);
      }
    });
    state.recommendationsRevision = research.revision;
    return true;
  }

  function migrateFromLegacyV1() {
    try {
      const legacyRaw = global.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!legacyRaw) return null;
      const legacy = JSON.parse(legacyRaw);
      const fresh = createDefaultState();

      if (legacy && legacy.settings) {
        fresh.settings = Object.assign({}, DEFAULT_SETTINGS, legacy.settings);
      }

      if (legacy && Array.isArray(legacy.orders)) {
        const realOrders = legacy.orders.filter(function (o) {
          return !o.isDemo;
        });
        if (realOrders.length > 0) {
          fresh.orders = realOrders.concat(fresh.orders);
          const maxNum = fresh.orders.reduce(function (m, o) {
            return Math.max(m, Number(o.ticketNumber) || 0);
          }, 0);
          fresh.nextTicketNumber = maxNum + 1;
        }
      }

      if (legacy && Array.isArray(legacy.catalog)) {
        const customGames = legacy.catalog.filter(function (g) {
          return g.custom;
        });
        if (customGames.length > 0) {
          fresh.catalog = customGames.concat(fresh.catalog);
        }
      }

      return fresh;
    } catch (err) {
      return null;
    }
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const migrated = migrateFromLegacyV1();
        const fresh = migrated || createDefaultState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.catalog) || !Array.isArray(parsed.orders)) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }
      parsed.catalog = mergeStarterCatalog(parsed.catalog);
      const recommendationsChanged = refreshRecommendations(parsed);
      parsed.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {});
      if (typeof parsed.nextTicketNumber !== 'number' || parsed.nextTicketNumber < 1) {
        const maxNum = parsed.orders.reduce(function (max, o) {
          return Math.max(max, Number(o.ticketNumber) || 0);
        }, 0);
        parsed.nextTicketNumber = maxNum + 1;
      }
      if (recommendationsChanged) saveState(parsed);
      return parsed;
    } catch (err) {
      console.error('Failed to load state:', err);
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('Failed to save state:', err);
      return false;
    }
  }

  function exportStateJson(state) {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'ps-shop-manager',
        version: 2,
        data: state
      },
      null,
      2
    );
  }

  function parseImportedJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const candidate = parsed && parsed.data ? parsed.data : parsed;
    if (
      !candidate ||
      !Array.isArray(candidate.catalog) ||
      !Array.isArray(candidate.orders)
    ) {
      throw new Error('ملف النسخة الاحتياطية ماشي صحيح.');
    }
    const imported = {
      version: 2,
      recommendationsRevision: candidate.recommendationsRevision,
      nextTicketNumber: Number(candidate.nextTicketNumber) || candidate.orders.length + 1,
      catalog: mergeStarterCatalog(candidate.catalog),
      orders: candidate.orders,
      settings: Object.assign({}, DEFAULT_SETTINGS, candidate.settings || {})
    };
    refreshRecommendations(imported);
    return imported;
  }

  global.PSStorage = {
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    loadState: loadState,
    saveState: saveState,
    createInitialCatalog: createInitialCatalog,
    createDemoOrders: createDemoOrders,
    exportStateJson: exportStateJson,
    parseImportedJson: parseImportedJson
  };
})(window);
