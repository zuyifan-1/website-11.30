// 成果总结: metric/result table + highlight list.
// props: {id, heading: Text, metrics: [{label: Text, value: Text}], highlights: [Text]}
(function(){
  var BI = window.BI;
  BI.c.outcomes = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.table(k + '-metrics',
        [{en: 'Metric', zh: '指标'}, {en: 'Result', zh: '结果'}],
        p.metrics.map(function(m){ return [m.label, m.value]; })) +
      '<ul>' + p.highlights.map(function(h, i){ return BI.t('li', k + '-highlight-' + i, h); }).join('') + '</ul>'
    );
  };
})();
