const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = resolve(__dirname, '..');
const storageKey = 'ps_shop_manager_v2';
const clone = value => JSON.parse(JSON.stringify(value));

function environment(saved, legacy) {
  const values = new Map();
  if (saved) values.set(storageKey, JSON.stringify(saved));
  if (legacy) values.set('ps_shop_manager_v1', JSON.stringify(legacy));
  const window = {
    localStorage: {
      getItem: key => values.get(key) || null,
      setItem: (key, value) => values.set(key, value)
    }
  };
  const context = vm.createContext({ window, console });
  for (const file of ['data/games.js', 'data/recommendations.js', 'js/storage.js']) {
    vm.runInContext(readFileSync(resolve(root, file), 'utf8'), context, { filename: file });
  }
  return { data: window.PSData, storage: window.PSStorage, values };
}

function previousState() {
  const context = vm.createContext({ window: {} });
  vm.runInContext(readFileSync(resolve(root, 'data/games.js'), 'utf8'), context);
  return {
    version: 2,
    nextTicketNumber: 12,
    catalog: clone(context.window.PSData.STARTER_GAMES).map(game => ({
      id: game.id, title: game.title, aliases: game.aliases, platform: game.platform,
      genre: game.genre, sizeGb: game.sizeGb, available: game.defaultAvailable,
      driveTag: game.defaultDriveTag || '', recommended: game.recommended, custom: false
    })),
    orders: [{ id: 'real-order', ticketNumber: 11, games: [{ gameId: 'ps4-fc-25', installed: true }] }],
    settings: { theme: 'light', shopName: 'My shop', whatsappTemplate: 'Custom message' }
  };
}

test('researched selections have valid catalog entries, sources and priorities without a count quota', () => {
  const { data, storage } = environment();
  const state = storage.loadState();
  assert.equal(state.recommendationsRevision, data.RECOMMENDATIONS.revision);
  assert.equal(new Set(state.catalog.map(game => game.id)).size, state.catalog.length);
  for (const [platform, owned] of [['PS4', 38], ['PS3', 51]]) {
    assert.equal(state.catalog.filter(game => game.platform === platform && game.available).length, owned);
    const picks = state.catalog.filter(game => game.platform === platform && game.recommended);
    assert.ok(picks.length > 0);
    assert.ok(picks.every(game => !game.available));
    const priorities = picks.map(game => data.RECOMMENDATIONS.games[game.id].priority).sort((a, b) => a - b);
    assert.deepEqual(clone(priorities), Array.from({ length: picks.length }, (_, i) => i + 1));
  }
  for (const [id, recommendation] of Object.entries(data.RECOMMENDATIONS.games)) {
    const game = state.catalog.find(item => item.id === id);
    assert.ok(game, id);
    assert.equal(game.platform, recommendation.platform);
    assert.ok(data.GENRES.includes(game.genre));
    assert.ok(game.sizeGb > 0);
    assert.match(data.RECOMMENDATIONS.sources[recommendation.sourceId].url, /^https:\/\//);
  }
});

test('refreshes the first researched edition with newly supported picks and preserves possession', () => {
  const { storage: originalStorage } = environment();
  const firstEdition = originalStorage.loadState();
  firstEdition.recommendationsRevision = '2026-12-12';
  firstEdition.catalog.find(game => game.id === 'ps4-ufc-4').recommended = true;
  firstEdition.catalog.find(game => game.id === 'ps4-sf6').recommended = false;
  const acquired = firstEdition.catalog.find(game => game.id === 'ps4-re-village');
  acquired.available = true;
  acquired.driveTag = 'Owner drive';
  const { storage } = environment(firstEdition);
  const refreshed = storage.loadState();
  for (const id of ['ps4-sf6', 'ps4-db-fighterz', 'ps4-hollow-knight', 'ps3-tekken-tag2', 'ps3-heavy-rain']) {
    assert.equal(refreshed.catalog.find(game => game.id === id).recommended, true, id);
  }
  assert.equal(refreshed.catalog.find(game => game.id === 'ps4-ufc-4').recommended, false);
  assert.equal(refreshed.catalog.find(game => game.id === acquired.id).available, true);
  assert.equal(refreshed.catalog.find(game => game.id === acquired.id).driveTag, 'Owner drive');
  assert.notEqual(refreshed.recommendationsRevision, firstEdition.recommendationsRevision);
  assert.deepEqual(clone(storage.loadState()), clone(refreshed));
});

test('old saved catalog refresh preserves inventory, edits, custom games, and orders', () => {
  const old = previousState();
  const acquired = old.catalog.find(game => game.id === 'ps4-gow-2018');
  Object.assign(acquired, { available: true, driveTag: 'Owner drive', sizeGb: 51, title: 'Owner edition' });
  old.catalog.push({ id: 'custom-game', title: 'Custom', platform: 'PS3', available: false, recommended: true, custom: true });
  const before = clone(old);
  const { storage, values } = environment(old);
  const updated = storage.loadState();
  for (const original of before.catalog) {
    const actual = clone(updated.catalog.find(game => game.id === original.id));
    const expected = clone(original);
    delete actual.recommended;
    delete expected.recommended;
    assert.deepEqual(actual, expected, original.id);
  }
  assert.equal(updated.catalog.find(game => game.id === 'ps4-fc-25').recommended, false);
  assert.equal(updated.catalog.find(game => game.id === 'ps4-bloodborne').recommended, true);
  assert.equal(updated.catalog.find(game => game.id === 'custom-game').recommended, true);
  assert.equal(updated.catalog.find(game => game.id === 'ps3-portal-2').available, false);
  assert.deepEqual(clone(updated.orders), before.orders);
  assert.deepEqual(clone(updated.settings), before.settings);
  assert.equal(updated.nextTicketNumber, 12);
  assert.equal(JSON.parse(values.get(storageKey)).recommendationsRevision, updated.recommendationsRevision);
});

test('recommendation edits survive later loads and current-edition backup round trips', () => {
  const { storage } = environment(previousState());
  const state = storage.loadState();
  state.catalog.find(game => game.id === 'ps4-bloodborne').recommended = false;
  state.catalog.find(game => game.id === 'ps4-fc-25').recommended = true;
  const portal = state.catalog.find(game => game.id === 'ps3-portal-2');
  portal.available = true;
  portal.driveTag = 'New drive';
  storage.saveState(state);
  const reloaded = storage.loadState();
  assert.equal(reloaded.catalog.find(game => game.id === 'ps4-bloodborne').recommended, false);
  assert.equal(reloaded.catalog.find(game => game.id === 'ps4-fc-25').recommended, true);
  assert.deepEqual(clone(storage.parseImportedJson(storage.exportStateJson(reloaded))), clone(reloaded));
});

test('older backup imports and v1 migration get the researched edition safely', () => {
  const old = previousState();
  const { storage } = environment();
  const imported = storage.parseImportedJson(JSON.stringify({ data: old }));
  assert.equal(imported.recommendationsRevision, '2026-12-12.2');
  assert.equal(imported.catalog.find(game => game.id === 'ps4-fc-25').recommended, false);
  assert.equal(imported.catalog.find(game => game.id === 'ps3-portal-2').recommended, true);
  assert.deepEqual(clone(imported.orders), old.orders);
  const custom = { id: 'custom-legacy', custom: true, recommended: true };
  const legacy = environment(null, { ...old, catalog: [custom] }).storage.loadState();
  assert.equal(legacy.catalog.find(game => game.id === custom.id).recommended, true);
  assert.equal(legacy.recommendationsRevision, '2026-12-12.2');
  assert.ok(legacy.orders.some(order => order.id === 'real-order'));
});
