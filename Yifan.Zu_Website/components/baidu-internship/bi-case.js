// Case study block, shared by Case1 (人脸检测, layout 'single') and Case2 (质量对比, layout 'duo').
// props: {id, label: Text, heading: Text, problem: Text, approach: Text, result: Text,
//         layout: 'single'|'duo', figures: [{height, caption?}]}
(function(){
  var BI = window.BI;
  BI.c.caseStudy = function(p){
    var k = BI.key(p.id);
    var figures = p.layout === 'duo'
      ? BI.gallery(k + '-fig', p.figures, true)
      : p.figures.map(function(ph, i){ return BI.placeholder(k + '-fig-' + i, ph); }).join('');
    return BI.section(p.id,
      BI.t('div', k + '-label', p.label, 'pd-eyebrow') +
      BI.t('h2', k + '-heading', p.heading) +
      BI.t('h3', k + '-h-problem', {en: 'Problem', zh: '问题'}) +
      BI.t('p', k + '-problem', p.problem) +
      BI.t('h3', k + '-h-approach', {en: 'Approach', zh: '方案'}) +
      BI.t('p', k + '-approach', p.approach) +
      figures +
      BI.t('h3', k + '-h-result', {en: 'Result', zh: '结果'}) +
      BI.t('p', k + '-result', p.result)
    );
  };
})();
