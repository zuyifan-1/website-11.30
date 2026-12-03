// Shared helpers for the Baidu internship detail page (components/baidu-internship/*).
// Plain <script> files hanging off window.BI instead of ES modules, so index.html keeps
// working when opened directly over file:// (browsers block module scripts there).
(function(){
  var BI = window.BI = window.BI || {};
  BI.i18n = BI.i18n || {}; // merged into the site's I18N dictionary before applyLang() runs
  BI.c = BI.c || {};       // section components, each (props) -> HTML string

  BI.esc = function(str){
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  // html: {en, zh} already-escaped markup. Registers both languages under key and returns
  // the English element carrying data-i18n, same contract as every other translated node.
  BI.tHtml = function(tag, key, html, cls){
    BI.i18n[key] = {en: html.en, zh: html.zh};
    return '<' + tag + (cls ? ' class="' + cls + '"' : '') + ' data-i18n="' + key + '">' + html.en + '</' + tag + '>';
  };

  // text: {en, zh} for translated copy, or a plain string for untranslated proper nouns
  // (project titles stay English site-wide, see CLAUDE.md "不翻译的部分").
  BI.t = function(tag, key, text, cls){
    if(typeof text === 'string'){
      return '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + BI.esc(text) + '</' + tag + '>';
    }
    return BI.tHtml(tag, key, {en: BI.esc(text.en), zh: BI.esc(text.zh)}, cls);
  };

  // Grey placeholder block: reuses the empty .wg-image swatch (#dbdbd6), only the height is inline.
  // ph: {height, caption?: Text, wide?: bool}
  BI.placeholder = function(key, ph, inGrid){
    var cls = ph.wide ? ' class="pd-figure-wide"' : '';
    var style = inGrid ? ' style="margin:0"' : '';
    return '<figure' + cls + style + '><div class="wg-image" style="height:' + (ph.height || 360) + 'px"></div>' +
      (ph.caption ? BI.t('figcaption', key + '-caption', ph.caption) : '') + '</figure>';
  };

  // Row of placeholders in the existing .pd-gallery grid (3 columns, or 2 with duo).
  BI.gallery = function(key, items, duo){
    return '<div class="pd-gallery' + (duo ? ' pd-gallery--duo' : '') + '">' +
      items.map(function(ph, i){ return BI.placeholder(key + '-' + i, ph, true); }).join('') +
      '</div>';
  };

  // .pd-stack table. headers: [Text], rows: [[Text|string]]
  BI.table = function(key, headers, rows){
    var head = '<tr>' + headers.map(function(h, i){ return BI.t('th', key + '-th-' + i, h); }).join('') + '</tr>';
    var body = rows.map(function(row, r){
      return '<tr>' + row.map(function(cell, c){ return BI.t('td', key + '-' + r + '-' + c, cell); }).join('') + '</tr>';
    }).join('');
    return '<table class="pd-stack">' + head + body + '</table>';
  };

  // <ul> of "<b>label</b> — desc" items. items: [{label: Text, desc: Text}]
  BI.labelList = function(key, items){
    return '<ul>' + items.map(function(it, i){
      var html = {
        en: '<b>' + BI.esc(it.label.en) + '</b> — ' + BI.esc(it.desc.en),
        zh: '<b>' + BI.esc(it.label.zh) + '</b> —— ' + BI.esc(it.desc.zh)
      };
      return BI.tHtml('li', key + '-' + i, html);
    }).join('') + '</ul>';
  };

  // Shared section opening: h2 heading + optional intro paragraph.
  BI.head = function(key, p){
    return BI.t('h2', key + '-heading', p.heading) + (p.intro ? BI.t('p', key + '-intro', p.intro) : '');
  };

  BI.section = function(id, inner){
    return '<section id="bi-' + id + '">' + inner + '</section>';
  };

  BI.key = function(id){ return 'pd-bi-' + id; };
})();
