// 算子效果矩阵: operator x dimension table, optional row of thumbnail placeholders.
// props: {id, heading: Text, intro?: Text, columns: [Text],
//         rows: [{operator: string, cells: [Text]}], thumbs?: {count, height}}
(function(){
  var BI = window.BI;
  BI.c.operatorMatrix = function(p){
    var k = BI.key(p.id);
    var thumbs = '';
    if(p.thumbs){
      var items = [];
      for(var i = 0; i < p.thumbs.count; i++) items.push({height: p.thumbs.height});
      thumbs = BI.gallery(k + '-thumb', items, false);
    }
    return BI.section(p.id,
      BI.head(k, p) +
      BI.table(k + '-matrix',
        [{en: 'Operator', zh: '算子'}].concat(p.columns),
        p.rows.map(function(r){ return [r.operator].concat(r.cells); })) +
      thumbs
    );
  };
})();
