// Baidu internship detail page: composition only. Each entry is [component, props]; rendered in
// order into #biMount inside #pd-baidu-internship. All copy is placeholder until real content lands.
(function(){
  var mount = document.getElementById('biMount');
  if(!mount) return;
  var c = window.BI.c;

  function tbd(en, zh){ return {en: '[TBD] ' + en, zh: '【待补充】' + zh}; }
  var TBD = {en: '[TBD]', zh: '【待补充】'};

  var sections = [
    [c.hero, {
      id: 'hero',
      eyebrow: {en: 'Experience · Internship', zh: '经历 · 实习'},
      title: 'Baidu',
      subtitle: tbd('One-sentence summary of the internship.', '一句话概括这段实习。'),
      byline: {en: 'AI Product Manager Intern · Sep 2026 – Now', zh: 'AI 产品经理实习生 · 2026 年 9 月至今'},
      cover: {height: 420},
      meta: [
        {label: {en: 'Company', zh: '公司'}, value: 'Baidu'},
        {label: {en: 'Role', zh: '职位'}, value: {en: 'AI Product Manager Intern', zh: 'AI 产品经理实习生'}},
        {label: {en: 'Period', zh: '时间'}, value: {en: 'Sep 2026 – Now', zh: '2026 年 9 月至今'}},
        {label: {en: 'Team', zh: '团队'}, value: TBD},
        {label: {en: 'Tools', zh: '工具'}, value: TBD}
      ]
    }],
    [c.workflowLoop, {
      id: 'workflow-loop',
      heading: {en: 'Workflow Loop', zh: '工作闭环'},
      intro: tbd('How the work cycle runs end to end.', '工作闭环如何从头到尾运转。'),
      diagram: {height: 360, caption: tbd('Loop diagram', '闭环示意图')},
      steps: [1, 2, 3, 4].map(function(n){
        return {label: {en: 'Step ' + n, zh: '步骤 ' + n}, desc: tbd('What happens in this step.', '这一步做什么。')};
      })
    }],
    [c.versionTimeline, {
      id: 'version-timeline',
      heading: {en: 'Version Timeline', zh: '版本时间轴'},
      intro: tbd('Key releases over the internship.', '实习期间的关键版本。'),
      versions: ['v0.1', 'v0.2', 'v1.0'].map(function(v){
        return {version: v, date: TBD, summary: tbd('What changed.', '本版本变更。')};
      })
    }],
    [c.operatorMatrix, {
      id: 'operator-matrix',
      heading: {en: 'Operator Effect Matrix', zh: '算子效果矩阵'},
      intro: tbd('Operators compared across evaluation dimensions.', '各算子在不同维度上的效果对比。'),
      columns: [1, 2, 3].map(function(n){ return {en: 'Dimension ' + n, zh: '维度 ' + n}; }),
      rows: ['Operator A', 'Operator B', 'Operator C'].map(function(name){
        return {operator: name, cells: [TBD, TBD, TBD]};
      }),
      thumbs: {count: 3, height: 200}
    }],
    [c.caseStudy, {
      id: 'case-face-detection',
      label: {en: 'Case 1', zh: '案例 1'},
      heading: {en: 'Face Detection', zh: '人脸检测'},
      problem: tbd('The problem.', '问题描述。'),
      approach: tbd('The approach.', '解决方案。'),
      result: tbd('The result.', '结果。'),
      layout: 'single',
      figures: [{height: 420, caption: tbd('Detection example', '检测示例')}]
    }],
    [c.caseStudy, {
      id: 'case-quality-compare',
      label: {en: 'Case 2', zh: '案例 2'},
      heading: {en: 'Quality Comparison', zh: '质量对比'},
      problem: tbd('The problem.', '问题描述。'),
      approach: tbd('The approach.', '解决方案。'),
      result: tbd('The result.', '结果。'),
      layout: 'duo',
      figures: [
        {height: 360, caption: {en: 'Before', zh: '优化前'}},
        {height: 360, caption: {en: 'After', zh: '优化后'}}
      ]
    }],
    [c.evalSystem, {
      id: 'eval-system',
      heading: {en: 'Data & Evaluation System', zh: '数据与评测体系'},
      intro: tbd('How data is collected and results are measured.', '数据如何收集、效果如何评测。'),
      diagram: {height: 320, caption: tbd('Evaluation pipeline', '评测流程')},
      datasets: [1, 2].map(function(){ return {name: TBD, size: TBD, source: TBD}; }),
      metrics: [1, 2, 3].map(function(){ return {name: TBD, definition: TBD}; })
    }],
    [c.badcaseLoop, {
      id: 'badcase-loop',
      heading: {en: 'Badcase Loop', zh: 'Badcase 闭环'},
      intro: tbd('How bad cases are found, triaged, and fixed.', 'Badcase 如何发现、分类和修复。'),
      stages: [
        {label: {en: 'Collect', zh: '收集'}, desc: TBD},
        {label: {en: 'Triage', zh: '归因'}, desc: TBD},
        {label: {en: 'Fix', zh: '修复'}, desc: TBD},
        {label: {en: 'Verify', zh: '验证'}, desc: TBD}
      ],
      examples: [{height: 280, caption: tbd('Example 1', '示例 1')}, {height: 280, caption: tbd('Example 2', '示例 2')}]
    }],
    [c.deliverySwimlane, {
      id: 'delivery-swimlane',
      heading: {en: 'Delivery Swimlane', zh: '交付泳道'},
      intro: tbd('Who does what at each delivery phase.', '各交付阶段的分工。'),
      diagram: {height: 320, caption: tbd('Swimlane diagram', '泳道图')},
      phases: [1, 2, 3].map(function(n){ return {en: 'Phase ' + n, zh: '阶段 ' + n}; }),
      lanes: [
        {role: {en: 'PM', zh: '产品'}, cells: [TBD, TBD, TBD]},
        {role: {en: 'Algorithm', zh: '算法'}, cells: [TBD, TBD, TBD]},
        {role: {en: 'Engineering', zh: '工程'}, cells: [TBD, TBD, TBD]},
        {role: {en: 'QA', zh: '测试'}, cells: [TBD, TBD, TBD]}
      ]
    }],
    [c.interaction, {
      id: 'interaction',
      heading: {en: 'Interaction Improvements', zh: '交互优化'},
      intro: tbd('UX changes and why they were made.', '交互改动及原因。'),
      items: [1, 2].map(function(n){
        return {
          title: {en: 'Improvement ' + n, zh: '优化点 ' + n},
          desc: tbd('What changed and why.', '改了什么、为什么改。'),
          before: {height: 320, caption: {en: 'Before', zh: '优化前'}},
          after: {height: 320, caption: {en: 'After', zh: '优化后'}}
        };
      })
    }],
    [c.outcomes, {
      id: 'outcomes',
      heading: {en: 'Outcomes', zh: '成果总结'},
      metrics: [1, 2, 3].map(function(){ return {label: TBD, value: TBD}; }),
      highlights: [tbd('Highlight 1.', '亮点 1。'), tbd('Highlight 2.', '亮点 2。')]
    }],
    [c.disclaimer, {
      id: 'disclaimer',
      text: tbd('All data, figures, and screenshots on this page have been anonymized.', '本页所有数据、图表与截图均已脱敏处理。')
    }]
  ];

  mount.innerHTML = sections.map(function(s){ return s[0](s[1]); }).join('');
})();
