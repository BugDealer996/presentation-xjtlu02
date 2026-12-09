/* ============================================================
   AI TOOLKIT — interactions
   All motion follows spring / inertia / gravity models.
   ============================================================ */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);

  /* ---------- spring physics ---------- */
  class Spring {
    constructor(value = 0, stiffness = 0.11, damping = 0.78) {
      this.value = value;
      this.target = value;
      this.velocity = 0;
      this.k = stiffness;
      this.d = damping;
    }
    set(target) { this.target = target; }
    snap(value) { this.value = value; this.target = value; this.velocity = 0; }
    step() {
      const force = (this.target - this.value) * this.k;
      this.velocity = (this.velocity + force) * this.d;
      this.value += this.velocity;
      return this.value;
    }
  }

  /* ---------- plugin data ---------- */
  const icons = {
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 14.2 9l6.3 2.2-6.3 2.2L12 20l-2.2-6.6L3.5 11.2 9.8 9 12 2.5Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 20 6v6c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6l8-3.5Z"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  const plugins = [
    {
      name: 'AI Save Resources',
      tag: '省额度',
      tagline: '重复提问先拦一下，额度花在真正的问题上。',
      desc: '在任意 AI 聊天页，同一对话里重复发送文本或上传相似文件时，插件先拦一下问你要不要继续。文本与文件相似度 ≥90% 触发确认，判断全部在浏览器本地完成，零 API 调用。',
      features: ['文本 / 文件相似度检测', '任意 AI 聊天页可用', '只比较当前对话', '本地历史最多 100 条'],
      url: 'https://bugdealer996.github.io/ai-save-resources/',
      icon: 'bolt'
    },
    {
      name: 'AI Tidy',
      tag: '省 Token',
      tagline: '粘贴的一瞬间，隐形垃圾就消失了。',
      desc: '从网页、PDF 或聊天记录复制来的文字，常带着隐藏标签、重复空行和零宽字符。AI Tidy 在粘贴的一瞬间把它们剥掉，只留下真正要发送给模型的内容。',
      features: ['纯文本优先', 'HTML 安全降级', '多家 AI 站点适配', '不保存原文'],
      url: 'https://bugdealer996.github.io/ai-data-cleaning/',
      icon: 'sparkle'
    },
    {
      name: 'FetchXML',
      tag: '留痕迹',
      tagline: '每一次操作，都变成一份干净的 XML。',
      desc: '观察网站上的点击、输入、表单变化与导航，把每个动作规范化后写进结构清晰的 XML 文件。侧边栏实时流动，敏感字段自动脱敏，界面随系统语言切换。',
      features: ['自动捕获点击与输入', '实时侧边栏', '本地优先导出', '中英双语界面'],
      url: 'https://bugdealer996.github.io/fetch-XML/',
      icon: 'code'
    },
    {
      name: 'Feed',
      tag: '快传输',
      tagline: '扫码传文件，关掉页面就消失。',
      desc: '打开网页生成一次性二维码，手机扫码传文件到电脑，实时看到并下载。单文件最大 1 GB，也可以输入 6 位收件码电脑互传，房间约 10 分钟无活动自动回收。',
      features: ['一次性二维码', '手机扫码直传', '实时接收与打包下载', '关闭页面自动销毁'],
      url: 'https://bugdealer996.github.io/doc-trans/',
      icon: 'qr'
    },
    {
      name: 'DupGuard',
      tag: '防重复',
      tagline: '下载之前，先问一句。',
      desc: '自动记录每次下载。再次下载同名同大小的文件时先弹窗确认：取消就阻止这次下载，继续才保存。只比对文件名和大小，忽略浏览器自动添加的后缀。',
      features: ['同名同大小识别', '取消即阻止', '继续沿用原下载任务', '记录只存在本地'],
      url: 'https://bugdealer996.github.io/doc-load/',
      icon: 'shield'
    }
  ];

  /* ---------- bilingual content ---------- */
  const enPlugins = [
    {
      tag: 'Save credits',
      tagline: 'One question, once. Spend credits on the ones that matter.',
      desc: 'On any AI chat page, repeated text or near-identical file uploads in the same conversation are held for confirmation first. Text and file similarity above 90% triggers a check — all decided locally in the browser, with zero API calls.',
      features: ['Text & file similarity checks', 'Works on any AI chat page', 'Scoped to the current chat', 'Local history capped at 100']
    },
    {
      tag: 'Save tokens',
      tagline: 'The moment you paste, the invisible junk is gone.',
      desc: 'Text copied from web pages, PDFs or chat threads often carries hidden tags, repeated blank lines and zero-width characters. AI Tidy strips them at the moment of paste, leaving only what you actually want the model to read.',
      features: ['Plain text first', 'Safe HTML fallback', 'Works across major AI sites', 'Never stores original text']
    },
    {
      tag: 'Keep a trace',
      tagline: 'Every action becomes a clean XML file.',
      desc: 'FetchXML observes clicks, typing, form changes and navigation, then writes each normalized action into well-structured XML. Events stream into a live side panel, sensitive values are masked, and the interface follows the system language.',
      features: ['Auto-capture clicks & typing', 'Live side panel', 'Local-first XML export', 'Chinese / English UI']
    },
    {
      tag: 'Move fast',
      tagline: 'Scan, transfer, close — and it is gone.',
      desc: 'Open the page to get a one-time QR code. Scan it with your phone to send files to your computer and download them in real time. Single files up to 1 GB, plus a 6-digit code for computer-to-computer transfers. Rooms expire after about 10 minutes of inactivity.',
      features: ['One-time QR code', 'Phone-to-PC direct transfer', 'Live receive & bundle download', 'Auto-destroy on close']
    },
    {
      tag: 'No duplicates',
      tagline: 'Before the download, one quiet question.',
      desc: 'DupGuard remembers every download. When the same name and size appears again, it asks first: cancel stops the download, continue saves it. It ignores browser-added suffixes such as “(1)” and never re-requests the link.',
      features: ['Same name & size detection', 'Cancel truly stops it', 'Continue reuses the original task', 'Records stay local']
    }
  ];

  const i18n = {
    zh: {
      navOverview: '概览', navPlugins: '五个插件', navFlow: '工作流', navPresent: '演示模式',
      heroEyebrow: 'BUGDEALER996 · LOCAL-FIRST AI TOOLS',
      heroTitle: '把 AI 用得<br /><em>更轻一点。</em>',
      heroLede: '五个本地优先的 AI 效率插件。<br />省额度、净输入、留痕迹、快传输、防重复。',
      heroBtn1: '进入演示', heroHint: '滚动探索 · 点击卡片打开小窗口', winOpen: '点击打开小窗口',
      pluginsEyebrow: '01 — THE COLLECTION',
      pluginsTitle: '五个小工具，<br />解决五种真实的浪费。',
      pluginsSub: '每一个都只解决一件事，但都解决得干脆。',
      cardTag1: '省额度', cardTag2: '省 Token', cardTag3: '留痕迹', cardTag4: '快传输', cardTag5: '防重复',
      cardDesc1: '重复提问先拦一下。文本与文件相似度 ≥90% 自动确认，全部在本地判断。',
      cardDesc2: '粘贴即净化。隐形标签、零宽字符、多余空行在浏览器本地被悄悄剥掉。',
      cardDesc3: '把点击、输入、导航与对话自动写成干净 XML，侧边栏实时流动。',
      cardDesc4: '扫码传文件，关页即消失。手机到电脑，单文件 1 GB，房间 10 分钟回收。',
      cardDesc5: '同名同大小再下载先问一句。取消即阻止，继续才保存，不重新请求链接。',
      c1a: '零 API', c1b: '任意 AI 页', c1c: '文件比对',
      c2a: '纯文本优先', c2b: '各家适配', c2c: '不留原文',
      c3a: '自动捕获', c3b: '敏感脱敏', c3c: '双语界面',
      c4a: '一次性码', c4b: '实时接收', c4c: '无需登录',
      c5a: '本地记录', c5b: '智能识别', c5c: '不损文件',
      cardOpen: '打开小窗口',
      flowEyebrow: '02 — ONE WORKFLOW', flowTitle: '从输入到输出，<br />每一步都更少损耗。',
      f1t: '输入前', f1d: 'AI Tidy 清掉粘贴里的隐形垃圾',
      f2t: '提问时', f2d: 'AI Save Resources 拦下重复提问',
      f3t: '过程中', f3d: 'FetchXML 把操作写成可回溯的 XML',
      f4t: '交付时', f4d: 'Feed 快传，DupGuard 防止重复下载',
      m1: '个插件', m2: '次云端请求', m3: '本地判断', m4: '次点击打开',
      footerDesc: '为更聪明的 AI 工作流而做。',
      modalGo: '打开原站', presentLabel: '演示模式', presentHint: '← → 切换 · P 退出'
    },
    en: {
      navOverview: 'Overview', navPlugins: 'Five plugins', navFlow: 'Workflow', navPresent: 'Present',
      heroEyebrow: 'BUGDEALER996 · LOCAL-FIRST AI TOOLS',
      heroTitle: 'Make AI feel<br /><em>lighter.</em>',
      heroLede: 'Five local-first AI productivity plugins.<br />Save credits, clean inputs, keep traces, move files, stop duplicates.',
      heroBtn1: 'Start the tour', heroHint: 'Scroll to explore · Click a card to open its window', winOpen: 'Open the mini window',
      pluginsEyebrow: '01 — THE COLLECTION',
      pluginsTitle: 'Five small tools.<br />Five real kinds of waste gone.',
      pluginsSub: 'Each one does a single thing — and does it cleanly.',
      cardTag1: 'Save credits', cardTag2: 'Save tokens', cardTag3: 'Keep traces', cardTag4: 'Move fast', cardTag5: 'No duplicates',
      cardDesc1: 'Repeated questions get held first. Text and file similarity above 90% asks for confirmation, decided locally.',
      cardDesc2: 'Paste and purify. Hidden tags, zero-width characters and extra blank lines are stripped in your browser.',
      cardDesc3: 'Clicks, typing, navigation and chats become clean XML, streaming live into a side panel.',
      cardDesc4: 'Scan to send, close to vanish. Phone to computer, 1 GB per file, rooms auto-recycle after 10 minutes.',
      cardDesc5: 'Same name and size? It asks first. Cancel stops the download, continue saves it — no re-request.',
      c1a: 'Zero API', c1b: 'Any AI page', c1c: 'File matching',
      c2a: 'Plain text first', c2b: 'Multi-site', c2c: 'No original text',
      c3a: 'Auto capture', c3b: 'Masked fields', c3c: 'Bilingual UI',
      c4a: 'One-time code', c4b: 'Live receive', c4c: 'No login',
      c5a: 'Local records', c5b: 'Smart match', c5c: 'File intact',
      cardOpen: 'Open mini window',
      flowEyebrow: '02 — ONE WORKFLOW', flowTitle: 'From input to output,<br />less waste at every step.',
      f1t: 'Before input', f1d: 'AI Tidy strips invisible junk from pasted text',
      f2t: 'While asking', f2d: 'AI Save Resources holds repeated questions',
      f3t: 'During work', f3d: 'FetchXML writes a replayable XML trace',
      f4t: 'At delivery', f4d: 'Feed moves files, DupGuard blocks duplicates',
      m1: 'plugins', m2: 'cloud calls', m3: 'decided locally', m4: 'click to open',
      footerDesc: 'Built for a smarter AI workflow.',
      modalGo: 'Open live site', presentLabel: 'Present', presentHint: '← → navigate · P to exit'
    }
  };

  let lang = 'zh';

  function localized(index) {
    const p = plugins[index];
    if (lang === 'zh') return p;
    return Object.assign({}, p, enPlugins[index]);
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'zh';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('ai-toolkit-lang', lang); } catch (_) {}
    $$('[data-i18n]').forEach((el) => {
      const value = i18n[lang][el.dataset.i18n];
      if (value == null) return;
      if (el.dataset.i18nType === 'html') el.innerHTML = value;
      else el.textContent = value;
    });
    $('#lang-zh').classList.toggle('active', lang === 'zh');
    $('#lang-en').classList.toggle('active', lang === 'en');
    document.title = lang === 'zh' ? 'AI TOOLKIT · 让每一次 AI 交互更轻' : 'AI TOOLKIT · A lighter way to use AI';
    renderModal(activeIndex);
  }

  /* ---------- inject icons ---------- */
  $$('.card-icon').forEach((el) => { el.innerHTML = icons[el.dataset.icon] || ''; });

  /* ---------- pointer state ---------- */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  const cursorX = new Spring(pointer.x, 0.22, 0.72);
  const cursorY = new Spring(pointer.y, 0.22, 0.72);
  const ringX = new Spring(pointer.x, 0.13, 0.8);
  const ringY = new Spring(pointer.y, 0.13, 0.8);

  let lastPointer = { x: pointer.x, y: pointer.y, t: performance.now() };
  let pointerSpeed = 0;
  let dizzyUntil = 0;
  let lastInteraction = performance.now();
  function markInteraction() { lastInteraction = performance.now(); }

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ny = (e.clientY / innerHeight) * 2 - 1;

    const now = performance.now();
    const dt = Math.max(10, now - lastPointer.t);
    const dist = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
    const speed = dist / dt;
    pointerSpeed = lerp(pointerSpeed, speed, 0.4);
    if (speed > 1.75 && orbWrap && orbWrap.dataset.mood !== 'dizzy') {
      dizzyUntil = now + 1900;
      setMood('dizzy');
      playExpression(32, 1900);          // dizzy-face + golden stars
    }
    markInteraction();
    lastPointer = { x: e.clientX, y: e.clientY, t: now };

    cursorX.set(e.clientX); cursorY.set(e.clientY);
    ringX.set(e.clientX); ringY.set(e.clientY);
    document.body.classList.add('cursor-ready');
    updateLights();
  }, { passive: true });

  window.addEventListener('pointerdown', markInteraction, { passive: true });
  window.addEventListener('scroll', markInteraction, { passive: true });

  function updateLights() {
    const gl = $('#glass-light');
    const ol = $('#orb-light');
    if (gl) { gl.setAttribute('x', String(180 + pointer.nx * 150)); gl.setAttribute('y', String(90 + pointer.ny * 120)); }
    if (ol) { ol.setAttribute('x', String(140 + pointer.nx * 130)); ol.setAttribute('y', String(80 + pointer.ny * 110)); }
  }

  /* ---------- cursor ---------- */
  const ring = $('.cursor-ring');
  const dot = $('.cursor-dot');
  $$('a, button, [role="button"], .tool-card, .hero-window').forEach((el) => {
    el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hot'));
    el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hot'));
  });

  /* ---------- BugBot eyes: shape + gaze ----------
     眼白 ry 用弹簧控制睁闭；瞳孔只做平移 + 等比缩放，永不压扁；
     clipPath 与眼白 ry 同步，眯眼时瞳孔被裁切而非变形。 */
  const orbWrap = $('.orb-wrap');
  const eyes = $('.eyes');
  const orbX = new Spring(0, 0.07, 0.82);
  const orbY = new Spring(0, 0.07, 0.82);

  const eL = {
    look: $('.eye-l .eye-look'),
    pupil: $('#pupil-l'),
    ball: $('#eyeball-l'),
    rim: $('#eye-rim-l'),
    clip: $('#eye-clip-ell-l')
  };
  const eR = {
    look: $('.eye-r .eye-look'),
    pupil: $('#pupil-r'),
    ball: $('#eyeball-r'),
    rim: $('#eye-rim-r'),
    clip: $('#eye-clip-ell-r')
  };

  const OPEN_RY = 38;                       // 完全睁眼时眼白半高
  const openL = new Spring(1, 0.16, 0.66);  // 每只眼开合度 0..1.25
  const openR = new Spring(1, 0.16, 0.66);
  const gazeX = new Spring(0, 0.2, 0.66);   // 瞳孔水平位移（相对眼白中心）
  const gazeY = new Spring(0, 0.2, 0.66);
  const pupilScale = new Spring(1, 0.14, 0.72);
  const tilt = new Spring(0, 0.12, 0.78);
  const eyeShiftY = new Spring(0, 0.12, 0.78);

  /* ---------- 50 eye-only expressions ----------
     每条 = [左眼开合, 右眼开合, 瞳孔x, 瞳孔y, 瞳孔缩放, 倾斜, 眼位y] */
  const EXPR = [
    [1,    1,    0,     0,    1,    0,   0],   // neutral
    [1.12, 1.12, 0,    -2,    1.18, 0,  -1],   // excited
    [0.32, 0.32, 0,     0,    1,    0,   1],   // laughing / happy-closed
    [0.78, 0.78, 2,    -1,    1.05, -3,  0],   // proud
    [1.08, 1.08, 3,     2,    1,    2,   0],   // curious
    [1,    1,   -5,    -1,    1.1, -4,   0],   // playful
    [0.72, 0.72, -3,    4,    0.95, 0,   2],   // shy
    [1.22, 1.22, 0,     0,    0.7,  0,   0],   // surprised
    [0.55, 0.55, 5,    -1,    0.9, -6,   0],   // suspicious
    [0.48, 0.48, 0,     2,    0.92,-5,   1],   // angry
    [0.92, 0.92, 4,    -3,    1,    4,   0],   // confused
    [0.8,  0.8,  0,     5,    0.9,  0,   3],   // sad
    [0.24, 0.24, 0,     3,    0.95, 0,   2],   // drowsy
    [0.2,  0.2,  0,     2,    0.9,  0,   2],   // bored
    [1.18, 1.18, 0,    -3,    0.7,  0,  -1],   // scared
    [0.36, 0.36, 0,    -1,    1.1,  0,  -1],   // celebrate
    [0.9,  0.9,  0,     0,    1.05, 0,   0],   // approving
    [1,    1,    8,    -6,    1,    0,   0],   // orbit
    [1,    1,   -9,     5,    1,    0,   0],   // radar
    [0.85, 0.85, 6,     6,    1,    0,   1],   // progress
    [0.86, 0.86,-7,    -7,    1,    8,   0],   // spinning
    [0.9,  0.9,  7,    -6,    0.95, 0,   0],   // loading
    [0.82, 0.82, 0,    -4,    1.02, 0,  -1],   // dictating
    [1,    1,    11,    0,    1,    0,   0],   // sending
    [1,    1,   -11,    0,    1,    0,   0],   // receiving
    [0.86, 0.86, 9,    -7,    0.95, 3,  -1],   // thinking
    [0.68, 0.68, 0,     0,    0.85, 0,   0],   // focused
    [0.08, 1.05, 2,     0,    1,    0,   0],   // wink
    [0.18, 0.18, 0,     3,    0.9,  0,   3],   // sleepy
    [0.34, 0.34, 0,    -1,    1.1,  0,  -1],   // happy
    [1.05, 1.05, 0,    -1,    1.28, 0,   0],   // love
    [1.14, 1.14, 0,    -2,    1.3,  0,  -1],   // heart-eyes
    [0.6,  0.6,  8,    -8,    0.8, 10,   0],   // dizzy-face
    [1.2,  1.2,  0,     0,    0.66, 0,   0],   // frozen
    [0.9,  0.9,  11,    2,    0.95, 0,   0],   // side-eye
    [1.26, 1.26, 0,     0,    0.72, 0,   0],   // wide-eyed
    [0.38, 0.38, 0,     0,    1.05, 0,   0],   // squint
    [0.82, 0.82,-4,     4,    0.95, 2,   1],   // nervous
    [0.26, 0.26, 0,    -2,    1.12, 0,  -1],   // giggle
    [1.25, 1.25, 0,     1,    0.68, 0,   0],   // shocked
    [1,    1,   -10,   -6,    1,    0,   0],   // scanning
    [0.9,  0.9,  5,     5,    0.9,  0,   0],   // buffering
    [0.96, 0.96, -2,    -2,    1.05, 2,   0],   // listening
    [0.88, 0.88, 0,    -3,    1.08, 0,  -1],   // speaking
    [0.8,  0.8,  3,     3,    0.95, 0,   1],   // waiting
    [0.34, 0.34, 0,    -1,    1.14, 0,  -1],   // success
    [0.5,  0.5,  0,     4,    0.8, -7,   2],   // error
    [0.06, 0.06, 0,     0,    0.9,  0,   1],   // offline
    [0.04, 0.04, 0,     0,    0.9,  0,   2],   // sleeping
    [0.5,  0.5, -6,    -4,    1,    0,   0]    // daydream
  ];
  let exprIndex = 0;
  let holdingUntil = 0;

  function applyExpression(i) {
    const e = EXPR[i % EXPR.length];
    openL.set(e[0]); openR.set(e[1]);
    gazeX.set(e[2]); gazeY.set(e[3]);
    pupilScale.set(e[4]); tilt.set(e[5]); eyeShiftY.set(e[6]);
  }
  applyExpression(0);

  /* auto cycle: every 2.3s, when not holding an interaction mood.
     Frozen while a modal is open (BugBot reads along, stays focused). */
  setInterval(() => {
    const now = performance.now();
    if (now < holdingUntil) return;
    if (document.body.classList.contains('modal-open')) return;
    if (orbWrap && orbWrap.dataset.mood === 'angry') return;
    if (orbWrap && orbWrap.dataset.mood === 'dizzy') return;
    if (orbWrap && orbWrap.dataset.mood === 'reading') return;
    exprIndex = (exprIndex + 1) % EXPR.length;
    applyExpression(exprIndex);
  }, 2300);

  function playExpression(i, hold = 2600) {
    exprIndex = i;
    applyExpression(i);
    holdingUntil = performance.now() + hold;
  }

  /* ---------- BugBot mood: happy on arrival, celebrates on play,
        dizzy on fast mouse, angry (sticky) when ignored ---------- */
  function setMood(name) { if (orbWrap) orbWrap.dataset.mood = name; }
  setMood('happy');

  $('#hero-visual').addEventListener('pointerenter', () => {
    playExpression(4, 2200);            // curious
    if (orbWrap && orbWrap.dataset.mood === 'angry') setMood('happy');
  });
  $('#hero-visual').addEventListener('pointerdown', () => {
    playExpression(Math.random() > 0.5 ? 1 : 15, 2600);  // excited / celebrate
    lastInteraction = performance.now();
    setMood('happy');
  });
  window.addEventListener('pointerdown', () => {
    lastInteraction = performance.now();
    if (orbWrap && orbWrap.dataset.mood === 'angry') {
      setMood('happy');
      playExpression(Math.random() > 0.5 ? 1 : 15, 2600);
    }
  });
  window.addEventListener('scroll', () => {
    lastInteraction = performance.now();
    if (orbWrap && orbWrap.dataset.mood === 'angry') { setMood('happy'); playExpression(7, 2000); }
    // scroll down -> BugBot shrinks and docks on the right side
    if (orbWrap) {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const shouldDock = y > 260;
      const next = shouldDock ? 'true' : 'false';
      if (orbWrap.dataset.docked !== next) {
        orbWrap.dataset.docked = next;
        // perspective on an ancestor makes position:fixed relative to it,
        // so disable it while the orb is docked to keep it pinned to viewport
        const hv = $('#hero-visual');
        if (hv) hv.style.perspective = shouldDock ? 'none' : '';
      }
    }
  }, { passive: true });

  /* idle > 12s -> angry and stay angry */
  setInterval(() => {
    if (!orbWrap) return;
    if (orbWrap.dataset.mood === 'reading') return;       // reading holds focus
    if (performance.now() < dizzyUntil) return;
    if (performance.now() - lastInteraction > 12000) {
      if (orbWrap.dataset.mood !== 'angry') {
        setMood('angry');
        playExpression(8, 1e9);
      }
    } else if (orbWrap.dataset.mood === 'dizzy' && performance.now() > dizzyUntil) {
      setMood(performance.now() - lastInteraction > 12000 ? 'angry' : 'happy');
    }
  }, 700);

  /* pupil follows pointer anywhere on the page, relative to BugBot center.
     Full 8-direction parallax: horizontal + vertical, snappy spring. */
  const followX = new Spring(0, 0.3, 0.68);
  const followY = new Spring(0, 0.3, 0.68);
  let lastPointerMove = 0;
  let gazeProximity = 0;   // 0 = pointer far from BugBot, 1 = right on it
  $('#hero-visual').addEventListener('pointermove', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    const ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    orbX.set(nx * 16); orbY.set(ny * 14);
  });
  $('#hero-visual').addEventListener('pointerleave', () => {
    orbX.set(0); orbY.set(0);
  });
  window.addEventListener('pointermove', (e) => {
    if (!orbWrap) return;
    const r = orbWrap.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    // normalize against orb radius; reach full gaze well within the orb
    const nx = clamp((e.clientX - cx) / (r.width * 0.42), -1, 1);
    const ny = clamp((e.clientY - cy) / (r.height * 0.42), -1, 1);
    // only follow when pointer is within a certain range of BugBot
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    const reach = r.width * 0.95;               // activation radius
    gazeProximity = clamp(1 - (dist - reach * 0.45) / (reach * 0.55), 0, 1);
    lastPointerMove = performance.now();
    followX.set(nx * 15 * gazeProximity);       // up to ±15 (eyeball rx 30)
    followY.set(ny * 14 * gazeProximity);       // up to ±14 (eyeball ry 38)
  }, { passive: true });

  /* pointer parked near BugBot -> curious */
  let hover = { x: -999, y: -999, t: 0 };
  let hoverCurious = false;
  window.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - hover.x, e.clientY - hover.y) > 9) {
      hover = { x: e.clientX, y: e.clientY, t: performance.now() };
      hoverCurious = false;
    }
  }, { passive: true });
  setInterval(() => {
    if (!orbWrap || hoverCurious) return;
    const now = performance.now();
    if (now - hover.t < 700) return;                 // must stay still a while
    if (orbWrap.dataset.mood === 'angry' || orbWrap.dataset.mood === 'dizzy') return;
    const r = orbWrap.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(hover.x - cx, hover.y - cy) > r.width * 0.9) return;
    hoverCurious = true;
    lastInteraction = now;
    setMood('happy');
    playExpression(4, 1700);                          // curious, pupils already track the pointer
    // curious blink aimed at the pointer (pupils stay locked on cursor)
    const l0 = openL.target, r0 = openR.target;
    openL.set(0.06); openR.set(0.06);
    setTimeout(() => { openL.set(l0); openR.set(r0); }, 130);
    setTimeout(() => {
      if (!hoverCurious) return;
      openL.set(0.08); openR.set(0.08);
      setTimeout(() => { openL.set(l0); openR.set(r0); }, 120);
    }, 620);
  }, 220);

  /* natural blinks: 5-15s interval when ignored */
  function scheduleBlink() {
    setTimeout(() => {
      // while reading, the dedicated reading-blink timer handles blinks
      if (!(document.body.classList.contains('modal-open'))) {
        const l0 = openL.target, r0 = openR.target;
        openL.set(0.05); openR.set(0.05);
        setTimeout(() => { openL.set(l0); openR.set(r0); }, 95 + Math.random() * 65);
      }
      scheduleBlink();
    }, isIdleTarget());
  }
  function isIdleTarget() {
    return (performance.now() - lastInteraction > 6000)
      ? 5000 + Math.random() * 10000
      : 2400 + Math.random() * 3200;
  }
  scheduleBlink();

  /* ---------- card tilt springs ---------- */
  const cardStates = $$('.tool-card').map((card) => {
    const state = {
      el: card,
      rx: new Spring(0, 0.1, 0.82),
      ry: new Spring(0, 0.1, 0.82),
      tx: new Spring(0, 0.12, 0.78),
      ty: new Spring(0, 0.12, 0.78)
    };
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      state.rx.set(-ny * 4.5);
      state.ry.set(nx * 5.5);
      state.tx.set(nx * 4);
      state.ty.set(ny * 4);
    });
    card.addEventListener('pointerleave', () => {
      state.rx.set(0); state.ry.set(0); state.tx.set(0); state.ty.set(0);
    });
    card.addEventListener('click', () => openModal(Number(card.dataset.index)));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(Number(card.dataset.index)); }
    });
    return state;
  });

  /* ---------- modal ---------- */
  const shell = $('#modal-shell');
  const modalWindow = $('#modal-window');
  const modalX = new Spring(0, 0.1, 0.8);
  const modalY = new Spring(36, 0.1, 0.8);
  const modalScale = new Spring(0.88, 0.13, 0.78);
  const modalRot = new Spring(0, 0.1, 0.82);
  let activeIndex = 0;
  let modalOpen = false;

  function renderModal(index) {
    activeIndex = (index + plugins.length) % plugins.length;
    const p = localized(activeIndex);
    $('#modal-no').textContent = `${String(activeIndex + 1).padStart(2, '0')} / 05`;
    $('#modal-tag').textContent = p.tag;
    $('#modal-title').textContent = p.name;
    $('#modal-desc').textContent = p.desc;
    $('#modal-features').innerHTML = p.features.map((f) => `<span>${f}</span>`).join('');
    $('#modal-icon').innerHTML = icons[p.icon];
    $('#modal-url').textContent = `toolkit.local / ${p.name.toLowerCase().replace(/\s+/g, '-')}`;
    $('#modal-go').href = p.url;
    $('#modal-dots').innerHTML = plugins.map((_, i) => `<i class="${i === activeIndex ? 'active' : ''}"></i>`).join('');
  }

  function openModal(index) {
    renderModal(index);
    modalOpen = true;
    modalX.snap(0); modalY.snap(40); modalScale.snap(0.88); modalRot.snap(0);
    modalX.set(0); modalY.set(0); modalScale.set(1); modalRot.set(0);
    shell.classList.add('open');
    shell.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    burstAt(innerWidth / 2, innerHeight / 2, 55, 0.6);
    // BugBot reads along: focused expression, hold until modal closes
    if (orbWrap) orbWrap.dataset.mood = 'reading';
    playExpression(25, 1e9);              // focused: half-open, steady eyes
    startReadingBlink();
  }

  function closeModal() {
    modalOpen = false;
    modalX.set(0); modalY.set(26); modalScale.set(0.92); modalRot.set(0);
    shell.classList.remove('open');
    shell.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    // release reading state back to normal behavior
    if (orbWrap) orbWrap.dataset.mood = 'happy';
    holdingUntil = performance.now() + 700;
    stopReadingBlink();
  }

  /* reading blink: 5-15s random, gentle single blink */
  let readingBlinkTimer = null;
  function startReadingBlink() {
    stopReadingBlink();
    const tick = () => {
      readingBlinkTimer = setTimeout(() => {
        if (!document.body.classList.contains('modal-open')) return;
        const l0 = openL.target, r0 = openR.target;
        openL.set(0.06); openR.set(0.06);
        setTimeout(() => { openL.set(l0); openR.set(r0); }, 120 + Math.random() * 60);
        tick();
      }, 5000 + Math.random() * 10000);
    };
    tick();
  }
  function stopReadingBlink() {
    if (readingBlinkTimer) { clearTimeout(readingBlinkTimer); readingBlinkTimer = null; }
  }

  /* ---------- easter egg: GitHub link -> BugBot celebrates + confetti,
       then (and only then) navigate to GitHub ---------- */
  const ghLink = $('a[href="https://github.com/BugDealer996"]');
  if (ghLink) {
    ghLink.addEventListener('click', (e) => {
      e.preventDefault();
      const href = ghLink.href;
      if (reduced) { window.open(href, '_blank', 'noopener'); return; }

      // open the tab within the user gesture (avoids popup blockers),
      // but keep it blank until the celebration finishes
      let tab = null;
      try { tab = window.open('about:blank', '_blank'); } catch (_) {}

      if (orbWrap) orbWrap.dataset.mood = 'celebrate';
      playExpression(15, 3000);                       // celebrate face

      const rect = orbWrap ? orbWrap.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      const ox = rect.left + rect.width / 2;
      const oy = rect.top + rect.height / 2 + 20;
      shootConfetti(ox, oy);
      setTimeout(() => shootConfetti(ox - 70, oy + 30), 220);
      setTimeout(() => shootConfetti(ox + 70, oy + 30), 420);
      setTimeout(() => { if (orbWrap) orbWrap.dataset.mood = 'happy'; }, 1900);

      setTimeout(() => {
        if (tab && !tab.closed) { try { tab.location.href = href; } catch (_) { tab = null; } }
        if (!tab) window.open(href, '_blank', 'noopener');
      }, 1900);
    });
  }

  $('#modal-close').addEventListener('click', closeModal);
  $('#modal-backdrop').addEventListener('click', closeModal);
  $('#modal-prev').addEventListener('click', () => { renderModal(activeIndex - 1); pulseModal(); });
  $('#modal-next').addEventListener('click', () => { renderModal(activeIndex + 1); pulseModal(); });
  $('#modal-go').addEventListener('click', () => closeModal());

  function pulseModal() {
    modalScale.set(0.96);
    setTimeout(() => modalScale.set(1), 110);
  }

  /* drag the window by its title bar; release -> spring home with inertia */
  const titlebar = $('#modal-titlebar');
  let dragging = false;
  let dragStart = { x: 0, y: 0, mx: 0, my: 0 };
  let dragVelocity = { x: 0, y: 0 };
  let lastMove = { x: 0, y: 0, t: 0 };

  titlebar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.modal-close')) return;
    dragging = true;
    dragStart = { x: e.clientX, y: e.clientY, mx: modalX.value, my: modalY.value };
    lastMove = { x: e.clientX, y: e.clientY, t: performance.now() };
    dragVelocity = { x: 0, y: 0 };
    titlebar.setPointerCapture(e.pointerId);
  });
  titlebar.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    modalX.snap(clamp(dragStart.mx + dx, -innerWidth * 0.32, innerWidth * 0.32));
    modalY.snap(clamp(dragStart.my + dy, -innerHeight * 0.28, innerHeight * 0.28));
    const now = performance.now();
    const dt = Math.max(12, now - lastMove.t);
    dragVelocity.x = ((e.clientX - lastMove.x) / dt) * 16;
    dragVelocity.y = ((e.clientY - lastMove.y) / dt) * 16;
    lastMove = { x: e.clientX, y: e.clientY, t: now };
    modalRot.set(clamp(dragVelocity.x * 0.5, -7, 7));
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    modalRot.set(0);
    modalX.set(0); modalY.set(0);
    modalX.velocity += dragVelocity.x;
    modalY.velocity += dragVelocity.y;
  }
  titlebar.addEventListener('pointerup', endDrag);
  titlebar.addEventListener('pointercancel', endDrag);

  /* ---------- particle canvas ---------- */
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  let dpr = 1;
  let particles = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function makeAmbient() {
    particles = [];
    const count = reduced ? 0 : Math.min(74, Math.round(innerWidth / 18));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: rand(-0.1, 0.1),
        vy: rand(-0.06, 0.06),
        size: rand(0.6, 1.7),
        alpha: rand(0.12, 0.42),
        life: Infinity,
        ambient: true
      });
    }
  }
  makeAmbient();

  function burstAt(x, y, count = 140, power = 1) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = rand(1.2, 7.5) * power;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(0, 1.8),
        size: rand(0.8, 2.5),
        alpha: rand(0.35, 0.9),
        life: rand(70, 140),
        maxLife: 140,
        ambient: false
      });
    }
    if (particles.length > 420) particles.splice(0, particles.length - 420);
  }

  /* confetti: rotating paper ribbons with gravity + flutter */
  const CONFETTI_COLORS = ['#5b6cff', '#ffc233', '#ff6b8a', '#38c9a0', '#8a6bff', '#4ec5ff'];
  function shootConfetti(originX, originY) {
    if (reduced) return;
    const n = 150;
    for (let i = 0; i < n; i++) {
      const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);  // wide upward fan
      const speed = rand(8, 18);
      particles.push({
        x: originX + rand(-40, 40),
        y: originY + rand(-12, 12),
        vx: Math.cos(angle) * speed + rand(-2, 2),
        vy: Math.sin(angle) * speed,
        size: rand(7, 14),
        alpha: 1,
        life: rand(180, 280),
        maxLife: 280,
        ambient: false,
        confetti: true,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: rand(-0.28, 0.28),
        sway: Math.random() * Math.PI * 2,
        swayV: rand(0.05, 0.12)
      });
    }
    if (particles.length > 800) particles.splice(0, particles.length - 800);
  }

  function stepParticles() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      // gravity + air drag: a real projectile arc
      p.vy += p.confetti ? 0.12 : 0.028;
      p.vx *= p.confetti ? 0.99 : 0.988;
      p.vy *= p.confetti ? 0.995 : 0.988;
      if (p.confetti) {
        p.rot += p.vr;
        p.sway += p.swayV;
        p.vx += Math.sin(p.sway) * 0.06;   // fluttering drift
      }

      // pointer acts as a soft attractor
      const dx = pointer.x - p.x;
      const dy = pointer.y - p.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 < 26000 && dist2 > 100) {
        const f = (1 - dist2 / 26000) * 0.055;
        p.vx += dx * f * 0.05;
        p.vy += dy * f * 0.05;
      }

      p.x += p.vx;
      p.y += p.vy;

      if (p.ambient) {
        if (p.x < -10) p.x = innerWidth + 10;
        if (p.x > innerWidth + 10) p.x = -10;
        if (p.y < -10) p.y = innerHeight + 10;
        if (p.y > innerHeight + 10) p.y = -10;
      } else {
        p.life -= 1;
        if (p.life <= 0 || p.y > innerHeight + 40) { particles.splice(i, 1); continue; }
      }

      const fade = p.ambient ? 1 : clamp(p.life / p.maxLife, 0, 1);
      if (p.confetti) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        // perspective squash as the ribbon spins
        const w = p.size * (0.35 + 0.65 * Math.abs(Math.cos(p.sway)));
        ctx.fillRect(-w / 2, -p.size * 0.42, w, p.size * 0.72);
        ctx.restore();
        ctx.globalAlpha = 1;
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(91,108,255,${(p.alpha * fade * 0.55).toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  /* ---------- main animation loop ---------- */
  const t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;

    // cursor
    if (ring && dot) {
      dot.style.transform = `translate3d(${cursorX.step()}px, ${cursorY.step()}px, 0)`;
      ring.style.transform = `translate3d(${ringX.step()}px, ${ringY.step()}px, 0)`;
    }

    // orb breathing + pointer tilt, or docked fixed on right side
    if (orbWrap) {
      const breathe = Math.sin(t * 1.1) * 6;
      const wobble = now < dizzyUntil ? Math.sin(t * 16) * 4.5 : 0;
      if (orbWrap.dataset.docked === 'true') {
        const dockY = Math.sin(t * 1.3) * 5;
        orbWrap.style.transform = `translate3d(0, ${dockY.toFixed(2)}px, 0) rotate(${wobble.toFixed(2)}deg)`;
      } else {
        orbWrap.style.transform = `translate3d(${orbX.step().toFixed(2)}px, ${(orbY.step() + breathe).toFixed(2)}px, 0) rotate(${(orbX.value * 0.35 + wobble).toFixed(2)}deg)`;
      }
    }
    // BugBot eyes: blink via eyeball ry, pupil follows pointer, never squashed
    {
      const ol = clamp(openL.step(), 0.04, 1.3);
      const orr = clamp(openR.step(), 0.04, 1.3);
      const ryL = OPEN_RY * ol;
      const ryR = OPEN_RY * orr;
      eL.ball.setAttribute('ry', ryL.toFixed(2));
      eL.rim.setAttribute('ry', ryL.toFixed(2));
      eL.clip.setAttribute('ry', ryL.toFixed(2));
      eR.ball.setAttribute('ry', ryR.toFixed(2));
      eR.rim.setAttribute('ry', ryR.toFixed(2));
      eR.clip.setAttribute('ry', ryR.toFixed(2));

      const ps = clamp(pupilScale.step(), 0.6, 1.35);
      const tx = tilt.step();
      const sy = eyeShiftY.step();

      // pointer gaze only when near BugBot; expression gaze takes over when far
      const exprWeight = 1 - gazeProximity;
      const gx = clamp(gazeX.value, -12, 12) * exprWeight + followX.step();
      const gy = clamp(gazeY.value, -12, 12) * exprWeight + followY.step();
      const maxX = 15;                                    // eyeball rx 30, iris r 15
      const maxY = Math.max(2, Math.min(ryL, ryR) - 17);   // shrink range when squinting
      const px = clamp(gx, -maxX, maxX);
      const py = clamp(gy, -maxY, maxY);

      if (eL.look) eL.look.style.transform = `translateY(${sy.toFixed(2)}px) rotate(${tx.toFixed(2)}deg)`;
      if (eR.look) eR.look.style.transform = `translateY(${sy.toFixed(2)}px) rotate(${(-tx).toFixed(2)}deg)`;
      if (eL.pupil) eL.pupil.style.transform = `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px) scale(${ps.toFixed(3)})`;
      if (eR.pupil) eR.pupil.style.transform = `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px) scale(${ps.toFixed(3)})`;
    }

    // dizzy stars spin faster
    const starOrbit = $('#star-orbit');
    if (starOrbit) starOrbit.style.animationDuration = (now < dizzyUntil) ? '0.55s' : '1.1s';

    // cards
    cardStates.forEach((s) => {
      s.el.style.transform = `translate3d(${s.tx.step().toFixed(2)}px, ${s.ty.step().toFixed(2)}px, 0) rotateX(${s.rx.step().toFixed(2)}deg) rotateY(${s.ry.step().toFixed(2)}deg)`;
    });

    // floating chips drift with their own phase
    const chipA = $('.chip-a');
    const chipB = $('.chip-b');
    if (chipA) chipA.style.transform = `translate3d(${(Math.sin(t * 0.7) * 9 + pointer.nx * 12).toFixed(1)}px, ${(Math.cos(t * 0.9) * 7).toFixed(1)}px, 0)`;
    if (chipB) chipB.style.transform = `translate3d(${(Math.cos(t * 0.6) * 8 - pointer.nx * 10).toFixed(1)}px, ${(Math.sin(t * 0.8) * 6).toFixed(1)}px, 0)`;

    // modal spring
    if (shell.classList.contains('open') || modalScale.value > 0.87) {
      const x = modalX.step();
      const y = modalY.step();
      const s = modalScale.step();
      const r = modalRot.step();
      modalWindow.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(3)}) rotate(${r.toFixed(2)}deg)`;
    }

    stepParticles();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- reveal on scroll ---------- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 5) * 60}ms`;
    observer.observe(el);
  });

  /* ---------- progress + nav ---------- */
  const progress = $('#progress');
  const nav = $('.site-nav');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${clamp((scrollY / Math.max(1, max)) * 100, 0, 100)}%`;
    nav.classList.toggle('scrolled', scrollY > 24);
    if (!modalOpen) {
      nav.style.transform = scrollY > lastScroll + 8 && scrollY > 200 ? 'translateY(-100%)' : 'translateY(0)';
    }
    lastScroll = scrollY;
    updatePresentStep();
  }, { passive: true });

  /* ---------- presentation mode ---------- */
  const sections = [$('#overview'), $('#plugins'), $('#flow')];
  function togglePresent() {
    document.body.classList.toggle('present');
    updatePresentStep();
  }
  function updatePresentStep() {
    if (!document.body.classList.contains('present')) return;
    let idx = 0;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.5) idx = i; });
    const el = $('#present-step');
    if (el) el.textContent = `${String(idx + 1).padStart(2, '0')} / 03`;
  }
  $('#present-btn').addEventListener('click', togglePresent);

  /* ---------- keyboard ---------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalOpen) closeModal();
      else if (document.body.classList.contains('present')) togglePresent();
      return;
    }
    if (modalOpen) {
      if (e.key === 'ArrowRight') { renderModal(activeIndex + 1); pulseModal(); }
      if (e.key === 'ArrowLeft') { renderModal(activeIndex - 1); pulseModal(); }
      return;
    }
    if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey) togglePresent();
  });

  /* ---------- language switch ---------- */
  $('#lang-zh').addEventListener('click', () => setLang('zh'));
  $('#lang-en').addEventListener('click', () => setLang('en'));
  let savedLang = '';
  try { savedLang = localStorage.getItem('ai-toolkit-lang') || ''; } catch (_) {}
  const queryLang = new URLSearchParams(location.search).get('lang');
  const detectedLang = /^en/i.test(navigator.language || '') ? 'en' : 'zh';
  setLang(queryLang || savedLang || detectedLang);

  /* ---------- deep-link view (handy for demos) ---------- */
  const viewParam = new URLSearchParams(location.search).get('view');
  if (viewParam) {
    const target = document.getElementById(viewParam);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
  }

  /* ---------- reduce motion fallback ---------- */
  if (reduced) {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }
})();
