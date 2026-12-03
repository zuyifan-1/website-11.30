// 交互优化: each item is h3 + description + before/after placeholder pair.
// props: {id, heading: Text, intro?: Text,
//         items: [{title: Text, desc: Text, before: {height, caption?}, after: {height, caption?}}]}
(function(){
  var BI = window.BI;
  BI.c.interaction = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      p.items.map(function(it, i){
        var ik = k + '-item-' + i;
        return BI.t('h3', ik + '-title', it.title) +
          BI.t('p', ik + '-desc', it.desc) +
          BI.gallery(ik + '-compare', [it.before, it.after], true);
      }).join('')
    );
  };
})();
