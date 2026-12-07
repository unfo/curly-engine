Chem.ui = Chem.ui || {};
// Colored, clickable name parts. parts: [{text, kind, group?}]. Returns a DOM element (no DOM at load).
Chem.ui.nameSegments = function (parts, opts) {
  var h = Chem.util.h, o = opts || {};
  var box = h('div', { class: 'name-segs', role: 'group' });
  parts.forEach(function (p, i) {
    if (p.kind === 'connector') { box.appendChild(h('span', { class: 'seg-connector' }, p.text)); return; }
    var cls = 'seg seg-' + p.kind + (i === o.activeIndex ? ' active' : '');
    var attrs = { type: 'button', class: cls, dataset: { kind: p.kind, index: String(i) }, 'aria-pressed': i === o.activeIndex ? 'true' : 'false' };
    if (p.group) { attrs.dataset.group = p.group; attrs.style = 'color:var(--g-' + p.group + ')'; }
    var b = h('button', attrs, p.text);
    if (o.onActive) {
      var fire = function () { o.onActive(i, p); };
      b.addEventListener('click', fire);
      b.addEventListener('mouseenter', fire);
      b.addEventListener('focus', fire);
    }
    box.appendChild(b);
  });
  return box;
};
