// 工作闭环: loop diagram placeholder + step list.
// props: {id, heading: Text, intro?: Text, diagram: {height, caption?, wide?},
//         steps: [{label: Text, desc: Text}]}
(function(){
  var BI = window.BI;
  BI.c.workflowLoop = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.placeholder(k + '-diagram', p.diagram) +
      BI.labelList(k + '-step', p.steps)
    );
  };
})();
