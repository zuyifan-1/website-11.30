// 版本时间轴: version / date / changes table.
// props: {id, heading: Text, intro?: Text,
//         versions: [{version: string, date: Text, summary: Text}]}
(function(){
  var BI = window.BI;
  BI.c.versionTimeline = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      BI.head(k, p) +
      BI.table(k + '-versions',
        [{en: 'Version', zh: '版本'}, {en: 'Date', zh: '时间'}, {en: 'Changes', zh: '变更'}],
        p.versions.map(function(v){ return [v.version, v.date, v.summary]; }))
    );
  };
})();
