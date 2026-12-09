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
    if (speed > 1.75) dizzyUntil = now + 1700;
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

  /* ---------- orb + eyes ---------- */
  const orbWrap = $('.orb-wrap');
  const eyes = $('.eyes');
  const orbX = new Spring(0, 0.07, 0.82);
  const orbY = new Spring(0, 0.07, 0.82);
  const eyeX = new Spring(0, 0.14, 0.76);
  const eyeY = new Spring(0, 0.14, 0.76);
  const eyeScale = new Spring(1, 0.1, 0.8);
  const blink = new Spring(1, 0.5, 0.52);

  function scheduleBlink() {
    setTimeout(() => {
      blink.set(0.08);
      setTimeout(() => {
        blink.set(1);
        scheduleBlink();
      }, 110 + Math.random() * 80);
    }, (performance.now() - lastInteraction > 6000)
      ? 5000 + Math.random() * 10000
      : 2000 + Math.random() * 3400);
  }
  scheduleBlink();

  function scheduleSquint() {
    setTimeout(() => {
      blink.set(0.35);
      setTimeout(() => {
        blink.set(1);
        scheduleSquint();
      }, 620 + Math.random() * 380);
    }, 5200 + Math.random() * 4200);
  }
  scheduleSquint();

  /* ---------- 53 eye-only expressions ---------- */
  const expressionNames = [
    'excited', 'laughing', 'proud', 'curious', 'playful', 'shy',
    'surprised', 'suspicious', 'angry', 'confused', 'sad', 'drowsy',
    'bored', 'scared', 'celebrate', 'approving', 'orbit', 'radar',
    'progress', 'spinning', 'loading', 'dictating', 'sending', 'receiving',
    'thinking', 'focused', 'wink', 'sleepy', 'happy', 'neutral',
    'love', 'heart-eyes', 'dizzy-face', 'frozen', 'side-eye', 'wide-eyed',
    'squint', 'nervous', 'giggle', 'shocked', 'scanning', 'buffering',
    'listening', 'speaking', 'waiting', 'success', 'error', 'offline',
    'sleeping', 'blink-fast', 'curious-2', 'proud-2', 'daydream'
  ];
  const eyeL = $('.eye-l');
  const eyeR = $('.eye-r');
  const pupilL = $('.eye-l .pupil-group');
  const pupilR = $('.eye-r .pupil-group');
  let expressionIndex = 0;

  function applyExpression(i) {
    const name = expressionNames[i % expressionNames.length];
    const a = Math.sin(i * 2.399);
    const b = Math.cos(i * 1.771);
    const c = Math.sin(i * 0.917);
    let sx = 0.9 + (a + 1) * 0.13;
    let sy = 0.7 + (b + 1) * 0.18;
    let rot = a * 7;
    let px = c * 7;
    let py = b * 4;
    let ps = 0.85 + Math.abs(c) * 0.4;

    if (/wink/.test(name)) { sy = 0.14; }
    if (['squint', 'suspicious', 'angry'].includes(name)) sy = 0.34;
    if (['sleepy', 'drowsy', 'bored', 'sleeping', 'offline'].includes(name)) sy = 0.12;
    if (['surprised', 'wide-eyed', 'shocked', 'scared'].includes(name)) { sx = 1.16; sy = 1.18; ps = 0.72; }
    if (['sad', 'shy', 'nervous'].includes(name)) { sy = 0.72; py = 4; }
    if (['love', 'heart-eyes', 'celebrate', 'excited', 'laughing'].includes(name)) { sx = 1.12; sy = 1.08; ps = 1.25; }
    if (['orbit', 'radar', 'scanning', 'spinning', 'loading', 'buffering'].includes(name)) { px = c * 12; py = b * 9; }
    if (name === 'side-eye') { px = 9; py = 0; }
    if (name === 'frozen') { sx = 1; sy = 1; px = 0; py = 0; ps = 0.8; }
    if (name === 'curious-2') { sy = 0.95; px = -6; }
    if (name === 'daydream') { sy = 0.55; px = 4; py = -3; }

    const leftSy = name === 'wink' ? sy : sy;
    const rightSy = name === 'wink' ? 1.05 : sy;
    if (eyeL) eyeL.style.transform = `translateY(${py.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(2)}, ${leftSy.toFixed(2)})`;
    if (eyeR) eyeR.style.transform = `translateY(${py.toFixed(1)}px) rotate(${(-rot).toFixed(1)}deg) scale(${sx.toFixed(2)}, ${rightSy.toFixed(2)})`;
    if (pupilL) pupilL.style.transform = `translate(${px.toFixed(1)}px, ${(py * 0.4).toFixed(1)}px) scale(${ps.toFixed(2)})`;
    if (pupilR) pupilR.style.transform = `translate(${px.toFixed(1)}px, ${(py * 0.4).toFixed(1)}px) scale(${ps.toFixed(2)})`;
  }
  applyExpression(0);
  setInterval(() => {
    expressionIndex = (expressionIndex + 1) % expressionNames.length;
    applyExpression(expressionIndex);
  }, 2400);

  /* ---------- expression interaction ---------- */
  let expressionHoldUntil = 0;
  let lastScrollExpression = 0;

  function playExpression(name) {
    const index = expressionNames.indexOf(name);
    if (index < 0) return;
    expressionIndex = index;
    applyExpression(index);
    expressionHoldUntil = performance.now() + 2600;
  }

  $('#hero-visual').addEventListener('pointerenter', () => playExpression('curious'));
  $('#hero-visual').addEventListener('pointerleave', () => playExpression('neutral'));
  $('#hero-visual').addEventListener('pointerdown', () => playExpression('laughing'));
  window.addEventListener('pointerdown', () => playExpression('celebrate'));
  window.addEventListener('scroll', () => {
    const now = performance.now();
    if (now - lastScrollExpression > 1400) {
      lastScrollExpression = now;
      playExpression('surprised');
    }
  }, { passive: true });

  setInterval(() => {
    if (performance.now() < expressionHoldUntil) return;
    const idle = performance.now() - lastInteraction;
    if (idle > 15000) playExpression('sleepy');
    else if (idle > 9000) playExpression('thinking');
  }, 4200);

  $('#hero-visual').addEventListener('pointermove', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    orbX.set(nx * 16); orbY.set(ny * 14);
    eyeX.set(nx * 11); eyeY.set(ny * 9);
  });
  $('#hero-visual').addEventListener('pointerleave', () => {
    orbX.set(0); orbY.set(0); eyeX.set(0); eyeY.set(0);
  });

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
  }

  function closeModal() {
    modalOpen = false;
    modalX.set(0); modalY.set(26); modalScale.set(0.92); modalRot.set(0);
    shell.classList.remove('open');
    shell.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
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

  function stepParticles() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      // gravity + air drag: a real projectile arc
      p.vy += 0.028;
      p.vx *= 0.988;
      p.vy *= 0.988;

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
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(91,108,255,${(p.alpha * fade * 0.55).toFixed(3)})`;
      ctx.fill();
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

    // orb breathing + pointer tilt
    if (orbWrap) {
      const breathe = Math.sin(t * 1.1) * 6;
      const wobble = now < dizzyUntil ? Math.sin(t * 16) * 4.5 : 0;
      orbWrap.style.transform = `translate3d(${orbX.step().toFixed(2)}px, ${(orbY.step() + breathe).toFixed(2)}px, 0) rotate(${(orbX.value * 0.35 + wobble).toFixed(2)}deg)`;
    }
    const happyEyes = $('.happy-eyes');
    if (happyEyes) happyEyes.style.transform = `translate(${(eyeX.value * 1.4).toFixed(2)}px, ${(eyeY.value * 0.9).toFixed(2)}px)`;
    if (eyes) {
      const eyeS = eyeScale.step();
      const eyeB = blink.step();
      eyes.style.transform = `translate(${(eyeX.step() * 1.6).toFixed(2)}px, ${(eyeY.step() * 1.2).toFixed(2)}px) scale(${eyeS.toFixed(3)}, ${(eyeS * eyeB).toFixed(3)})`;
    }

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
