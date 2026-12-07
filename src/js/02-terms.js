(function (T) {
  var warned = {};

  function term(id) {
    var d = Chem.data.terms[id];
    if (!d) {
      if (!warned[id]) { warned[id] = true; console.warn('terms: unknown term ' + id); }
      return null;
    }
    return d;
  }

  function other(lang) { return lang === 'fi' ? 'en' : 'fi'; }

  T.label = function (id, opts) {
    var d = term(id);
    if (!d) return '⟦' + id + '⟧';
    var pair = !opts || opts.pair !== false;
    var lang = Chem.i18n.lang();
    var main = d[lang] != null ? d[lang] : d.en;
    return pair ? main + ' (' + d[other(lang)] + ')' : main;
  };

  T.url = function (id) {
    var d = term(id);
    if (!d) return '';
    var lang = Chem.i18n.lang();
    var title = lang === 'fi' ? d.wikiFi : d.wikiEn;
    var base = 'https://' + lang + '.wikipedia.org/wiki/';
    if (title) return base + encodeURIComponent(title.replace(/ /g, '_'));
    var name = d[lang] != null ? d[lang] : d.en;
    return base + 'Special:Search?search=' + encodeURIComponent(name) + '&go=Go';
  };

  T.html = function (id, opts) {
    var d = term(id);
    if (!d) return '⟦' + Chem.util.esc(id) + '⟧';
    var esc = Chem.util.esc;
    var lang = Chem.i18n.lang();
    var main = d[lang] != null ? d[lang] : d.en;
    var pair = !opts || opts.pair !== false;
    var out = '<span class="term" data-term="' + esc(id) + '"><span class="term-main">' + esc(main) + '</span>';
    if (pair) out += ' <span class="term-alt">(' + esc(d[other(lang)]) + ')</span>';
    out += ' <a class="wiki" href="' + esc(T.url(id)) + '" target="_blank" rel="noopener noreferrer" aria-label="Wikipedia: ' +
      esc(main) + '" title="Wikipedia">↗</a></span>';
    return out;
  };

  Chem.markup = function (str) {
    var out = '';
    var re = /\{\{t:([\w.-]+)(?:\|(nopair|plain))?\}\}|\*\*([^*]+)\*\*|`([^`]+)`/g;
    var last = 0, m;
    str = String(str);
    while ((m = re.exec(str))) {
      out += Chem.util.esc(str.slice(last, m.index));
      if (m[1]) {
        if (m[2] === 'plain') out += Chem.util.esc(T.label(m[1], { pair: false }));
        else out += T.html(m[1], { pair: m[2] !== 'nopair' });
      } else if (m[3] != null) out += '<strong>' + Chem.util.esc(m[3]) + '</strong>';
      else out += '<code>' + Chem.util.esc(m[4]) + '</code>';
      last = re.lastIndex;
    }
    return out + Chem.util.esc(str.slice(last));
  };
})(Chem.terms = Chem.terms || {});
