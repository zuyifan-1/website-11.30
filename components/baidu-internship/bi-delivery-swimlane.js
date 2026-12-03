// 交付泳道: role x phase table (rows = lanes) + swimlane diagram placeholder.
// props: {id, heading: Text, intro?: Text, phases: [Text],
//         lanes: [{role: Text, cells: [Text]}], diagram: {height, caption?, wide?}}
(function(){
  var BI = window.BI;
  BI.c.deliverySwimlane = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.placeholder(k + '-diagram', p.diagram) +
      BI.table(k + '-lanes',
        [{en: 'Role', zh: '角色'}].concat(p.phases),
        p.lanes.map(function(l){ return [l.role].concat(l.cells); }))
    );
  };
})();
