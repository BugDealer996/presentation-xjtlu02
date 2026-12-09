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

  const HOWTOS = {
    "AI Save Resources": { zh: ["在浏览器扩展商店安装后启用插件，打开任意 AI 聊天网站（如 ChatGPT、Claude 等）。","在同一对话里正常提问或上传文件。","当新内容与之前的文本/文件相似度达到 90% 以上时，插件会先弹出确认框，问你是否仍要发送。","点“继续”才会真正发送；点“取消”就拦下这次重复，额度不会被浪费。","所有相似度判断都在浏览器本地完成，不调用任何 API；只比较当前对话，本地历史最多保留 100 条。"], en: ["Install and enable the extension, then open any AI chat site.","Chat or upload files as usual in the same conversation.","When new content is over 90% similar to earlier text/files, the plugin asks for confirmation before sending.","Choose Continue to send, or Cancel to block the duplicate and save credits.","All checks run locally with zero API calls, scoped to the current chat, local history capped at 100."] },
    "AI Tidy": { zh: ["安装并启用插件后，从网页、PDF 或聊天记录里复制一段文字。","粘贴到 AI 输入框的瞬间，插件自动剥离隐藏标签、重复空行、零宽字符等隐形垃圾。","只保留真正要发给模型干净纯文本，帮你省下 Token。","对 HTML 内容会安全降级为纯文本；已适配多家主流 AI 站点。","插件不保存你的原文，处理完即丢弃。"], en: ["Install and enable the plugin, then copy text from a web page, PDF or chat.","The moment you paste into an AI input, hidden tags, blank lines and zero-width characters are stripped.","Only clean plain text reaches the model, saving tokens.","HTML safely falls back to plain text; works across major AI sites.","Your original text is never stored."] },
    "FetchXML": { zh: ["安装启用后，在需要记录操作的网站上打开插件侧边栏。","插件会自动捕获你的点击、输入、表单变化和页面导航。","每个动作被规范化后，实时流入侧边栏，并以结构清晰的 XML 呈现。","密码等敏感字段会自动脱敏，不会写进 XML。","可本地优先导出 XML 文件；界面会随系统语言在中英之间切换。"], en: ["Install and enable the plugin, then open its side panel on the site you want to record.","It automatically captures clicks, typing, form changes and navigation.","Each action is normalized and streamed live into the side panel as clean XML.","Sensitive fields like passwords are masked and never written to XML.","Export the XML locally; the UI switches between Chinese and English with your system language."] },
    "Feed": { zh: ["在电脑浏览器打开 Feed 页面，会生成一张一次性二维码。","用手机扫码，即可选择文件直接传到电脑。","电脑端能实时看到传来的文件，可单独下载或打包下载。单文件最大 1 GB。","电脑互传：输入对方的 6 位收件码即可。","房间约 10 分钟无活动自动回收；关闭页面即销毁，不留痕迹。"], en: ["Open the Feed page on your computer to get a one-time QR code.","Scan it with your phone and pick files to send straight to the computer.","Files appear live on the computer; download individually or as a bundle. Max 1 GB per file.","For computer-to-computer transfers, enter the other side’s 6-digit code.","Rooms expire after ~10 minutes of inactivity and are destroyed when you close the page."] },
    "DupGuard": { zh: ["安装并启用插件后，正常下载文件，插件会自动记录每次下载的名字和大小。","当再次下载同名同大小的文件时，会先弹出确认框。","点“取消”就阻止这次下载；点“继续”才保存，并沿用原来的下载任务，不会重新请求链接。","只比对文件名和大小，会忽略浏览器自动加的 “(1)” 之类后缀。","下载记录只存在本地，不上传。"], en: ["Install and enable the plugin, then download files as usual; it records each name and size.","When the same name and size is downloaded again, a confirmation pops up.","Cancel blocks the download; Continue saves it and reuses the original task without re-requesting the link.","It compares only name and size, ignoring browser-added suffixes like “(1)”.","Download records stay local and are never uploaded."] },
  };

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
  let spinCharge = 0;                 // 累计移动/旋转时长 (ms)
  const SPIN_MS = 2000;               // 持续高速甩动 2 秒才头晕（正常浏览不触发）
  let dizzyUntil = 0;                 // 头晕结束时刻
  let shakeUntil = 0;                 // 甩头结束时刻
  let wakingUntil = 0;                // 苏醒结束时刻
  /* 庆祝转圈：整颗球绕垂直轴旋转，眼睛随球转到侧面/背面（参考 GrokBot celebrate）。
     纯 CSS transform，不改动球体/眼睛结构，不产生 3D 凸出。 */
  const CELEBRATE_SPIN_MS = 3000;     // 转 2 圈的总时长
  let celebrateSpinFrom = 0;          // 起始时刻，0 = 未旋转
  function startCelebrateSpin() {
    if (typeof reduced !== 'undefined' && reduced) return;
    celebrateSpinFrom = performance.now();
    if (orbWrap) orbWrap.dataset.spinning = 'true';
  }

  /* ---------- 真 3D 球渲染（Canvas 2D 球面投影） ----------
     球是球对称的，轮廓任何角度都是正圆，所以永远不会变成扁纸片；
     眼睛/白瞳作为球面贴图，绕垂直轴按经度旋转，转到侧面自然收窄，
     转到背面（z<=0）被球体本身遮挡而不绘制，转回来再出现。
     光源固定 → 高光不随球转，真实体现"球在转、光没动"。 */
  const cvs3d = document.getElementById('orb-3d-canvas');
  const ctx3d = cvs3d ? cvs3d.getContext('2d') : null;
  /* 庆祝旋转中的表情编排（GrokBot 风格，随球旋转平滑过渡）：
     笑眼 → 惊喜睁大眼(带白瞳) → 眨眼(向上弯弧) → 单眼 wink → 笑眼收尾。
     时机对准眼睛真正朝向观察者的窗口；钟形函数保证切换平滑无跳变。 */
  const bellExpr = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
  function celebrateExpr(sp) {
    return {
      blink:    Math.min(1, bellExpr(sp, 0.08, 0.020) + bellExpr(sp, 0.54, 0.020)),
      winkL:    bellExpr(sp, 0.62, 0.024),
      surprise: bellExpr(sp, 0.45, 0.030)
    };
  }
  function smileEyePath(ctx, ex, eyeY, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(ex - rx * 0.82, eyeY + ry * 0.58);
    ctx.bezierCurveTo(ex - rx * 1.02, eyeY + ry * 0.50, ex - rx * 1.05, eyeY - ry * 0.30, ex - rx * 0.72, eyeY - ry * 0.78);
    ctx.bezierCurveTo(ex - rx * 0.48, eyeY - ry * 1.18, ex + rx * 0.48, eyeY - ry * 1.18, ex + rx * 0.72, eyeY - ry * 0.78);
    ctx.bezierCurveTo(ex + rx * 1.05, eyeY - ry * 0.30, ex + rx * 1.02, eyeY + ry * 0.50, ex + rx * 0.82, eyeY + ry * 0.58);
    ctx.bezierCurveTo(ex + rx * 0.60, eyeY + ry * 0.66, ex + rx * 0.24, eyeY + ry * 0.60, ex + rx * 0.11, eyeY + ry * 0.24);
    ctx.bezierCurveTo(ex + rx * 0.07, eyeY - ry * 0.40, ex - rx * 0.07, eyeY - ry * 0.40, ex - rx * 0.11, eyeY + ry * 0.24);
    ctx.bezierCurveTo(ex - rx * 0.24, eyeY + ry * 0.60, ex - rx * 0.60, eyeY + ry * 0.66, ex - rx * 0.82, eyeY + ry * 0.58);
    ctx.closePath();
  }
  function drawOrb3D(sp) {
    if (!ctx3d || !cvs3d) return;
    const W = cvs3d.width, H = cvs3d.height;
    const cx = W / 2, cy = H / 2;
    const R = W * 0.376;                    // 158/420 ≈ 0.376，匹配 SVG 球半径
    ctx3d.clearRect(0, 0, W, H);
    const theta = sp * 720 * Math.PI / 180; // 与 CSS 旋转同角度

    // 1) 球体本体：固定光源的球面渐变（左上高光 → 右下渐暗 → 边缘冷灰）
    const body = ctx3d.createRadialGradient(
      cx - R * 0.34, cy - R * 0.36, R * 0.06,
      cx + R * 0.06, cy + R * 0.10, R * 1.18
    );
    body.addColorStop(0.00, '#ffffff');
    body.addColorStop(0.34, '#fbfcfe');
    body.addColorStop(0.62, '#eef2f9');
    body.addColorStop(0.84, '#dde4f1');
    body.addColorStop(1.00, '#c6d0e3');
    ctx3d.save();
    ctx3d.beginPath(); ctx3d.arc(cx, cy, R, 0, Math.PI * 2);
    ctx3d.fillStyle = body; ctx3d.fill();

    // 球体裁剪：眼睛、明暗都限制在球内
    ctx3d.clip();

    // 2) 球面明暗带：模拟球体绕轴转时的体积阴影（固定光，不动）
    const shade = ctx3d.createLinearGradient(cx - R, cy, cx + R, cy);
    shade.addColorStop(0, 'rgba(150,166,196,0.05)');
    shade.addColorStop(0.5, 'rgba(255,255,255,0)');
    shade.addColorStop(1, 'rgba(120,140,180,0.20)');
    ctx3d.fillStyle = shade; ctx3d.fillRect(cx - R, cy - R, R * 2, R * 2);

    // 3) 眼睛：GrokBot celebrate 表情编排，作为球面贴图随球旋转收窄/背面剔除。
    //    笑眼(向上弯) → 惊喜睁大眼(白瞳) → 眨眼(向上弯弧) → 单眼 wink → 笑眼收尾。
    const expr = celebrateExpr(sp);
    const lat = -0.20;                       // 眼睛中心偏上（贴近原 SVG cy=170 的位置）
    const lon0 = [ -0.32, 0.32 ];            // 左右眼基础经度（弧度）
    const eyeRxBase = R * 0.165;             // 笑眼横半径（更接近参考图的饱满比例）
    const eyeRyBase = R * 0.165;             // 笑眼纵半径（拱高）
    const eyeY = cy + R * Math.sin(lat);
    for (let i = 0; i < 2; i++) {
      const lon = lon0[i] + theta;
      const cosLon = Math.cos(lon), sinLon = Math.sin(lon);
      const z = cosLon * Math.cos(lat);      // 深度：>0 朝观察者
      if (z <= 0.02) continue;               // 转到背面 → 被球遮挡，不画
      // 球面点到屏幕：x = cx + R·cos(lat)·sin(lon)
      const ex = cx + R * Math.cos(lat) * sinLon;
      // 靠近边缘时眼睛横向收窄（球面压缩），纵向略收缩模拟透视
      const rx = Math.max(1.0, eyeRxBase * Math.abs(cosLon));
      const ry = eyeRyBase * (0.76 + 0.24 * z);
      const wink = i === 0 ? expr.winkL : 0; // 只对左眼做 wink
      const blink = Math.min(1, expr.blink + wink);
      const surp = expr.surprise * (1 - blink);
      const aSmile = (1 - blink) * (1 - surp);
      const aBlk = blink, aSurp = surp;
      // 黑眼渐变（保持 BugBot 黑眼设定）
      const eg = ctx3d.createLinearGradient(ex, eyeY - ry * 1.2, ex, eyeY + ry * 0.7);
      eg.addColorStop(0, '#2b3449');
      eg.addColorStop(0.55, '#171e2d');
      eg.addColorStop(1, '#090d16');
      // 笑眼：饱满圆拱顶 + 窄深尖凹口 + 圆钝脚
      if (aSmile > 0.01) {
        ctx3d.save(); ctx3d.globalAlpha = aSmile;
        smileEyePath(ctx3d, ex, eyeY, rx, ry);
        ctx3d.fillStyle = eg; ctx3d.fill(); ctx3d.restore();
      }
      // 眨眼：向上弯的粗弧（不是横线）
      if (aBlk > 0.01) {
        ctx3d.save(); ctx3d.globalAlpha = aBlk;
        ctx3d.beginPath();
        ctx3d.moveTo(ex - rx * 0.88, eyeY + ry * 0.16);
        ctx3d.quadraticCurveTo(ex, eyeY - ry * 0.62, ex + rx * 0.88, eyeY + ry * 0.16);
        ctx3d.lineWidth = ry * 0.34; ctx3d.lineCap = 'round'; ctx3d.strokeStyle = eg; ctx3d.stroke();
        ctx3d.restore();
      }
      // 惊喜：竖圆眼 + 白瞳
      if (aSurp > 0.01) {
        ctx3d.save(); ctx3d.globalAlpha = aSurp;
        ctx3d.beginPath(); ctx3d.ellipse(ex, eyeY, rx * 0.92, ry * 1.16, 0, 0, Math.PI * 2);
        ctx3d.fillStyle = eg; ctx3d.fill();
        ctx3d.beginPath(); ctx3d.ellipse(ex, eyeY + ry * 0.10, Math.max(0.9, rx * 0.24), ry * 0.52, 0, 0, Math.PI * 2);
        ctx3d.fillStyle = '#ffffff'; ctx3d.fill(); ctx3d.restore();
      }
    }
    ctx3d.restore();

    // 4) 球面高光点（固定，不随球转 —— 体现球在转、光没动）
    const gl = ctx3d.createRadialGradient(
      cx - R * 0.42, cy - R * 0.46, 0,
      cx - R * 0.42, cy - R * 0.46, R * 0.5
    );
    gl.addColorStop(0, 'rgba(255,255,255,0.92)');
    gl.addColorStop(0.45, 'rgba(255,255,255,0.28)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx3d.save();
    ctx3d.beginPath(); ctx3d.arc(cx, cy, R, 0, Math.PI * 2); ctx3d.clip();
    ctx3d.fillStyle = gl; ctx3d.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx3d.restore();
  }
  const DIZZY_MS = 2200;              // blocked 难受表情持续
  const SHAKE_MS = 900;               // 甩头特效持续
  const WAKING_MS = 1600;             // waking 苏醒 → idle（与原版一致）
  let lastInteraction = performance.now();
  function markInteraction() { lastInteraction = performance.now(); }

  function enterDizzy(now) {
    spinCharge = 0;
    blink = null;                     // 取消正在进行的眨眼，避免干扰闭眼
    dizzyUntil = now + DIZZY_MS;
    shakeUntil = 0;
    wakingUntil = 0;
    if (orbWrap) orbWrap.dataset.mood = 'dizzy';
    // GrokBot 序列：blocked 难受前奏 → 双眼紧闭 → shake 甩头 → waking 苏醒
    playExpression('blocked', 420);
    setTimeout(() => {
      if (orbWrap && orbWrap.dataset.mood === 'dizzy') playExpression('dizzy', DIZZY_MS - 420);
    }, 420);
  }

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

    // 只有「高速甩动」才头晕：速度阈值排除正常移动，必须持续 2 秒。
    // 正常浏览鼠标 < 300px/s，快速甩动/画圈 > 450px/s，用 0.45px/ms 区分。
    // 一慢下来就快速放电，避免断断续续的小移动累积成头晕。
    const inDizzyCycle = orbWrap && /^(dizzy|shake|waking)$/.test(orbWrap.dataset.mood);
    if (speed > 0.45 && !inDizzyCycle) {
      spinCharge = Math.min(SPIN_MS, spinCharge + dt);
      if (spinCharge >= SPIN_MS) enterDizzy(now);
    } else if (!inDizzyCycle) {
      spinCharge = Math.max(0, spinCharge - dt * 0.9);   // 慢下来快速消退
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
    clip: $('#eye-clip-ell-l'),
    white: $('#pupil-white-l')
  };
  const eR = {
    look: $('.eye-r .eye-look'),
    pupil: $('#pupil-r'),
    ball: $('#eyeball-r'),
    rim: $('#eye-rim-r'),
    clip: $('#eye-clip-ell-r'),
    white: $('#pupil-white-r')
  };

  const OPEN_RY = 38;                       // 完全睁眼时眼白半高
  const openL = new Spring(1, 0.16, 0.66);  // 每只眼开合度 0..1.25
  const openR = new Spring(1, 0.16, 0.66);
  const gazeX = new Spring(0, 0.2, 0.66);   // 瞳孔水平位移（相对眼白中心）
  const gazeY = new Spring(0, 0.2, 0.66);
  const pupilScale = new Spring(1, 0.14, 0.72);
  const tilt = new Spring(0, 0.12, 0.78);
  const eyeShiftY = new Spring(0, 0.12, 0.78);

  /* ---------- GrokBot 眨眼引擎 ----------
     真实参数（grok-recipes.json）：durations.blink=0.26s，
     blinkClose=0.0708s，blinkHold=0.0333s，blinkOvershoot=1.06。
     闭眼有加速度、睁眼过冲 6% 再回弹——「肉感」就来自这个 overshoot。
     double=true 时 95ms 后再眨一次（GrokBot 常见的双眨）。 */
  const BLINK_CLOSE = 71, BLINK_HOLD = 33, BLINK_OPEN = 156, BLINK_OVER = 1.06;
  const BLINK_TOTAL = BLINK_CLOSE + BLINK_HOLD + BLINK_OPEN;
  const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
  let blink = null;  // { nextStart, baseL, baseR, double, second }

  function startBlink(double = false) {
    if (blink) return false;
    blink = {
      nextStart: performance.now(),
      baseL: openL.target, baseR: openR.target,
      double, second: false
    };
    return true;
  }

  // 返回本帧的开合系数 f（0=闭, 1=睁, >1=过冲）；null 表示眨眼结束
  function stepBlink(now) {
    if (now < blink.nextStart) return 1;                 // 双眨之间的间隙，眼保持睁开
    const el = now - blink.nextStart;
    let f;
    if (el < BLINK_CLOSE) {
      const p = el / BLINK_CLOSE;
      f = 1 - p * p * (3 - 2 * p);                        // 平滑加速闭合
    } else if (el < BLINK_CLOSE + BLINK_HOLD) {
      f = 0;                                              // 闭眼停留
    } else if (el < BLINK_TOTAL) {
      const p = (el - BLINK_CLOSE - BLINK_HOLD) / BLINK_OPEN;
      // ease-out + 正弦过冲，峰值约 1.05–1.06 再回落到 1
      f = easeOutCubic(p) + Math.sin(p * Math.PI) * (BLINK_OVER - 1) * 1.6;
    } else {
      if (blink.double && !blink.second) {
        blink.second = true;
        blink.nextStart = now + 95;
        blink.baseL = openL.target; blink.baseR = openR.target;
        return 1;
      }
      blink = null;
      return null;
    }
    return f;
  }

  /* ---------- 53 states: eye-only expressions ----------
     来自 grok-recipes.json 的 53 个真实状态。9 种基础 face
     (neutral/happy/surprised/inspecting/sad/sleepy/squinted/calm/confused)
     组合出每个状态固定的眼神——不是随机循环，而是状态→眼神的固定映射。
     格式 = [开合L, 开合R, 瞳X, 瞳Y, 瞳缩放, 倾斜, 眼位Y] */
  const EXPR = {
    /* lifecycle 17 */
    idle:          [1,    1,    0,    0,   1,    0,   0],
    listening:     [0.96, 0.96, 0,    0,   1.05, 0,   0],
    thinking:      [0.75, 0.75, 4,   -3,   1,    0,  -1],
    streaming:     [1,    1,    3,   -1,   1,    0,   0],
    searching:     [1.12, 1.12,-5,    0,   1,    0,   0],
    reading:       [0.82, 0.82, 2,    4,   0.95, 0,   2],
    working:       [0.12, 0.12, 0,    0,   0.9,  0,   0],
    coding:        [0.7,  0.7,  4,    2,   1,    0,   1],
    running:       [1.25, 1.25, 0,    0,   0.8,  0,   0],
    computing:     [1.15, 1.15, 0,   -2,   0.85, 8,   0],
    controlling:   [0.55, 0.55, 0,    0,   0.85, 0,   0],
    waiting:       [0.9,  0.9,  0,    1,   1,    0,   1],
    blocked:       [0.3,  0.3,  0,    2,   0.95,-6,   2],
    /* 头晕：双眼紧闭（GrokBot blocked/confused 闭眼），白点由 CSS 隐藏 */
    dizzy:         [0.05, 0.05, 0,    0,   1,    0,   0],
    finished:      [0.34, 0.34, 0,   -1,   1.1,  0,  -1],
    failed:        [0.6,  0.6,  0,    4,   0.85, 0,   3],
    sleeping:      [0.14, 0.14, 0,    2,   0.9,  0,   2],
    waking:        [1.3,  1.3,  0,   -2,   0.66, 0,  -1],
    /* reaction 17 */
    happy:         [0.34, 0.34, 0,   -1,   1.1,  0,  -1],
    excited:       [1.15, 1.15, 0,   -2,   1.18, 0,  -1],
    laughing:      [0.24, 0.24, 0,   -1,   1.15, 0,   0],
    proud:         [0.78, 0.78,-2,   -2,   1.05,-3,   0],
    curious:       [1.12, 1.12, 3,    2,   1,    2,   0],
    playful:       [0.9,  0.9, -5,   -2,   1.1, -4,   0],
    shy:           [0.7,  0.7, -3,    3,   0.95, 0,   2],
    surprised:     [1.28, 1.28, 0,    0,   0.66, 0,   0],
    suspicious:    [0.5,  0.5,  5,   -1,   0.9, -6,   0],
    angry:         [0.44, 0.44, 0,    2,   0.92,-5,   1],
    confused:      [0.92, 0.92, 4,   -3,   1,    4,   0],
    sad:           [0.7,  0.7,  0,    4,   0.9,  0,   3],
    drowsy:        [0.24, 0.24, 0,    3,   0.95, 0,   2],
    bored:         [0.2,  0.2,  0,    2,   0.9,  0,   2],
    scared:        [1.25, 1.25,-4,   -3,   0.68, 0,  -1],
    celebrate:     [0.3,  0.3,  0,   -2,   1.15, 0,  -1],
    approving:     [0.85, 0.85, 0,   -1,   1.05, 0,   0],
    /* morph 13 */
    orbit:         [1,    1,    8,   -6,   1,    0,   0],
    radar:         [1,    1,   -9,    5,   1,    0,   0],
    progress:      [0.85, 0.85, 6,    6,   1,    0,   1],
    spawning:      [1.2,  1.2,  0,   -3,   0.72, 0,  -1],
    loading:       [0.9,  0.9,  7,   -6,   0.95, 0,   0],
    dictating:     [0.82, 0.82, 0,   -4,   1.02, 0,  -1],
    sending:       [1,    1,   11,    0,   1,    0,   0],
    receiving:     [1,    1,  -11,    0,   1,    0,   0],
    uploading:     [0.9,  0.9,  9,   -7,   0.95, 3,  -1],
    writing:       [0.88, 0.88, 5,    5,   1,    0,   1],
    alerting:      [1.25, 1.25, 0,    0,   0.7,  0,   0],
    bouncing:      [1.1,  1.1,  0,   -3,   1.1,  0,  -2],
    'powering-down':[0.12,0.12, 0,    2,   0.9,  0,   2],
    /* product 3 + brand 3 */
    humming:       [0.95, 0.95, 0,    0,   1.05, 0,   0],
    notifying:     [1.15, 1.15, 0,   -2,   0.8,  0,  -1],
    dragging:      [1,    1,    6,    4,   1,    0,   0],
    logo:          [1,    1,    0,    0,   1,    0,   0],
    showcase:      [1.05, 1.05,-2,   -2,   1.12,-3,   0],
    turntable:     [1,    1,   10,   -5,   1,    0,   0],
    /* 甩头特效：两瞳内倾成蝴蝶结（grok 快速甩头时的样子） */
    shake:         [0.58, 0.58, 0,    0,   0.92, 18,   0]
  };

  /* 场景池：53 个状态全部有归属，按 grok 种子化洗牌轮换，同一池抽完再洗。
     工作态(reading/streaming/loading/sending/uploading…) 归阅读场景；
     困倦/关机(sleeping/powering-down/angry/failed) 归久不理场景；
     品牌态(logo/showcase/turntable) 归演示模式与 logo 点击；
     dragging 归弹窗拖拽；blocked 归头晕前奏；finished 归庆祝收尾。 */
  const ARRIVAL_POOL = ['happy', 'excited', 'laughing', 'humming', 'bouncing', 'spawning', 'showcase'];
  const READING_POOL = ['reading', 'working', 'coding', 'running', 'computing', 'controlling',
                        'streaming', 'progress', 'loading', 'dictating', 'sending',
                        'receiving', 'uploading', 'writing', 'notifying'];
  const IDLE_POOL = ['idle', 'listening', 'thinking', 'humming', 'curious',
                     'playful', 'proud', 'approving', 'shy', 'confused',
                     'waiting', 'searching', 'sad', 'drowsy', 'orbit', 'radar',
                     'turntable', 'showcase', 'alerting'];
  const BORED_POOL = ['sad', 'drowsy', 'bored', 'scared',
                      'angry', 'failed', 'sleeping', 'powering-down'];
  const TEASE_POOL = ['curious', 'playful', 'shy', 'suspicious', 'alerting'];
  let holdingUntil = 0;
  let scene = 'arrival';           // arrival | reading | idle

  function applyExpression(name) {
    const e = EXPR[name] || EXPR.idle;
    openL.set(e[0]); openR.set(e[1]);
    gazeX.set(e[2]); gazeY.set(e[3]);
    pupilScale.set(e[4]); tilt.set(e[5]); eyeShiftY.set(e[6]);
  }
  applyExpression('happy');        // 刚进来：开心

  /* 种子化洗牌：同一池抽完再洗，随机相位起播，待机永不重复 */
  let seed = (Date.now() ^ 0x9e3779b9) >>> 0;
  function rand01() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand01() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const decks = {};
  function drawFrom(pool, key) {
    if (!decks[key] || !decks[key].length) decks[key] = shuffle(pool);
    return decks[key].pop();
  }

  /* 场景驱动轮换：不同场景用不同状态池，而非全局顺序循环 */
  setInterval(() => {
    const now = performance.now();
    if (now < holdingUntil) return;
    if (orbWrap && /^(bored|dizzy|shake|waking|celebrate)$/.test(orbWrap.dataset.mood)) return;
    if (scene === 'reading' && !document.body.classList.contains('modal-open')) return;
    if (scene !== 'reading' && document.body.classList.contains('modal-open')) return;
    if (scene === 'reading') {
      applyExpression(drawFrom(READING_POOL, 'reading'));
      holdingUntil = now + 2600 + rand01() * 1800;
    } else if (scene === 'arrival') {
      applyExpression(drawFrom(ARRIVAL_POOL, 'arrival'));
      holdingUntil = now + 2400 + rand01() * 1400;
    } else {
      applyExpression(drawFrom(IDLE_POOL, 'idle'));
      holdingUntil = now + 2800 + rand01() * 2600;
    }
  }, 900);

  function playExpression(name, hold = 2600) {
    applyExpression(name);
    holdingUntil = performance.now() + hold;
  }

  /* ---------- BugBot mood: happy on arrival, celebrates on play,
        dizzy after sustained spin, bored (sticky) when ignored ---------- */
  function setMood(name) { if (orbWrap) orbWrap.dataset.mood = name; }
  setMood('happy');

  /* 高优先级动画序列占用中：头晕→甩头→苏醒、庆祝、阅读。
     这些序列一旦开始，不能被「好奇/开心/逗弄」等普通交互打断。
     集中判定，避免每个入口各写一份排除列表而漏掉某个状态。 */
  function isSequenceLocked() {
    if (!orbWrap) return false;
    return /^(dizzy|shake|waking|celebrate|reading|bored)$/.test(orbWrap.dataset.mood);
  }

  $('#hero-visual').addEventListener('pointerenter', () => {
    if (isSequenceLocked()) return;
    playExpression('curious', 2200);    // 走近：好奇
    scene = 'idle';
  });
  $('#hero-visual').addEventListener('pointerdown', () => {
    if (isSequenceLocked()) return;
    playExpression(Math.random() > 0.5 ? 'excited' : 'proud', 2600);  // excited / proud
    lastInteraction = performance.now();
    setMood('happy');
  });
  window.addEventListener('pointerdown', () => {
    lastInteraction = performance.now();
    if (orbWrap && orbWrap.dataset.mood === 'bored') {
      setMood('waking');
      wakingUntil = performance.now() + WAKING_MS;
      playExpression('waking', WAKING_MS);   // 唤醒：苏醒表情 → idle
      scene = 'idle';
    }
  });
  /* FLIP 补间：dock 切换（fixed↔absolute）时让 BugBot 平滑「收回/飞出」而非瞬跳 */
  const dockAnim = { active: false, t0: 0, dx: 0, dy: 0, ds: 1, dur: 720 };
  function setDock(next) {
    if (!orbWrap || orbWrap.dataset.docked === next) return;
    const first = orbWrap.getBoundingClientRect();
    orbWrap.dataset.docked = next;
    const hv = $('#hero-visual');
    if (hv) hv.style.perspective = next === 'true' ? 'none' : '';
    // hero 是层叠上下文(z-index:2)，停靠时提升它让 BugBot 浮在卡片之上
    const hero = $('#overview');
    if (hero) hero.style.zIndex = next === 'true' ? '10' : '';
    const last = orbWrap.getBoundingClientRect();
    // 位置与尺寸差值：让新状态从旧状态的位置/大小「长出来」
    dockAnim.dx = first.left - last.left;
    dockAnim.dy = first.top - last.top;
    dockAnim.ds = last.width ? first.width / last.width : 1;
    dockAnim.t0 = performance.now();
    dockAnim.active = true;
  }

  window.addEventListener('scroll', () => {
    lastInteraction = performance.now();
    if (orbWrap && orbWrap.dataset.mood === 'bored') { setMood('happy'); playExpression('surprised', 2000); }
    // scroll down -> BugBot shrinks and docks on the bottom-right
    if (orbWrap) {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setDock(y > 260 ? 'true' : 'false');
    }
  }, { passive: true });

  /* 刷新恢复滚动位置后，浏览器不会重新触发 scroll，需按当前 scrollY 直接
     落位（不走 FLIP 飞入动画），否则 BugBot 会停留在错误的绝对位置而看不见。 */
  (function initDockFromScroll() {
    if (!orbWrap) return;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const want = y > 260 ? 'true' : 'false';
    orbWrap.dataset.docked = want;                 // 直接落位，不触发补间
    const hv = $('#hero-visual');
    if (hv) hv.style.perspective = want === 'true' ? 'none' : '';
    const hero = $('#overview');
    if (hero) hero.style.zIndex = want === 'true' ? '10' : '';
  })();

  /* 状态机：头晕→甩头→苏醒→idle；太久不理→无聊组(含生气/困倦/关机) */
  setInterval(() => {
    if (!orbWrap) return;
    const mood = orbWrap.dataset.mood;
    if (mood === 'reading') return;
    const now = performance.now();

    // 头晕结束 → shake 甩头（蝴蝶结眼 + 剧烈摆头）→ waking 苏醒 → idle
    if (mood === 'dizzy' && now >= dizzyUntil) {
      setMood('shake');
      shakeUntil = now + SHAKE_MS;
      playExpression('shake', SHAKE_MS);
      return;
    }
    if (mood === 'shake') {
      if (now >= shakeUntil) {
        setMood('waking');
        wakingUntil = now + WAKING_MS;
        playExpression('waking', WAKING_MS);
        scene = 'idle';
      }
      return;
    }
    if (mood === 'waking') {
      if (now >= wakingUntil && now - lastInteraction > 12000) {
        setMood('bored');
        playExpression(drawFrom(BORED_POOL, 'bored'), 1e9);
      } else if (now >= wakingUntil) {
        setMood('happy');
        holdingUntil = now + 600;
      }
      return;
    }
    if (now < dizzyUntil) return;

    // 太久不理 (>12s) → sad/drowsy/bored/scared，保持
    if (now - lastInteraction > 12000) {
      if (mood !== 'bored') {
        setMood('bored');
        playExpression(drawFrom(BORED_POOL, 'bored'), 1e9);
      }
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

  /* pointer playing near BugBot -> curious / playful / shy / suspicious / alerting */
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
    if (isSequenceLocked()) return;                  // 序列动画进行中，禁止插入逗弄
    const r = orbWrap.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(hover.x - cx, hover.y - cy) > r.width * 0.9) return;
    hoverCurious = true;
    lastInteraction = now;
    setMood('happy');
    playExpression(drawFrom(TEASE_POOL, 'tease'), 1700);  // 逗他：好奇/顽皮/害羞
    // curious 双眨：GrokBot 逗弄时的经典双眨，瞳孔仍锁定指针
    startBlink(true);
  }, 220);

  /* natural blinks: 5-15s interval when ignored */
  function scheduleBlink() {
    setTimeout(() => {
      // while reading, the dedicated reading-blink timer handles blinks
      if (!(document.body.classList.contains('modal-open'))) startBlink(Math.random() < 0.22);  // 22% 概率双眨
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
    checkAllUnlocked();   // 彩蛋③：五卡全解锁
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
    // BugBot reads along: 进入工作态组 reading/working/coding/running/computing/controlling
    if (orbWrap) orbWrap.dataset.mood = 'reading';
    scene = 'reading';
    spinCharge = 0;
    playExpression('reading', 2400);
    checkModalToggle();   // 彩蛋⑥：快速开关弹窗
    startReadingBlink();
    // 阅读时缩小停靠到右下角，浮在弹窗之上但不挡正文
    setDock('true');
    // 弹窗(z=120)时把 hero 提到其上层，让停靠的 BugBot 真正浮在弹窗之上
    const heroEl = $('#overview');
    if (heroEl) heroEl.style.zIndex = '130';
  }

  function closeModal() {
    modalOpen = false;
    modalX.set(0); modalY.set(26); modalScale.set(0.92); modalRot.set(0);
    shell.classList.remove('open');
    shell.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    // release reading state back to idle（苏醒：mood 与表情保持一致）
    if (orbWrap) orbWrap.dataset.mood = 'waking';
    wakingUntil = performance.now() + WAKING_MS;
    scene = 'idle';
    playExpression('waking', WAKING_MS);   // 合上弹窗：苏醒一下回到 idle
    stopReadingBlink();
    // 恢复 dock 状态（未滚动时才收回，带补间）
    const scrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 260;
    setDock(scrolled ? 'true' : 'false');
    const heroEl = $('#overview');
    if (heroEl) heroEl.style.zIndex = scrolled ? '10' : '';
  }

  /* reading blink: 5-15s random, gentle single blink */
  let readingBlinkTimer = null;
  function startReadingBlink() {
    stopReadingBlink();
    const tick = () => {
      readingBlinkTimer = setTimeout(() => {
        if (!document.body.classList.contains('modal-open')) return;
        startBlink();                                  // 阅读时轻微单眨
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

      // 关键修复：不再预先打开 about:blank。那样会让新标签抢走焦点，
      // 当前页变后台后 rAF 被浏览器暂停 —— 彩带与庆祝动画根本放不出来。
      // 改为：当前页保持前台，完整播放「彩带 + 庆祝」，播完再跳转。

      const rect = orbWrap ? orbWrap.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      const ox = rect.left + rect.width / 2;
      const oy = rect.top + rect.height / 2 + 20;

      if (orbWrap) orbWrap.dataset.mood = 'celebrate';
      // 庆祝：整颗球绕垂直轴转 2 圈（参考表情库 celebrate 动效），眼睛随球旋转
      startCelebrateSpin();
      // 全程以 celebrate（happy 弯眼笑，见 GrokBot 参考图）为主，穿插得意与收尾
      playExpression('celebrate', 3400);
      setTimeout(() => playExpression('proud', 650), 1300);
      setTimeout(() => playExpression('celebrate', 800), 1950);
      setTimeout(() => playExpression('finished', 700), 2750);

      // 多波彩带铺满整个庆祝过程，让特效明显「停留」而不是一闪而过
      shootConfetti(ox, oy);
      setTimeout(() => shootConfetti(ox - 85, oy + 30), 260);
      setTimeout(() => shootConfetti(ox + 85, oy + 30), 520);
      setTimeout(() => shootConfetti(ox, oy - 25), 950);

      // 彩带播完后再跳转（新标签页，演讲主页面保留）
      // 真实鼠标点击后 3.5s 仍在 transient user activation 窗口内，window.open 会成功；
      // 但 Chrome 现在默认把延迟打开的标签放在后台，用户看不到 → 必须 tab.focus() 切到前台。
      // 万一被拦截返回 null 则回退到本窗口跳转，保证一定能看到 GitHub。
      setTimeout(() => {
        let tab = null;
        try { tab = window.open(href, '_blank'); } catch (e) { tab = null; }
        if (tab) {
          try { tab.focus(); } catch (e) {}   // 切到前台，让跳转可见
        } else {
          window.location.href = href;        // 被拦截 → 当前页跳转兜底
        }
        if (orbWrap) orbWrap.dataset.mood = 'happy';
      }, 3500);
    });
  }

  /* ---------- 六个小彩蛋（全部隐藏，不添加任何可见提示，保持极简） ----------
     ① GitHub 庆祝（上方）  ② Logo 三连点  ③ 5 张卡片全解锁
     ④ 快速连点语言开关    ⑤ Konami 秘技(↑↑↓↓←→←→)  ⑥ 连续打开/关闭弹窗
     每个彩蛋都有专属 GrokBot 状态序列 + 粒子/彩带反馈。 */
  function orbCenter() {
    const r = orbWrap ? orbWrap.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function eggCelebrate(seq, confetti = true, keepMood = false) {
    if (!keepMood && orbWrap) orbWrap.dataset.mood = 'celebrate';
    startCelebrateSpin();   // 所有庆祝彩蛋统一转圈
    seq.forEach(([name, at, hold]) => setTimeout(() => playExpression(name, hold), at));
    if (confetti && !reduced) {
      const c = orbCenter();
      shootConfetti(c.x, c.y);
      setTimeout(() => shootConfetti(c.x - 80, c.y + 30), 200);
      setTimeout(() => shootConfetti(c.x + 80, c.y + 30), 400);
    }
    if (!keepMood) setTimeout(() => { if (orbWrap) orbWrap.dataset.mood = 'happy'; }, 2100);
  }

  // ② Logo 三连点 → showcase 旋转展示 + turntable + 星光（不拦截 logo 回顶部）
  let logoClicks = 0, logoTimer = 0;
  $$('.brand-mark').forEach((mark) => {
    mark.addEventListener('click', () => {
      logoClicks++;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 900);
      if (logoClicks >= 3) {
        logoClicks = 0;
        playExpression('showcase', 700);
        setTimeout(() => playExpression('turntable', 700), 650);
        setTimeout(() => playExpression('logo', 700), 1300);
        if (!reduced) { const c = orbCenter(); burstAt(c.x, c.y, 90, 0.9); }
      }
    });
  });

  // ③ 5 张卡片全部打开过 → finished 全解锁彩蛋 + 金色粒子
  const visitedCards = new Set();
  let allUnlocked = false;
  function checkAllUnlocked() {
    if (allUnlocked) return;
    visitedCards.add(activeIndex);
    if (visitedCards.size === plugins.length) {
      allUnlocked = true;
      eggCelebrate([['excited', 0, 700], ['proud', 650, 700], ['finished', 1300, 900]], true, true);
    }
  }

  // ④ 语言开关快速连点 5 次 → confused → proud（"被你发现了"）
  let langClicks = 0, langTimer = 0;
  [$('#lang-zh'), $('#lang-en')].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      langClicks++;
      clearTimeout(langTimer);
      langTimer = setTimeout(() => { langClicks = 0; }, 1000);
      if (langClicks >= 5) {
        langClicks = 0;
        playExpression('confused', 600);
        setTimeout(() => playExpression('proud', 900), 550);
        if (!reduced) { const c = orbCenter(); burstAt(c.x, c.y, 60, 0.7); }
      }
    });
  });

  // ⑤ Konami 秘技 ↑↑↓↓←→←→ → celebrate 全套 + 满屏彩带
  const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'];
  let konamiPos = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) {
        konamiPos = 0;
        eggCelebrate([['surprised', 0, 500], ['celebrate', 450, 900], ['finished', 1300, 900]], true);
      }
    } else {
      konamiPos = e.key === KONAMI[0] ? 1 : 0;
    }
  });

  // ⑥ 弹窗快速开关 3 次 → alerting 警觉 + bouncing
  let modalToggles = 0, modalToggleTimer = 0;
  function checkModalToggle() {
    modalToggles++; clearTimeout(modalToggleTimer);
    modalToggleTimer = setTimeout(() => { modalToggles = 0; }, 1800);
    if (modalToggles >= 3) {
      modalToggles = 0;
      playExpression('alerting', 500);
      setTimeout(() => playExpression('bouncing', 700), 450);
    }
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
    playExpression('dragging', 1e9);       // 拖拽时 BugBot 跟着较劲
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
    // 松手：drag 状态收尾，回到阅读表情
    playExpression(drawFrom(READING_POOL, 'reading'), 2000);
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
        life: rand(280, 340),
        maxLife: 340,
        ambient: false,
        confetti: true,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: rand(-0.28, 0.28),
        sway: Math.random() * Math.PI * 2,
        swayV: rand(0.05, 0.12)
      });
    }
    if (particles.length > 1100) particles.splice(0, particles.length - 1100);
  }

  function stepParticles() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      // gravity + air drag: a real projectile arc
      p.vy += p.confetti ? 0.075 : 0.028;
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

    // dock 状态兜底校准：scroll 事件在快速滚动/惯性停止/刷新恢复滚动位置时
    // 可能漏派发最后一段，导致 scrollY 已到顶部但 BugBot 仍停在右下角（回不去）。
    // 每帧比对一次，不一致才纠正；setDock 内部有 early-return 不会重复触发动画。
    if (orbWrap && !modalOpen && typeof dockAnim !== 'undefined') {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const want = y > 260 ? 'true' : 'false';
      if (orbWrap.dataset.docked !== want) setDock(want);
    }

    // cursor
    if (ring && dot) {
      dot.style.transform = `translate3d(${cursorX.step()}px, ${cursorY.step()}px, 0)`;
      ring.style.transform = `translate3d(${ringX.step()}px, ${ringY.step()}px, 0)`;
    }

    // orb breathing + pointer tilt, or docked fixed on right side
    if (orbWrap) {
      const breathe = Math.sin(t * 1.1) * 6;
      // 头晕：轻微晕晃；甩头：大幅度左右甩动并随进度阻尼衰减
      let wobble = 0, shakeX = 0;
      if (now < dizzyUntil) wobble = Math.sin(t * 16) * 4.5;
      else if (orbWrap.dataset.mood === 'shake') {
        const p = clamp((shakeUntil - now) / SHAKE_MS, 0, 1);   // 1→0
        wobble = Math.sin(t * 26) * 15 * p;                     // 摆头旋转
        shakeX = Math.sin(t * 22) * 26 * p;                     // 左右位移
      }
      // 庆祝转圈：真 3D 球绕垂直轴转 2 圈，眼睛随球面转到侧面/背面
      let spinning = false;
      if (celebrateSpinFrom) {
        const sp = clamp((now - celebrateSpinFrom) / CELEBRATE_SPIN_MS, 0, 1);
        if (sp >= 1) {
          celebrateSpinFrom = 0;
          if (orbWrap) delete orbWrap.dataset.spinning;
        } else {
          const e = sp < 0.5 ? 4 * sp * sp * sp : 1 - Math.pow(-2 * sp + 2, 3) / 2;
          drawOrb3D(e);   // e 是 0→1 进度，drawOrb3D 内部换算成 720°
          spinning = true;
        }
      }
      // 3D 球旋转时不再对平面 SVG 做 rotateY（否则会看到纸片翻转）；
      // orb 容器只保留位移/呼吸/wobble，球体立体感由 canvas 提供。
      const spin = '';
      // FLIP 补间：dock 切换时从旧位置/尺寸平滑过渡（ease-out）
      let ax = 0, ay = 0, asc = 1;
      if (dockAnim.active) {
        const p = clamp((now - dockAnim.t0) / dockAnim.dur, 0, 1);
        const e = 1 - Math.pow(1 - p, 3);
        ax = dockAnim.dx * (1 - e);
        ay = dockAnim.dy * (1 - e);
        asc = 1 + (dockAnim.ds - 1) * (1 - e);
        if (p >= 1) dockAnim.active = false;
      }
      if (orbWrap.dataset.docked === 'true') {
        const dockY = Math.sin(t * 1.3) * 5;
        orbWrap.style.transform = `translate3d(${(shakeX + ax).toFixed(2)}px, ${(dockY + ay).toFixed(2)}px, 0) ${spin}rotate(${wobble.toFixed(2)}deg) scale(${asc.toFixed(3)})`;
      } else {
        orbWrap.style.transform = `translate3d(${(orbX.step() + shakeX + ax).toFixed(2)}px, ${(orbY.step() + breathe + ay).toFixed(2)}px, 0) ${spin}rotate(${(orbX.value * 0.35 + wobble).toFixed(2)}deg) scale(${asc.toFixed(3)})`;
      }
    }
    // BugBot eyes: GrokBot 眨眼引擎接管开合；瞳孔只平移、永不被压扁
    {
      let ol, orr;
      if (blink) {
        const f = stepBlink(now);
        if (f == null) {
          ol = clamp(openL.step(), 0.04, 1.3); orr = clamp(openR.step(), 0.04, 1.3);
        } else {
          ol = clamp(blink.baseL * f, 0.04, 1.4); orr = clamp(blink.baseR * f, 0.04, 1.4);
          openL.value = ol; openR.value = orr;   // 与 spring 同步，结束时不跳变
        }
      } else {
        ol = clamp(openL.step(), 0.04, 1.3); orr = clamp(openR.step(), 0.04, 1.3);
      }
      const ryL = OPEN_RY * ol;
      const ryR = OPEN_RY * orr;
      eL.ball.setAttribute('ry', ryL.toFixed(2));
      eL.rim.setAttribute('ry', ryL.toFixed(2));
      eL.clip.setAttribute('ry', ryL.toFixed(2));
      // 白瞳保持固定大小，只由 clipPath 裁切，绝不跟着眼睛缩小
      eR.ball.setAttribute('ry', ryR.toFixed(2));
      eR.rim.setAttribute('ry', ryR.toFixed(2));
      eR.clip.setAttribute('ry', ryR.toFixed(2));

      const ps = clamp(pupilScale.step(), 0.6, 1.35);
      const tx = tilt.step();
      const sy = eyeShiftY.step();

      // pointer gaze only when near BugBot; expression gaze takes over when far
      const exprWeight = 1 - gazeProximity;
      // 细微眼球漂移：GrokBot idle 永不静止的生命感（仅在表情接管时生效）
      const driftX = (Math.sin(t * 0.83) * 0.5 + Math.sin(t * 1.71) * 0.28) * exprWeight;
      const driftY = (Math.cos(t * 0.71) * 0.42 + Math.cos(t * 1.33) * 0.22) * exprWeight;
      const gx = clamp(gazeX.value, -12, 12) * exprWeight + followX.step() + driftX;
      const gy = clamp(gazeY.value, -12, 12) * exprWeight + followY.step() + driftY;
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

  /* 品牌 logo 回顶部：平滑滚上去，让 BugBot 顺势收回 hero 原位 */
  const brandLink = $('.brand[href="#top"]');
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (reduced) { window.scrollTo(0, 0); return; }
      const startY = window.scrollY || document.documentElement.scrollTop || 0;
      if (startY <= 0) return;
      const t0 = performance.now();
      const dur = clamp(680 + startY * 0.35, 680, 1400);   // 距离越远越久
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);                // ease-out cubic
        window.scrollTo(0, startY * (1 - ease));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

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

  /* ============================================================
     BugBot 对话气泡 —— 只聊本站 5 个工具
     API: Vercel serverless (DeepSeek)，Key 仅在服务端环境变量。
     ============================================================ */
  (function initBugBotChat() {
    // Vercel Serverless (DeepSeek)。Key 只在服务端环境变量，前端不含任何密钥。
    // 若端点不可达，会在超时后无缝回落到本地知识兜底，对话始终可用。
    const CHAT_API = 'https://bugbot-api.vercel.app/api/chat';
    const shell = $('#chat-shell');
    const messagesEl = $('#chat-messages');
    const statusEl = $('#chat-status');
    const statusText = $('#chat-status-text');
    const focusEl = $('#chat-focus');
    const quickEl = $('#chat-quick');
    const form = $('#chat-form');
    const input = $('#chat-input');
    const closeBtn = $('#chat-close');
    if (!shell || !messagesEl) return;

    let chatOpen = false;
    let chatHistory = [];
    let chatBusy = false;
    let lastToolIndex = 0;   // 最近看过的卡片，作为无弹窗时的默认上下文

    const WELCOME = {
      zh: '嗨～我是 BugBot！我只认识这里 5 个小工具哦。想问哪个怎么用、怎么装？点一下下面的问题，或者直接打字问我呀～',
      en: 'Hi~ I am BugBot! I only know the 5 little tools here. Want to know how to use or install one? Tap a question below or just type~'
    };
    const QUICK = {
      zh: ['怎么用？', '怎么安装？', '有哪些功能？', '适合什么场景？'],
      en: ['How to use?', 'How to install?', 'What features?', 'Best for what?']
    };
    const FOCUS_LABEL = {
      zh: '正在聊：', en: 'Talking about: '
    };
    const THINK_TEXT = { zh: '让我想想…', en: 'Let me think…' };
    const TYPE_TEXT  = { zh: '正在回答…', en: 'Replying…' };
    const ERR_TEXT   = {
      zh: '呜，我这边网络开小差了～不过我还是知道一点的：',
      en: 'Oops, my connection hiccuped~ but I still know a bit:'
    };

    function currentPlugin() {
      // 弹窗打开时优先当前卡片；否则用最近看过的卡片
      return plugins[modalOpen ? activeIndex : lastToolIndex] || null;
    }

    function setTalkState(state) {
      if (orbWrap) {
        if (state) orbWrap.dataset.talk = state;
        else delete orbWrap.dataset.talk;
      }
    }

    function setStatus(state, text) {
      if (state) { statusEl.classList.add('show'); statusText.textContent = text || ''; }
      else { statusEl.classList.remove('show'); statusText.textContent = ''; }
      setTalkState(state);
    }

    function addMsg(text, who) {
      const el = document.createElement('div');
      el.className = 'chat-msg ' + (who || 'bot');
      el.textContent = text;
      messagesEl.appendChild(el);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return el;
    }

    function updateWelcome() {
      const first = messagesEl.querySelector('#chat-welcome');
      if (first) first.textContent = WELCOME[lang];
      renderQuick();
      updateFocus();
    }

    function updateFocus() {
      const p = currentPlugin();
      focusEl.textContent = p ? FOCUS_LABEL[lang] + p.name : '';
    }

    function renderQuick() {
      quickEl.innerHTML = '';
      QUICK[lang].forEach((q) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = q;
        b.addEventListener('click', () => send(q));
        quickEl.appendChild(b);
      });
    }

    function openChat() {
      // 阅读弹窗时允许打开对话（边看卡片边问）；只阻止强动画序列
      if (orbWrap && /^(dizzy|shake|waking|celebrate)$/.test(orbWrap.dataset.mood)) return;
      chatOpen = true;
      shell.classList.add('open');
      shell.setAttribute('aria-hidden', 'false');
      updateWelcome();
      playExpression('curious', 2200);
      setTimeout(() => { if (chatOpen) input.focus(); }, 260);
    }

    function closeChat() {
      chatOpen = false;
      shell.classList.remove('open');
      shell.setAttribute('aria-hidden', 'true');
      setStatus(null);
      // 若弹窗仍开着，恢复阅读表情；否则回到开心
      if (modalOpen) { setMood('reading'); playExpression('reading', 2400); }
      else { setMood('happy'); playExpression('happy', 1200); }
    }

    /* 本地兜底：API 不可用时，基于 plugins 知识给出细致回答 */
    function localAnswer(question, plugin) {
      const q = question.toLowerCase();
      const zh = lang !== 'en';
      // 优先从问题里识别工具名（如"Feed 怎么传文件"），否则用传入的上下文
      let p = null;
      for (const candidate of plugins) {
        const aliases = [candidate.name.toLowerCase(), candidate.id];
        if (aliases.some((a) => a && q.indexOf(a) !== -1)) { p = candidate; break; }
      }
      if (!p) {
        // 中文标签/关键词识别
        const kw = {
          '省额度': 0, '重复': 0, 'save resources': 0,
          '省token': 1, '清理': 1, '粘贴': 1, 'tidy': 1,
          '留痕迹': 2, 'xml': 2, 'fetchxml': 2,
          '快传输': 3, '扫码': 3, '传文件': 3, 'feed': 3,
          '防重复': 4, '下载': 4, 'dupguard': 4
        };
        for (const k of Object.keys(kw)) {
          if (q.indexOf(k) !== -1) { p = plugins[kw[k]]; break; }
        }
      }
      p = p || plugin || plugins[lastToolIndex];
      if (!p) return zh ? WELCOME.zh : WELCOME.en;
      const L = p.en || {};
      const hmap = HOWTOS[p.name] || {};
      const howto = hmap[zh ? 'zh' : 'en'] || L.howto || p.howto || [];
      const features = L.features || p.features || [];
      const isInstall = /install|安装|怎么装|下载|启用|商店/.test(q);
      const isHow = /how|怎么|如何使用|怎么用|用法|步骤|使用/.test(q);
      const isFeature = /feature|功能|能做什么|有哪些|特性/.test(q);
      const isScene = /scene|场景|适合|什么时候|用于/.test(q);
      if (isInstall) {
        const head = zh ? `安装 ${p.name} 很简单：` : `Installing ${p.name} is simple:`;
        return head + '\n' + (zh
          ? '1. 在浏览器扩展商店搜索 ' + p.name + '，或在官网 ' + p.url + ' 找到入口。\n2. 点“添加/安装”并确认启用。\n3. 装好后无需额外设置，打开对应网页即可使用。'
          : '1. Search ' + p.name + ' in your browser extension store, or visit ' + p.url + '.\n2. Click Add/Install and confirm.\n3. No extra setup needed — just open the relevant page.');
      }
      if (isFeature) {
        return (zh ? `${p.name} 主要功能有：\n` : `Key features of ${p.name}:\n`) + features.map((f, i) => (zh ? '' : '') + (i + 1) + '. ' + f).join('\n');
      }
      if (isScene) {
        const tag = L.tag || p.tag;
        return zh ? `${p.name}（${tag}）适合：${(L.tagline || p.tagline)}\n${L.desc || p.desc}` : `${p.name} (${tag}): ${L.tagline || p.tagline}\n${L.desc || p.desc}`;
      }
      if (isHow || true) {
        return (zh ? `当然～${p.name} 这样用：\n` : `Sure~ Use ${p.name} like this:\n`) + howto.map((h, i) => (i + 1) + '. ' + h).join('\n');
      }
    }

    /* 打字机效果：逐字显示，模拟 streaming 输出 */
    function typeOut(el, text, done) {
      const chunks = Array.from(text);
      let i = 0;
      // 每次 2 字、约 12ms 一帧：保留 streaming 观感，但长答案不再慢到像卡住
      const speed = reduced ? 0 : 12;
      const stepN = reduced ? chunks.length : 2;
      function step() {
        if (!chatOpen) { el.textContent = text; done && done(); return; }
        i = Math.min(chunks.length, i + stepN);
        el.textContent = chunks.slice(0, i).join('');
        messagesEl.scrollTop = messagesEl.scrollHeight;
        if (i < chunks.length) setTimeout(step, speed);
        else done && done();
      }
      step();
    }

    async function send(question) {
      const q = String(question || '').trim();
      if (!q || chatBusy) return;
      chatBusy = true;
      input.value = '';
      addMsg(q, 'user');
      chatHistory.push({ role: 'user', content: q });

      // thinking：三个点 + thinking 表情
      setStatus('thinking', THINK_TEXT[lang]);
      playExpression('thinking', 6000);

      const plugin = currentPlugin();
      const payload = {
        message: q,
        lang: lang,
        focus: plugin ? plugin.name : '',
        history: chatHistory.slice(-7, -1)
      };

      let reply = null;
      const apiReady = CHAT_API && CHAT_API.indexOf('__CHAT') === -1;
      if (apiReady) {
        try {
          // 5 秒超时：端点不可达时快速回落到本地兜底，不让用户干等
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const resp = await fetch(CHAT_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          clearTimeout(timer);
          if (resp.ok) {
            const data = await resp.json();
            if (data && data.reply) reply = data.reply;
          }
        } catch (_) { /* 落到兜底 */ }
      }
      if (!apiReady) {
        // 本地兜底留一点思考时间让动画可见，但要短，避免显得卡顿
        await new Promise((r) => setTimeout(r, 320 + Math.random() * 220));
      }

      // API 成功用 DeepSeek 回答；失败/未配置时用完整的本地知识兜底。
      // 兜底答案已足够详尽，因此不显示网络错误提示，体验始终流畅自然。
      if (!reply) reply = localAnswer(q, plugin);

      // streaming：逐字输出 + streaming 表情
      setStatus('streaming', TYPE_TEXT[lang]);
      playExpression('streaming', Math.max(3000, reply.length * 45));
      const botMsg = addMsg('', 'bot');
      typeOut(botMsg, reply, () => {
        setStatus(null);
        chatBusy = false;
        chatHistory.push({ role: 'assistant', content: reply });
        playExpression(currentPlugin() ? 'reading' : 'idle', 2200);
        input.focus();
      });
    }

    // 打开对话：点击 BugBot（orb-wrap 所在 hero-visual），不与已有点击彩蛋冲突
    const heroVisual = $('#hero-visual');
    if (heroVisual) {
      heroVisual.addEventListener('click', (e) => {
        // 只在一级点击 orb 区域时打开，避免点到浮层装饰
        if (e.target.closest('.float-chip')) return;
        if (chatOpen) return;
        openChat();
      });
    }
    closeBtn && closeBtn.addEventListener('click', closeChat);
    shell.addEventListener('click', (e) => { if (e.target === shell) closeChat(); });
    form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

    // 记住最近查看的卡片（供无弹窗时的上下文）
    $$('.tool-card').forEach((card) => {
      card.addEventListener('click', () => { lastToolIndex = Number(card.dataset.index) || 0; });
    });

    // 语言切换时更新欢迎语/快捷问题
    $$('#lang-zh, #lang-en').forEach((b) => b.addEventListener('click', () => setTimeout(updateWelcome, 0)));

    // 暴露给调试
    window.__bugbotChat = { open: openChat, close: closeChat, send, isOpen: () => chatOpen };
  })();

  /* ---------- reduce motion fallback ---------- */
  if (reduced) {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }
})();
