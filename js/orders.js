/** Game selections belong to the order. Only installations use shop drive labels. */
(function (global) {
  'use strict';

  function sizeOf(games) {
    const total = games.reduce(function (sum, game) {
      return sum + (Number(game.sizeGb) || 0);
    }, 0);
    return Math.round(total * 100) / 100;
  }

  function stats(order) {
    const games = order.games || [];
    const removals = order.removals || [];
    const pendingGames = games.filter(function (game) { return !game.installed; });
    const pendingRemovals = removals.filter(function (game) { return !game.removed; });
    const total = games.length + removals.length;
    const remainingCount = pendingGames.length + pendingRemovals.length;
    const doneCount = total - remainingCount;

    return {
      total, remainingCount, doneCount, pendingGames, pendingRemovals,
      pct: total ? Math.round(doneCount / total * 100) : 0,
      remainingGb: sizeOf(pendingGames)
    };
  }

  // Free space is measured at intake, so even completed removals count exactly once.
  function capacity(order) {
    const free = Math.max(0, Number(order.usableSpaceGb) || 0);
    const reclaimed = sizeOf(order.removals || []);
    const limit = global.PSData.getUsableDiskGb(order.diskNominalGb, order.platform);
    // A free-space reading entered by the shop can exceed the model estimate.
    const available = Math.max(free, Math.min(limit, Math.round((free + reclaimed) * 100) / 100));
    return { required: sizeOf(order.games || []), reclaimed, available };
  }

  function hasGame(list, game) {
    return list.some(function (item) {
      return item.gameId === game.id ||
        (item.title || '').trim().toLowerCase() === game.title.trim().toLowerCase();
    });
  }

  function message(order, template, modelName) {
    const removals = (order.removals || []).length;
    const installs = (order.games || []).length;
    if (removals && template === global.PSStorage.DEFAULT_SETTINGS.whatsappTemplate) {
      template = 'السلام {name}، البلايستيشن ديالك ({console}) راها واجدة. ' +
        (installs ? 'تنصيب: {totalGames}، ' : '') +
        'حذف: {totalRemovals}. تقدر دوز تاخدها فالمحل، مرحبا!';
    } else if (removals && !template.includes('{totalRemovals}')) {
      template += '\nحذف: {totalRemovals}';
    }
    const values = {
      name: order.customerName,
      console: modelName + ' ' + order.diskNominalGb + 'GB',
      totalGames: installs,
      totalRemovals: removals
    };
    return template.replace(/\{(name|console|totalGames|totalRemovals)\}/g, function (_, key) {
      return values[key];
    });
  }

  global.PSOrders = { stats, sizeOf, capacity, hasGame, message };
})(window);
