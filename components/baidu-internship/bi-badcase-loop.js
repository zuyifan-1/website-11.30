// Badcase 闭环: stage list + example placeholders (duo gallery).
// props: {id, heading: Text, intro?: Text, stages: [{label: Text, desc: Text}],
//         examples: [{height, caption?}]}
(function(){
  var BI = window.BI;
  BI.c.badcaseLoop = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.labelList(k + '-stage', p.stages) +
      BI.gallery(k + '-example', p.examples, true)
    );
  };
})();
