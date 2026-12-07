(function (S) {
  var KEY = 'chemtutor.v1';
  var memory = null;

  function defaults() { return { stats: {}, bestStreak: 0, rounds: 0 }; }

  function ls() {
    try { return (typeof localStorage !== 'undefined' && localStorage) || null; } catch (e) { return null; }
  }

  function read() {
    var store = ls();
    if (store) {
      try {
        var raw = store.getItem(KEY);
        if (raw != null) {
          var o = JSON.parse(raw);
          if (o && typeof o === 'object' && !Array.isArray(o)) {
            var d = defaults();
            Object.keys(o).forEach(function (k) { d[k] = o[k]; });
            if (!d.stats || typeof d.stats !== 'object') d.stats = {};
            return d;
          }
        } else if (!memory) return defaults();
      } catch (e) { /* fall through */ }
    }
    if (!memory) memory = defaults();
    return JSON.parse(JSON.stringify(memory));
  }

  function write(obj) {
    memory = JSON.parse(JSON.stringify(obj));
    var store = ls();
    if (!store) return;
    try { store.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* in-memory only */ }
  }

  S.get = function () { return read(); };

  S.patch = function (partial) {
    var cur = read();
    Object.keys(partial || {}).forEach(function (k) {
      if (k === 'stats' && partial.stats && typeof partial.stats === 'object') {
        Object.keys(partial.stats).forEach(function (t) { cur.stats[t] = partial.stats[t]; });
      } else cur[k] = partial[k];
    });
    write(cur);
    return cur;
  };

  S.reset = function () {
    memory = null;
    var store = ls();
    if (store) { try { store.removeItem(KEY); } catch (e) { /* ignore */ } }
    return defaults();
  };
})(Chem.storage);
