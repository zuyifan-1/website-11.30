// Hero: eyebrow / title / subtitle / byline, meta table, cover placeholder.
// props: {id, eyebrow: Text, title: string, subtitle: Text, byline: Text,
//         meta: [{label: Text, value: Text|string}], cover: {height, caption?}}
(function(){
  var BI = window.BI;
  BI.c.hero = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.t('div', k + '-eyebrow', p.eyebrow, 'pd-eyebrow') +
      BI.t('h1', k + '-title', p.title, 'pd-title') +
      BI.t('p', k + '-subtitle', p.subtitle, 'pd-subtitle') +
      BI.t('div', k + '-byline', p.byline, 'pd-byline') +
      BI.placeholder(k + '-cover', p.cover) +
      BI.table(k + '-meta',
        [{en: 'Item', zh: '项目'}, {en: 'Detail', zh: '内容'}],
        p.meta.map(function(m){ return [m.label, m.value]; }))
    );
  };
})();
