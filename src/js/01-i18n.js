(function (I18N) {
  var current = null;
  var listeners = [];
  var warned = {};

  function detect() {
    var stored = null;
    try { stored = Chem.storage.get().lang; } catch (e) { stored = null; }
    if (stored === 'en' || stored === 'fi') return stored;
    var nav = (typeof navigator !== 'undefined' && navigator && navigator.language) || '';
    return String(nav).toLowerCase().indexOf('fi') === 0 ? 'fi' : 'en';
  }

  I18N.lang = function () {
    if (!current) current = detect();
    return current;
  };

  I18N.setLang = function (l) {
    if (l !== 'en' && l !== 'fi') return;
    current = l;
    try { Chem.storage.patch({ lang: l }); } catch (e) { /* ignore */ }
    if (typeof document !== 'undefined' && document && document.documentElement) {
      document.documentElement.lang = l;
    }
    listeners.slice().forEach(function (fn) { fn(l); });
  };

  I18N.onChange = function (fn) { listeners.push(fn); };

  Chem.t = function (key, vars) {
    var e = Chem.data.ui[key];
    var lang = I18N.lang();
    var s = e && (e[lang] != null ? e[lang] : e.en);
    if (s == null) {
      if (!warned[key]) { warned[key] = true; console.warn('i18n: missing key ' + key); }
      return '⟦' + key + '⟧';
    }
    if (vars) {
      s = String(s).replace(/\{(\w+)\}/g, function (m, k) {
        return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m;
      });
    }
    return s;
  };

  Chem.pick = function (obj) {
    if (!obj) return '';
    var v = obj[I18N.lang()];
    return v != null ? v : obj.en;
  };
})(Chem.i18n);
