// 脱敏声明: small centered note inside the existing .pd-cta strip (hairline top border).
// props: {id, text: Text}
(function(){
  var BI = window.BI;
  BI.c.disclaimer = function(p){
    var k = BI.key(p.id);
    return BI.section(p.id,
      '<div class="pd-cta">' + BI.t('p', k + '-text', p.text, 'pd-cta-note') + '</div>'
    );
  };
})();
