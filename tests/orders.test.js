const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

function workshop() {
  const values = new Map();
  const window = {
    localStorage: {
      getItem: key => values.get(key) || null,
      setItem: (key, value) => values.set(key, value)
    }
  };
  const context = vm.createContext({ window, console });
  for (const file of ['data/games.js', 'data/recommendations.js', 'js/storage.js', 'js/orders.js']) {
    vm.runInContext(readFileSync(resolve(__dirname, '..', file), 'utf8'), context, { filename: file });
  }
  return { orders: window.PSOrders, storage: window.PSStorage };
}

function mixedOrder() {
  return {
    platform: 'PS4', diskNominalGb: 500, usableSpaceGb: 12, customerName: 'Sam',
    games: [
      { gameId: 'a', title: 'New', sizeGb: 30, installed: false },
      { gameId: 'b', title: 'Installed', sizeGb: 50, installed: true }
    ],
    removals: [
      { gameId: 'c', title: 'Old', sizeGb: 60, removed: false },
      { gameId: 'manual_1', title: 'Other', sizeGb: 9.5, removed: true }
    ]
  };
}

test('progress counts both checklists while install sizes exclude removals', () => {
  const { orders } = workshop();
  const order = mixedOrder();
  const stats = orders.stats(order);
  assert.equal(stats.total, 4);
  assert.equal(stats.doneCount, 2);
  assert.equal(stats.remainingCount, 2);
  assert.equal(stats.pct, 50);
  assert.equal(stats.remainingGb, 30);
  assert.equal(stats.pendingRemovals[0].gameId, 'c');
  order.games[0].installed = true;
  assert.equal(orders.stats(order).remainingCount, 1);
  assert.equal(orders.stats(order).remainingGb, 0);
  order.removals[0].removed = true;
  assert.equal(orders.stats(order).pct, 100);
  order.removals[0].removed = false;
  assert.equal(orders.stats(order).pct, 75);
});

test('capacity uses intake free space once, handles zero and excludes unknown sizes', () => {
  const { orders } = workshop();
  const order = mixedOrder();
  assert.deepEqual({ ...orders.capacity(order) }, { required: 80, reclaimed: 69.5, available: 81.5 });
  order.removals[0].removed = true;
  assert.equal(orders.capacity(order).available, 81.5);
  order.usableSpaceGb = 0;
  order.removals[0].sizeGb = 0;
  assert.equal(orders.capacity(order).available, 9.5);
  order.usableSpaceGb = 405;
  assert.equal(orders.capacity(order).available, 408);
  order.usableSpaceGb = 420;
  assert.equal(orders.capacity(order).available, 420);
});

test('legacy installs and removal-only requests remain independent', () => {
  const { orders, storage } = workshop();
  const legacy = storage.createDemoOrders()[0];
  assert.equal(orders.stats(legacy).pendingRemovals.length, 0);
  assert.equal(orders.stats(legacy).total, legacy.games.length);
  assert.equal(orders.capacity(legacy).available, legacy.usableSpaceGb);
  const only = { games: [], removals: [{ title: 'Old', removed: false }] };
  assert.equal(orders.stats(only).remainingCount, 1);
  assert.equal(orders.stats(only).pct, 0);
  only.removals[0].removed = true;
  assert.equal(orders.stats(only).pct, 100);
});

test('matches conflicting picks by catalog ID or manual title', () => {
  const { orders } = workshop();
  const { removals } = mixedOrder();
  assert.ok(orders.hasGame(removals, { id: 'c', title: 'Renamed' }));
  assert.ok(orders.hasGame(removals, { id: 'd', title: ' OTHER ' }));
  assert.ok(!orders.hasGame(removals, { id: 'd', title: 'Other 2' }));
});

test('saved and restored orders preserve removals without affecting shop inventory', () => {
  const { storage } = workshop();
  const state = storage.loadState();
  const catalog = JSON.stringify(state.catalog);
  const order = mixedOrder();
  state.orders.unshift(order);
  assert.ok(storage.saveState(state));
  const reloaded = storage.loadState();
  const restored = storage.parseImportedJson(storage.exportStateJson(reloaded));
  assert.deepEqual(JSON.parse(JSON.stringify(restored.orders[0])), order);
  assert.equal(JSON.stringify(restored.catalog), catalog);
});

test('customer messages distinguish installs, removals and custom templates', () => {
  const { orders, storage } = workshop();
  const order = mixedOrder();
  const template = storage.DEFAULT_SETTINGS.whatsappTemplate;
  assert.match(orders.message(order, template, 'PS4'), /تنصيب: 2، حذف: 2/);
  order.games = [];
  const removalOnly = orders.message(order, template, 'PS4');
  assert.match(removalOnly, /حذف: 2/);
  assert.doesNotMatch(removalOnly, /تنصيب|تعمرات/);
  assert.equal(orders.message(order, '{name} {totalGames} {totalRemovals}', 'PS4'), 'Sam 0 2');
  assert.equal(orders.message(order, 'Hi {name}', 'PS4'), 'Hi Sam\nحذف: 2');
  delete order.removals;
  assert.equal(orders.message(order, 'Hi {name}', 'PS4'), 'Hi Sam');
});
