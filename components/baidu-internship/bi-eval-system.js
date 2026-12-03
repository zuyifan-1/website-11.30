// 数据与评测体系: datasets table + metrics table + system diagram placeholder.
// props: {id, heading: Text, intro?: Text,
//         datasets: [{name: Text, size: Text, source: Text}],
//         metrics: [{name: Text, definition: Text}], diagram: {height, caption?, wide?}}
(function(){
  var BI = window.BI;
  BI.c.evalSystem = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.placeholder(k + '-diagram', p.diagram) +
      BI.t('h3', k + '-h-datasets', {en: 'Datasets', zh: '数据集'}) +
      BI.table(k + '-datasets',
        [{en: 'Dataset', zh: '数据集'}, {en: 'Size', zh: '规模'}, {en: 'Source', zh: '来源'}],
        p.datasets.map(function(d){ return [d.name, d.size, d.source]; })) +
      BI.t('h3', k + '-h-metrics', {en: 'Metrics', zh: '评测指标'}) +
      BI.table(k + '-metrics',
        [{en: 'Metric', zh: '指标'}, {en: 'Definition', zh: '定义'}],
        p.metrics.map(function(m){ return [m.name, m.definition]; }))
    );
  };
})();
