/* 知微 · Mote 网页版：被个站以 iframe 嵌入时进入 embed 模式 */
const IS_EMBED = (() => { try { return window.self !== window.top; } catch { return true; } })() || /[?&]embed=1\b/.test(location.search);
if (IS_EMBED) document.documentElement.classList.add("is-embed");
/* ==========================================================================
   知微 Mote — 01 日食视界 (Event Horizon) · 实时物理与微交互引擎
   ========================================================================== */
(() => {
  "use strict";

  // 演示状态：由个站的自动演示开启。期间不录音、不出声、不请求云端、不写入本地存储，结束后还原访客的星卡
  const DEMO = { on: false, gen: 0, saved: null, tab: "stream" };
  const demoExpired = (card) => card.demoGen !== undefined && (!DEMO.on || card.demoGen !== DEMO.gen);

  const STORAGE_KEY = "mote_event_horizon_v1";
  const DRAFT_KEY = "mote_event_horizon_draft_v1";
  const AI_CONFIG_KEY = "mote_ai_config_v1";
  const CATEGORIES = ["全部", "认知科学", "AI 架构", "产品商业", "创作表达", "已归档"];

  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(AI_CONFIG_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        endpoint: String(parsed.endpoint || "").trim().replace(/\/+$/, ""),
        passcode: String(parsed.passcode || "").trim(),
        realVoice: parsed.realVoice !== false,
      };
    } catch {
      return { endpoint: "", passcode: "", realVoice: true };
    }
  }

  const aiConfig = loadAiConfig();

  function saveAiConfig() {
    try {
      localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(aiConfig));
    } catch {}
  }

  const MoteAI = {
    isConfigured() {
      return Boolean(aiConfig.endpoint);
    },
    headers() {
      const h = { "Content-Type": "application/json" };
      if (aiConfig.passcode) h.Authorization = `Bearer ${aiConfig.passcode}`;
      return h;
    },
    async health() {
      if (!aiConfig.endpoint) return { ok: false, error: "未填写中转地址" };
      const res = await fetch(`${aiConfig.endpoint}/api/health`, {
        method: "GET",
        headers: this.headers(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    },
    async distill(text, sourceType, cards) {
      if (!aiConfig.endpoint) return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      try {
        const existingCards = cards
          .filter((c) => !c.archived)
          .slice(0, 28)
          .map((c) => ({ id: c.id, title: c.title, category: c.category, takeaway: c.takeaway }));
        const res = await fetch(`${aiConfig.endpoint}/api/distill`, {
          method: "POST",
          headers: this.headers(),
          signal: ctrl.signal,
          body: JSON.stringify({ text, sourceType, existingCards }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload.ok || !payload.data) {
          throw new Error(payload.error || `HTTP ${res.status}`);
        }
        return payload.data;
      } finally {
        clearTimeout(timer);
      }
    },
    async agent(action, prompt, cards) {
      if (!aiConfig.endpoint) return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 18000);
      try {
        const activeCards = cards
          .filter((c) => !c.archived)
          .slice(0, 32)
          .map((c) => ({ id: c.id, title: c.title, category: c.category, tags: c.tags, takeaway: c.takeaway }));
        const res = await fetch(`${aiConfig.endpoint}/api/agent`, {
          method: "POST",
          headers: this.headers(),
          signal: ctrl.signal,
          body: JSON.stringify({ action, prompt, cards: activeCards }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload.ok || !payload.data) {
          throw new Error(payload.error || `HTTP ${res.status}`);
        }
        return payload.data;
      } finally {
        clearTimeout(timer);
      }
    },
  };

  // ==================== 1. 声学触感模拟引擎 (Web Audio Core Haptics) ====================
  const Haptics = (() => {
    let ctx = null;
    let enabled = true;

    function ensure() {
      if (!enabled || DEMO.on) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tick(freq = 1200, dur = 0.018, gainVal = 0.032, type = "sine") {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.42), now + dur);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    function dialTick() {
      tick(1680, 0.012, 0.025, "triangle");
    }

    function tap() {
      tick(620, 0.022, 0.024, "sine");
    }

    function captureStart() {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    function photonWhoosh() {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 987.77].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + idx * 0.065 + 0.24);
        gain.gain.setValueAtTime(0.024, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.3);
      });
    }

    function collisionBoom() {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      // 低频引力冲击
      const bass = c.createOscillator();
      const bGain = c.createGain();
      bass.type = "sine";
      bass.frequency.setValueAtTime(140, now);
      bass.frequency.exponentialRampToValueAtTime(42, now + 0.45);
      bGain.gain.setValueAtTime(0.09, now);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
      bass.connect(bGain);
      bGain.connect(c.destination);
      bass.start(now);
      bass.stop(now + 0.55);

      // 高频星芒余韵
      [587.33, 880, 1174.66].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + 0.03 + i * 0.03);
        g.gain.setValueAtTime(0.02, now + 0.03 + i * 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + 0.03 + i * 0.03);
        osc.stop(now + 0.58);
      });
    }

    return {
      get enabled() { return enabled; },
      setEnabled(v) { enabled = v; },
      tap,
      dialTick,
      captureStart,
      photonWhoosh,
      collisionBoom,
    };
  })();

  // ==================== 2. 创世示范星团（Genesis Seed Data） ====================
  function createSeedCards() {
    return [
      {
        id: "star-1",
        title: "大语言模型与语义拓扑知识图谱",
        category: "AI 架构",
        type: "article",
        isSample: true,
        pinned: true,
        archived: false,
        internalized: false,
        gravity: 0.94,
        createdAt: "今天 11:20",
        tags: ["#语义拓扑", "#RAG", "#双链"],
        takeaway: "通过高置信度重排（Rerank ≥ 0.85）与单卡 ≤3 条硬上限，让双链图谱告别毛线团并自然涌现学科枢纽。",
        outline: [
          { text: "L0 原件快照、L1 知识主卡与 L2 原子概念星三层解耦，确保重提炼永不伤及手写笔记", anchor: "[P.14]", quote: "将 AI 提炼结构区与用户自由思考区进行物理字段隔离，是建立成年学习者信任感的首要架构底线。" },
          { text: "60 天零交互弱边自动进入仿生衰减，拨动星盘旋钮调低引力阈值即可回溯全貌", anchor: "[§3.2]", quote: "图谱不是越密越好；清澈的主干轨道比一万条弱相关连线更有认知价值。" },
        ],
        userNotes: "这个三层存储思路非常适合作为 [[注意力是学习的第一道窄门]] 的底层实现，能把碎片收集变成真正可调取的认知网络。",
        links: ["star-2", "star-3", "star-5"],
      },
      {
        id: "star-2",
        title: "注意力是学习的第一道窄门",
        category: "认知科学",
        type: "article",
        isSample: true,
        pinned: false,
        archived: false,
        internalized: true,
        gravity: 0.88,
        createdAt: "昨天 21:45",
        tags: ["#注意力", "#认知负荷", "#深度学习"],
        takeaway: "成年人学习失败往往不是因为理解力不足，而是把有限的工作记忆浪费在“建文件夹”和“整理工具”上。",
        outline: [
          { text: "免登录 1 步落笔与 300ms 毫秒防丢，把记录摩擦压到低于大脑分神阈值", anchor: "[04:32]", quote: "从念头闪现到落笔如果超过 2 秒，超过 60% 的高价值跨界灵感会在切页面时蒸发。" },
          { text: "工作记忆容量恒定，必须依靠外化双链把线性阅读转化为网状语义检索", anchor: "[P.28]", quote: "理解的本质是连接；新知识只有挂靠在旧认知锚点上，才算真正完成编码。" },
        ],
        userNotes: "把注意力的选择放在阅读之前。记录必须像呼吸一样轻，整理全部交给 [[大语言模型与语义拓扑知识图谱]]。",
        links: ["star-1", "star-4"],
      },
      {
        id: "star-3",
        title: "无负罪感温故与游戏数值曲线",
        category: "产品商业",
        type: "podcast",
        isSample: true,
        pinned: false,
        archived: false,
        internalized: false,
        gravity: 0.86,
        createdAt: "12月10日",
        tags: ["#留存设计", "#游戏数值", "#抗遗忘"],
        takeaway: "取消刺眼的未读红点与连胜惩罚，每日封顶 3~5 张高引力星卡偶遇，留存率反而高于强迫打卡。",
        outline: [
          { text: "机械连胜机制在断签第 4 天会引发强烈弃用逆反，成年人厌恶工具施加道德压迫", anchor: "[24:15]", quote: "小宇宙《产品沉思录 EP.42》：当复习队列积压到 120 条红点时，用户的第一反应不是学习，而是卸载。" },
          { text: "借鉴游戏可变酬赏，用桌面小组件随机漫步与双星碰撞制造低成本正向惊喜", anchor: "[31:08]", quote: "最高级的复习不是考卷测验，而是在锁屏瞥见一句三个月前自己写下的洞察。" },
        ],
        userNotes: "和 [[钩子模型与多巴胺触发回路]] 形成强烈共振：我们需要的是温润的微光唤醒，而不是刺耳的红点告警。",
        links: ["star-1", "star-4", "star-6"],
      },
      {
        id: "star-4",
        title: "钩子模型与多巴胺触发回路",
        category: "认知科学",
        type: "quick_note",
        isSample: true,
        pinned: false,
        archived: false,
        internalized: false,
        gravity: 0.81,
        createdAt: "12月09日",
        tags: ["#心理学", "#微习惯", "#多巴胺"],
        takeaway: "多巴胺不是奖励本身，而是对“即将发现意外连接”的期待感；双星对撞正是制造这种期待感的引擎。",
        outline: [
          { text: "短闪念（<150 字）直通保留原汁原味，不强行扩写破坏第一现场语感", anchor: "[原声 00:18]", quote: "语音速记原话：好产品的反馈不是弹窗夸你真棒，而是你刚说完一句话，它立刻点亮了半年前你存过的一篇旧文。" },
        ],
        userNotes: "下周写产品方案时直接引用这条和 [[无负罪感温故与游戏数值曲线]] 做对比论证。",
        links: ["star-2", "star-3"],
      },
      {
        id: "star-5",
        title: "Agent 工具编排中的 Dry-Run 安全护栏",
        category: "AI 架构",
        type: "article",
        isSample: true,
        pinned: false,
        archived: false,
        internalized: false,
        gravity: 0.79,
        createdAt: "12月08日",
        tags: ["#Agent", "#Diff预览", "#确定性边界"],
        takeaway: "读操作直接流式交付，写操作强制弹出光学 Diff 预览镜片并支持一键回滚，才能让用户放心把知识库交给 AI。",
        outline: [
          { text: "GUI 情境按钮承接 80% 高频动作，LUI 管家对话承接 20% 跨库编排，二者双向打通", anchor: "[§4.1]", quote: "不要把所有功能塞进聊天框；当用户只需要一键重提炼时，按钮比打字快十倍。" },
          { text: "200 字光谱元数据 Map-Reduce 索引，让管家扫描百卡 Token 成本直降 90%", anchor: "[P.09]", quote: "先看光谱摘要定位 Top 5，再按需下钻原件切片，兼顾速度与精度。" },
        ],
        userNotes: "知微管家的核心确定性边界：先预览轨道变化，再确认落库。",
        links: ["star-1", "star-6"],
      },
      {
        id: "star-6",
        title: "面向表达的树状大纲与溯源观点库",
        category: "创作表达",
        type: "article",
        isSample: true,
        pinned: false,
        archived: false,
        internalized: true,
        gravity: 0.76,
        createdAt: "12月06日",
        tags: ["#写作输出", "#逻辑大纲", "#溯源"],
        takeaway: "收藏的终点不是囤积，而是在写稿前 10 秒拉出带博客段落与视频秒数出处的正反方弹药库。",
        outline: [
          { text: "三段式引用规范（观点 + 原话摘要 + 精准页码/秒数），确保对外表达 100% 有据可查", anchor: "[§2.4]", quote: "创作者最怕的不是没素材，而是隐约记得看过一个绝妙案例却死活翻不到出处。" },
        ],
        userNotes: "把每次周末复盘都沉淀成可复用的观点弹药。",
        links: ["star-3", "star-5"],
      },
    ];
  }

  const PRIVATE_VAULT_CARDS = [
    {
      title: "2026 Q4 个人职业跃迁与核心能力复盘",
      meta: "VAULT LOCKED · 禁 AI 同步态 · 12月11日",
      body: "聚焦 AI 产品确定性边界与评测飞轮体系沉淀，保持节奏，不焦虑。",
    },
    {
      title: "深度私密随笔 · 关于信息过载下的慢思考",
      meta: "VAULT LOCKED · 仅本地加密 · 12月05日",
      body: "真正值得留下的思考往往诞生在夜晚关掉所有推送后的二十分钟静默里。",
    },
  ];

  const VOICE_SAMPLES = [
    "刚刚在地铁里想到，如果把知识图谱的弱连接做成像日食微光一样随时间淡化，用户就不会被毛线团吓跑，还能用机械星盘旋钮倒回半年前的认知轨迹。",
    "做成年人学习工具的核心不是催着打卡，而是当你写方案卡壳时，把半年前收藏的心理学和游戏设计两颗星体撞在一起，瞬间给一个反直觉切入点。",
    "AI 管家整理知识库一定要先弹一张光学 Diff 预览镜片，清清楚楚展示移动了哪几张星卡、合并了哪几个标签，让用户点确认才落库。",
  ];

  const SHARE_SAMPLE_ARTICLES = [
    {
      domain: "mp.weixin.qq.com · 离线快照已固化防 404",
      title: "为什么 90% 的个人知识库最终沦为“电子墓地”？",
      category: "产品商业",
      tags: ["#知识管理", "#AI提炼", "#防404"],
      takeaway: "传统收藏夹只解决了“存”却没解决“用”；唯有在入库瞬间完成自动提炼、织链与周期唤醒，知识才具备复利。",
      outline: [
        { text: "行业抽样显示 78% 转发给文件传输助手的链接从未被二次点开", anchor: "[§1.2]", quote: "收藏动作本身会释放虚假的掌控感，一旦缺乏结构化压缩，长文只会永久沉底。" },
        { text: "将外部长文即时压缩为 60 字主旨与 3 条可溯源论据，回看成本下降 10 倍", anchor: "[§3.1]", quote: "面向未来的阅读者（也就是三个月后的你自己），最好的礼物是高密度光谱摘要。" },
      ],
    },
    {
      domain: "xiaoyuzhoufm.com · 音频时间戳已对齐",
      title: "《系统之美》播客精读：反馈回路如何塑造产品飞轮",
      category: "认知科学",
      tags: ["#系统思维", "#播客", "#正反馈"],
      takeaway: "决定系统演化的不是单个节点有多强，而是节点之间的连接方式与延迟调节机制。",
      outline: [
        { text: "减少从输入到反馈的时间延迟，是激活正反馈飞轮最有效的杠杆点", anchor: "[18:42]", quote: "当你在记录后 3 秒内就看到它连上了过往思考，大脑会立刻建立持续记录的奖赏预期。" },
        { text: "引入负反馈调节阀（单卡双链上限 ≤3）防止系统无序熵增", anchor: "[29:10]", quote: "没有约束的生长不是繁荣，而是噪音膨胀。" },
      ],
    },
  ];

  // ==================== 3. 状态管理与 Local-First 持久化 ====================
  const state = {
    cards: loadCards(),
    activeTab: "stream",
    streamFilter: "all",
    vaultCategory: "全部",
    vaultTag: null,
    selectedCardId: null,
    cosmosFocusId: null,
    cosmosDialOpen: true,
    dialAngle: 0, // degrees
    sparkA: null,
    sparkB: null,
    lastSparkInsight: null,
    pendingShareArticle: null,
    voiceSampleIdx: 0,
    shareSampleIdx: 0,
    undoSnapshot: null,
    undoTimer: null,
    islandTimer: null,
    darkBoxUnlocked: false,
    freshCardId: null,
  };

  function loadCards() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return createSeedCards();
  }

  function saveCards() {
    if (DEMO.on) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
    } catch (_) {}
  }

  function getActiveCards() {
    return state.cards.filter((c) => !c.archived);
  }

  function getCardById(id) {
    return state.cards.find((c) => c.id === id) || null;
  }

  function countTotalLinks() {
    const activeSet = new Set(getActiveCards().map((c) => c.id));
    const pairs = new Set();
    getActiveCards().forEach((c) => {
      (c.links || []).forEach((tid) => {
        if (activeSet.has(tid) && tid !== c.id) {
          pairs.add([c.id, tid].sort().join("--"));
        }
      });
    });
    return pairs.size;
  }

  // ==================== 4. DOM 引用 ====================
  const $ = (id) => document.getElementById(id);
  const el = {
    studioLayout: $("studioLayout"),
    iphoneScreen: $("iphoneScreen"),
    fxCanvas: $("fxCanvas"),
    ambientCanvas: $("ambientCanvas"),
    collapseTransition: $("collapseTransition"),
    iosClock: $("iosClock"),

    dynamicIsland: $("dynamicIsland"),
    diText: $("diText"),
    diPct: $("diPct"),
    diUndoBtn: $("diUndoBtn"),

    views: {
      stream: $("viewStream"),
      vault: $("viewVault"),
      cosmos: $("viewCosmos"),
      spark: $("viewSpark"),
    },

    pullIndicator: $("pullIndicator"),
    pullText: $("pullText"),
    streamScroll: $("streamScroll"),
    miniHorizonCanvas: $("miniHorizonCanvas"),
    hsStarCount: $("hsStarCount"),
    hsLinkCount: $("hsLinkCount"),
    hsOrbitLabel: $("hsOrbitLabel"),
    hsStarTitle: $("hsStarTitle"),
    quickSparkEntryBtn: $("quickSparkEntryBtn"),
    streamFilterTabs: $("streamFilterTabs"),
    cardStream: $("cardStream"),

    vaultMagText: $("vaultMagText"),
    vaultHeatmapGrid: $("vaultHeatmapGrid"),
    vaultTotalMeta: $("vaultTotalMeta"),
    nebulaStrip: $("nebulaStrip"),
    vaultTagStrip: $("vaultTagStrip"),
    vaultList: $("vaultList"),

    cosmosCanvas: $("cosmosCanvas"),
    cosmosResetBtn: $("cosmosResetBtn"),
    cosmosDialToggleBtn: $("cosmosDialToggleBtn"),
    cosmosFocusLens: $("cosmosFocusLens"),
    cflOrbit: $("cflOrbit"),
    cflDegree: $("cflDegree"),
    cflTitle: $("cflTitle"),
    cflSummary: $("cflSummary"),
    cflOpenCardBtn: $("cflOpenCardBtn"),
    cflCollideBtn: $("cflCollideBtn"),
    dialDrawer: $("dialDrawer"),
    dialEpochLabel: $("dialEpochLabel"),
    dialGravityLabel: $("dialGravityLabel"),
    dialAngleLabel: $("dialAngleLabel"),
    dialWheelArea: $("dialWheelArea"),
    dialCanvas: $("dialCanvas"),

    sparkCanvas: $("sparkCanvas"),
    sparkRandomBtn: $("sparkRandomBtn"),
    slotStarA: $("slotStarA"),
    slotCatA: $("slotCatA"),
    slotTitleA: $("slotTitleA"),
    fireCollisionBtn: $("fireCollisionBtn"),
    slotStarB: $("slotStarB"),
    slotCatB: $("slotCatB"),
    slotTitleB: $("slotTitleB"),
    sparkResultLens: $("sparkResultLens"),
    srlBadge: $("srlBadge"),
    srlScore: $("srlScore"),
    srlTitle: $("srlTitle"),
    srlBody: $("srlBody"),
    srlPoints: $("srlPoints"),
    srlActions: $("srlActions"),
    saveSparkInsightBtn: $("saveSparkInsightBtn"),
    sendSparkToAgentBtn: $("sendSparkToAgentBtn"),

    agentFab: $("agentFab"),
    captureOrbBtn: $("captureOrbBtn"),

    voiceSheet: $("voiceSheet"),
    voiceTimer: $("voiceTimer"),
    voiceTranscript: $("voiceTranscript"),
    voiceWaveCanvas: $("voiceWaveCanvas"),
    voiceCancelZone: $("voiceCancelZone"),

    captureBackdrop: $("captureBackdrop"),
    csModeTag: $("csModeTag"),
    csDraftBadge: $("csDraftBadge"),
    shareSourcePill: $("shareSourcePill"),
    sspDomain: $("sspDomain"),
    sspTitle: $("sspTitle"),
    wikilinkSuggest: $("wikilinkSuggest"),
    captureTextarea: $("captureTextarea"),
    csInsertLink: $("csInsertLink"),
    csInsertTag: $("csInsertTag"),
    csFillLongText: $("csFillLongText"),
    csSubmitBtn: $("csSubmitBtn"),

    detailOverlay: $("detailOverlay"),
    closeDetailBtn: $("closeDetailBtn"),
    dtCoord: $("dtCoord"),
    pinchCollapseBtn: $("pinchCollapseBtn"),
    detailBadges: $("detailBadges"),
    detailTitle: $("detailTitle"),
    detailMeta: $("detailMeta"),
    redictillBtn: $("redictillBtn"),
    detailTakeaway: $("detailTakeaway"),
    detailOutline: $("detailOutline"),
    noteSaveStatus: $("noteSaveStatus"),
    detailNotesInput: $("detailNotesInput"),
    detailLinkCount: $("detailLinkCount"),
    detailBilinkList: $("detailBilinkList"),
    detailInternalizeBtn: $("detailInternalizeBtn"),
    detailCollideBtn: $("detailCollideBtn"),
    detailPinBtn: $("detailPinBtn"),

    sourceBackdrop: $("sourceBackdrop"),
    sourceAnchorTag: $("sourceAnchorTag"),
    sourceHeading: $("sourceHeading"),
    sourceQuote: $("sourceQuote"),
    closeSourceBtn: $("closeSourceBtn"),

    agentBackdrop: $("agentBackdrop"),
    closeAgentBtn: $("closeAgentBtn"),
    agentStream: $("agentStream"),
    agentForm: $("agentForm"),
    agentInput: $("agentInput"),

    searchOverlay: $("searchOverlay"),
    omniSearchInput: $("omniSearchInput"),
    soClearBtn: $("soClearBtn"),
    closeSearchBtn: $("closeSearchBtn"),
    omniSearchResults: $("omniSearchResults"),

    darkBoxBackdrop: $("darkBoxBackdrop"),
    dbScanner: $("dbScanner"),
    dbStatus: $("dbStatus"),
    dbTitle: $("dbTitle"),
    dbDesc: $("dbDesc"),
    dbSecretList: $("dbSecretList"),
    unlockDarkBoxBtn: $("unlockDarkBoxBtn"),
    closeDarkBoxBtn: $("closeDarkBoxBtn"),
  };

  // ==================== 5. 灵动岛控制器 (Dynamic Island) ====================
  const Island = {
    clearTimers() {
      if (state.islandTimer) {
        clearTimeout(state.islandTimer);
        state.islandTimer = null;
      }
      if (state.undoTimer) {
        clearTimeout(state.undoTimer);
        state.undoTimer = null;
      }
    },

    showProgress(label, pct) {
      this.clearTimers();
      el.diUndoBtn.classList.add("hidden");
      el.diPct.classList.remove("hidden");
      el.diText.textContent = label;
      el.diPct.textContent = `${pct}%`;
      el.dynamicIsland.classList.add("expanded", "loading");
    },

    showMessage(label, duration = 2600, burst = false) {
      this.clearTimers();
      el.diUndoBtn.classList.add("hidden");
      el.diPct.classList.add("hidden");
      el.diText.textContent = label;
      el.dynamicIsland.classList.remove("loading");
      el.dynamicIsland.classList.add("expanded");
      if (burst) {
        el.dynamicIsland.classList.add("pulse-burst");
        setTimeout(() => el.dynamicIsland.classList.remove("pulse-burst"), 520);
      }
      state.islandTimer = setTimeout(() => this.collapse(), duration);
    },

    showUndo(label, onUndo) {
      this.clearTimers();
      state.undoSnapshot = onUndo;
      el.diPct.classList.add("hidden");
      el.diUndoBtn.classList.remove("hidden");
      el.diText.textContent = label;
      el.dynamicIsland.classList.remove("loading");
      el.dynamicIsland.classList.add("expanded");
      state.undoTimer = setTimeout(() => {
        state.undoSnapshot = null;
        this.collapse();
      }, 5000);
    },

    collapse() {
      this.clearTimers();
      el.dynamicIsland.classList.remove("expanded", "loading", "pulse-burst");
    },
  };

  el.diUndoBtn.addEventListener("click", () => {
    if (typeof state.undoSnapshot === "function") {
      Haptics.tap();
      const fn = state.undoSnapshot;
      state.undoSnapshot = null;
      fn();
      Island.showMessage("已撤销上次操作", 1800, true);
    }
  });

  // ==================== 6. 全屏光子坍缩特效画布 (Photon Stream to Dynamic Island) ====================
  const FxEngine = (() => {
    const canvas = el.fxCanvas;
    const ctx = canvas.getContext("2d");
    let particles = [];
    let ripples = [];
    let running = false;

    function resize() {
      const rect = el.iphoneScreen.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launchPhotonToIsland(startX, startY, onArrive) {
      resize();
      const rect = el.iphoneScreen.getBoundingClientRect();
      const targetX = rect.width * 0.5;
      const targetY = 28;
      const ctrlX = startX + (startX < targetX ? 90 : -90);
      const ctrlY = (startY + targetY) * 0.48;

      const count = 34;
      for (let i = 0; i < count; i++) {
        particles.push({
          t: -i * 0.016,
          speed: 0.036 + Math.random() * 0.014,
          sx: startX + (Math.random() - 0.5) * 44,
          sy: startY + (Math.random() - 0.5) * 26,
          cx: ctrlX + (Math.random() - 0.5) * 56,
          cy: ctrlY + (Math.random() - 0.5) * 40,
          tx: targetX,
          ty: targetY,
          size: i === 0 ? 5.2 : 1.2 + Math.random() * 2.4,
          warm: i % 2 === 0,
          isLead: i === 0,
          onArrive: i === 0 ? onArrive : null,
        });
      }

      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function burstRipple(x, y, maxR = 86) {
      resize();
      ripples.push({ x, y, r: 10, maxR, alpha: 0.9 });
      ripples.push({ x, y, r: 4, maxR: maxR * 0.65, alpha: 0.65 });
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function loop() {
      const rect = el.iphoneScreen.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // 绘制流光光子
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.t += p.speed;
        if (p.t < 0) continue;
        if (p.t >= 1) {
          if (p.isLead) {
            burstRipple(p.tx, p.ty, 96);
            if (p.onArrive) p.onArrive();
          }
          particles.splice(i, 1);
          continue;
        }
        const u = 1 - p.t;
        const x = u * u * p.sx + 2 * u * p.t * p.cx + p.t * p.t * p.tx;
        const y = u * u * p.sy + 2 * u * p.t * p.cy + p.t * p.t * p.ty;
        const alpha = Math.sin(p.t * Math.PI);

        // 拖尾轨迹
        const pt = Math.max(0, p.t - 0.08);
        const pu = 1 - pt;
        const px = pu * pu * p.sx + 2 * pu * pt * p.cx + pt * pt * p.tx;
        const py = pu * pu * p.sy + 2 * pu * pt * p.cy + pt * pt * p.ty;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.strokeStyle = p.warm
          ? `rgba(255, 245, 230, ${alpha * 0.72})`
          : `rgba(255, 255, 255, ${alpha * 0.55})`;
        ctx.lineWidth = p.isLead ? 3 : p.size * 0.85;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(255, 245, 230, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
        ctx.shadowColor = "rgba(255, 245, 230, 0.9)";
        ctx.shadowBlur = p.isLead ? 18 : 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 绘制灵动岛引力涟漪
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.14;
        rp.alpha *= 0.91;
        if (rp.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r * 1.45, rp.r * 0.46, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 245, 230, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      if (particles.length > 0 || ripples.length > 0) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    window.addEventListener("resize", resize);
    return { launchPhotonToIsland, burstRipple, resize };
  })();

  // ==================== 7. 桌面环境微尘星空背景 ====================
  const AmbientBg = (() => {
    const canvas = el.ambientCanvas;
    const ctx = canvas.getContext("2d");
    let stars = [];

    function init() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 64 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.5 + Math.random() * 1.2,
        a: 0.1 + Math.random() * 0.35,
        vy: -0.05 - Math.random() * 0.08,
      }));
    }

    function render(t) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      // 柔和日冕背光
      const g = ctx.createRadialGradient(
        window.innerWidth * 0.62,
        window.innerHeight * 0.48,
        40,
        window.innerWidth * 0.62,
        window.innerHeight * 0.48,
        Math.max(window.innerWidth, window.innerHeight) * 0.52
      );
      g.addColorStop(0, "rgba(255, 245, 230, 0.055)");
      g.addColorStop(0.5, "rgba(180, 198, 230, 0.015)");
      g.addColorStop(1, "rgba(2, 2, 4, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      stars.forEach((s) => {
        s.y += s.vy;
        if (s.y < -4) s.y = window.innerHeight + 4;
        const twinkle = s.a * (0.72 + 0.28 * Math.sin(t * 0.001 + s.x));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 248, 236, ${twinkle})`;
        ctx.fill();
      });
      requestAnimationFrame(render);
    }

    init();
    window.addEventListener("resize", init);
    requestAnimationFrame(render);
  })();

  // ==================== 8. 星轨顶部微型日食视界画布 (Mini Event Horizon) ====================
  const MiniHorizon = (() => {
    const canvas = el.miniHorizonCanvas;
    const ctx = canvas.getContext("2d");
    let nodes = [];
    let hoverIdx = -1;
    let selectedIdx = 0;

    function syncNodes() {
      const cards = getActiveCards().slice(0, 6);
      nodes = cards.map((card, i) => ({
        card,
        orbitR: 52 + (i % 3) * 24,
        angle: (i / Math.max(1, cards.length)) * Math.PI * 2 + 0.4,
        speed: (i % 2 === 0 ? 1 : -1) * (0.0022 + (i % 3) * 0.0007),
        x: 0,
        y: 0,
      }));
      if (selectedIdx >= nodes.length) selectedIdx = 0;
      updateSelectedLabel();
    }

    function updateSelectedLabel() {
      const n = nodes[selectedIdx];
      if (!n) return;
      el.hsOrbitLabel.textContent = `ORBIT // ${n.card.category}`;
      el.hsStarTitle.textContent = n.card.title;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (state.activeTab === "stream") {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (Math.abs(canvas.width - rect.width * Math.min(window.devicePixelRatio || 1, 2)) > 4) {
            resize();
          }
          const w = rect.width;
          const h = rect.height;
          const cx = w * 0.5;
          const cy = h * 0.48;
          ctx.clearRect(0, 0, w, h);

          // 同心椭圆星轨
          [52, 76, 100].forEach((r, idx) => {
            ctx.beginPath();
            ctx.ellipse(cx, cy, r * 1.38, r * 0.62, -0.14, 0, Math.PI * 2);
            ctx.strokeStyle = idx === 1 ? "rgba(255, 245, 230, 0.16)" : "rgba(255, 255, 255, 0.08)";
            ctx.lineWidth = 0.75;
            ctx.stroke();
          });

          // 中央日全食吸积盘
          const glow = ctx.createRadialGradient(cx, cy, 14, cx, cy, 52);
          glow.addColorStop(0, "rgba(255, 245, 230, 0.55)");
          glow.addColorStop(0.45, "rgba(255, 245, 230, 0.14)");
          glow.addColorStop(1, "rgba(3, 3, 5, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy, 52, 0, Math.PI * 2);
          ctx.fill();

          // 斜切吸积光环
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.22);
          ctx.beginPath();
          ctx.ellipse(0, 0, 38, 10.5, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 245, 230, 0.58)";
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.restore();

          // 黑洞核心遮罩
          ctx.beginPath();
          ctx.arc(cx, cy, 17, 0, Math.PI * 2);
          ctx.fillStyle = "#030305";
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 248, 236, 0.85)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // 计算星体位置并绘制双链弧线
          nodes.forEach((n) => {
            n.angle += n.speed;
            const rx = Math.cos(n.angle) * n.orbitR * 1.38;
            const ry = Math.sin(n.angle) * n.orbitR * 0.62;
            const cosR = Math.cos(-0.14);
            const sinR = Math.sin(-0.14);
            n.x = cx + rx * cosR - ry * sinR;
            n.y = cy + rx * sinR + ry * cosR;
          });

          // 绘制当前高亮星体相关的引力弧线
          const sel = nodes[selectedIdx];
          if (sel) {
            nodes.forEach((other, idx) => {
              if (idx === selectedIdx) return;
              if ((sel.card.links || []).includes(other.card.id)) {
                ctx.beginPath();
                ctx.moveTo(sel.x, sel.y);
                ctx.quadraticCurveTo(cx, cy - 12, other.x, other.y);
                ctx.strokeStyle = "rgba(255, 245, 230, 0.34)";
                ctx.lineWidth = 0.9;
                ctx.stroke();
              }
            });
          }

          // 绘制星体节点
          nodes.forEach((n, idx) => {
            const isSel = idx === selectedIdx || idx === hoverIdx;
            const r = isSel ? 4.4 : 2.8;
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.fillStyle = isSel ? "#fff5e6" : "rgba(255,255,255,0.82)";
            ctx.shadowColor = "rgba(255, 245, 230, 0.95)";
            ctx.shadowBlur = isSel ? 14 : 6;
            ctx.fill();
            ctx.shadowBlur = 0;

            if (isSel) {
              ctx.beginPath();
              ctx.arc(n.x, n.y, 10 + Math.sin(t * 0.005) * 1.5, 0, Math.PI * 2);
              ctx.strokeStyle = "rgba(255, 245, 230, 0.45)";
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          });
        }
      }
      requestAnimationFrame(draw);
    }

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      hoverIdx = nodes.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 18);
    });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = nodes.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 22);
      if (hit >= 0) {
        Haptics.tap();
        if (hit === selectedIdx) {
          openCardDetail(nodes[hit].card.id);
        } else {
          selectedIdx = hit;
          updateSelectedLabel();
        }
      } else {
        // 点击黑洞核心直接切入全屏星图
        if (Math.hypot(x - rect.width * 0.5, y - rect.height * 0.48) < 34) {
          Haptics.tap();
          switchTab("cosmos");
        }
      }
    });

    syncNodes();
    requestAnimationFrame(draw);
    return { syncNodes, resize };
  })();

  // ==================== 9. 星轨列表渲染 & 真实左右滑动手势 ====================
  function renderStream() {
    const active = getActiveCards();
    el.hsStarCount.textContent = `${String(active.length).padStart(2, "0")} STARS IN ORBIT`;
    el.hsLinkCount.textContent = `${countTotalLinks()} BI-LINKS`;

    let list = active.slice();
    if (state.streamFilter === "pinned") list = list.filter((c) => c.pinned);
    if (state.streamFilter === "mine") list = list.filter((c) => !c.isSample);
    if (state.streamFilter === "internalized") list = list.filter((c) => c.internalized);

    list.sort((a, b) => Number(b.pinned) - Number(a.pinned));

    if (list.length === 0) {
      el.cardStream.innerHTML = `
        <div style="text-align:center;padding:42px 16px;color:var(--ink-muted);font-size:12.5px;">
          <div style="width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,245,230,0.22);margin:0 auto 12px;"></div>
          当前轨道暂无星卡 · 点击底部 ✦ 记下第一条闪念
        </div>`;
      return;
    }

    el.cardStream.innerHTML = "";
    list.forEach((card) => {
      const row = document.createElement("div");
      row.className = "swipe-row";
      row.dataset.id = card.id;

      const linkNum = (card.links || []).filter((id) => getCardById(id) && !getCardById(id).archived).length;
      const isFresh = card.id === state.freshCardId;

      row.innerHTML = `
        <div class="swipe-bg mono">
          <div class="swipe-bg-left">✦ ${card.pinned ? "取消置顶" : "置顶星卡"}</div>
          <div class="swipe-bg-right">归档入库 ⇢</div>
        </div>
        <article class="star-card ${isFresh ? "fresh-glow" : ""}">
          <div class="sc-top">
            <span class="sc-orbit mono">
              <span class="sc-star-dot ${card.pinned ? "pinned" : ""}"></span>
              <span>ORBIT // ${escapeHtml(card.category)}</span>
            </span>
            <div class="sc-meta-right mono">
              ${isFresh ? '<span class="sc-badge">NEW</span>' : ""}
              ${card.internalized ? '<span class="sc-badge">✓ 内化</span>' : ""}
              <span>${escapeHtml(card.createdAt)}</span>
            </div>
          </div>
          <h3 class="sc-title">${escapeHtml(card.title)}</h3>
          <p class="sc-excerpt">${escapeHtml(card.takeaway || card.userNotes)}</p>
          <div class="sc-foot mono">
            <div class="sc-tags">${(card.tags || []).slice(0, 3).map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>
            <span class="sc-link-pill">✦ ${linkNum} 双链</span>
          </div>
        </article>`;

      attachSwipeGesture(row, card);
      el.cardStream.appendChild(row);
    });
  }

  function attachSwipeGesture(row, card) {
    const surface = row.querySelector(".star-card");
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let tracking = false;
    let lockedHorizontal = false;
    let moved = false;

    surface.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      tracking = true;
      lockedHorizontal = false;
      moved = false;
      surface.setPointerCapture(e.pointerId);
    });

    surface.addEventListener("pointermove", (e) => {
      if (!tracking) return;
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      if (!lockedHorizontal) {
        if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          lockedHorizontal = true;
          moved = true;
          surface.classList.add("dragging");
        } else if (Math.abs(deltaY) > 10) {
          tracking = false;
          return;
        }
      }
      if (lockedHorizontal) {
        dx = Math.max(-110, Math.min(110, deltaX * 0.85));
        surface.style.transform = `translateX(${dx}px)`;
        row.classList.toggle("swiping-right", dx > 22);
        row.classList.toggle("swiping-left", dx < -22);
      }
    });

    function finish() {
      if (!tracking) return;
      tracking = false;
      surface.classList.remove("dragging");
      row.classList.remove("swiping-right", "swiping-left");

      if (dx > 62) {
        // 右滑：置顶 / 取消置顶 + 5 秒撤销
        Haptics.dialTick();
        const prev = card.pinned;
        card.pinned = !prev;
        saveCards();
        renderAll();
        Island.showUndo(card.pinned ? "已置顶星卡" : "已取消置顶", () => {
          card.pinned = prev;
          saveCards();
          renderAll();
        });
      } else if (dx < -62) {
        // 左滑：归档 + 5 秒撤销
        Haptics.tap();
        card.archived = true;
        saveCards();
        renderAll();
        Island.showUndo("已移入星库归档区", () => {
          card.archived = false;
          saveCards();
          renderAll();
        });
      } else {
        surface.style.transform = "";
        if (!moved) {
          Haptics.tap();
          openCardDetail(card.id);
        }
      }
    }

    surface.addEventListener("pointerup", finish);
    surface.addEventListener("pointercancel", finish);
  }

  // 下拉唤起引力查找
  (() => {
    let pullStartY = 0;
    let pulling = false;
    el.streamScroll.addEventListener("pointerdown", (e) => {
      if (el.streamScroll.scrollTop <= 0 && !e.target.closest("button") && !e.target.closest("canvas")) {
        pullStartY = e.clientY;
        pulling = true;
      }
    });
    el.streamScroll.addEventListener("pointermove", (e) => {
      if (!pulling) return;
      const dy = e.clientY - pullStartY;
      if (dy > 26 && el.streamScroll.scrollTop <= 0) {
        el.pullIndicator.classList.add("visible");
        el.pullText.textContent = dy > 78 ? "松手立即唤起引力查找 ✦" : "下拉唤起引力查找与找灵感";
      } else {
        el.pullIndicator.classList.remove("visible");
      }
    });
    const endPull = (e) => {
      if (!pulling) return;
      pulling = false;
      const dy = e.clientY - pullStartY;
      el.pullIndicator.classList.remove("visible");
      if (dy > 78 && el.streamScroll.scrollTop <= 0) {
        Haptics.tap();
        openSearchOverlay();
      }
    };
    el.streamScroll.addEventListener("pointerup", endPull);
    el.streamScroll.addEventListener("pointercancel", endPull);
  })();

  // ==================== 10. 星库 Vault 渲染 ====================
  function renderVault() {
    // 星座光度热力点阵（56 个星点）
    el.vaultHeatmapGrid.innerHTML = "";
    const levels = [0, 1, 2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 2, 3];
    for (let i = 0; i < 42; i++) {
      const cell = document.createElement("span");
      const lv = (levels[i % levels.length] + (i + state.cards.length) % 3) % 4;
      cell.className = `star-cell ${lv > 0 ? "l" + lv : ""}`;
      el.vaultHeatmapGrid.appendChild(cell);
    }
    const activeCount = getActiveCards().length;
    el.vaultTotalMeta.textContent = `${activeCount} 颗活跃恒星`;
    el.vaultMagText.textContent = `MAG ${(82 + Math.min(16, activeCount * 1.2)).toFixed(1)}%`;

    // 受控星云目录
    el.nebulaStrip.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `nebula-chip ${state.vaultCategory === cat ? "active" : ""}`;
      const count = cat === "全部"
        ? activeCount
        : cat === "已归档"
          ? state.cards.filter((c) => c.archived).length
          : getActiveCards().filter((c) => c.category === cat).length;
      btn.textContent = `${cat} · ${count}`;
      btn.addEventListener("click", () => {
        Haptics.tap();
        state.vaultCategory = cat;
        state.vaultTag = null;
        renderVault();
      });
      el.nebulaStrip.appendChild(btn);
    });

    // 归一化标签
    const allTags = Array.from(new Set(state.cards.flatMap((c) => c.tags || [])));
    el.vaultTagStrip.innerHTML = "";
    allTags.slice(0, 10).forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `vtag-chip ${state.vaultTag === tag ? "active" : ""}`;
      btn.textContent = tag;
      btn.addEventListener("click", () => {
        Haptics.tap();
        state.vaultTag = state.vaultTag === tag ? null : tag;
        renderVault();
      });
      el.vaultTagStrip.appendChild(btn);
    });

    // 过滤星卡
    let items = state.vaultCategory === "已归档"
      ? state.cards.filter((c) => c.archived)
      : state.vaultCategory === "全部"
        ? getActiveCards()
        : getActiveCards().filter((c) => c.category === state.vaultCategory);

    if (state.vaultTag) {
      items = items.filter((c) => (c.tags || []).includes(state.vaultTag));
    }

    el.vaultList.innerHTML = "";
    if (items.length === 0) {
      el.vaultList.innerHTML = `<div style="text-align:center;padding:34px 12px;color:var(--ink-muted);font-size:12px;">当前星云目录暂无星卡</div>`;
      return;
    }

    items.forEach((card) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "star-card";
      node.style.textAlign = "left";
      node.innerHTML = `
        <div class="sc-top">
          <span class="sc-orbit mono"><span class="sc-star-dot ${card.pinned ? "pinned" : ""}"></span>${escapeHtml(card.category)}</span>
          <span class="sc-meta-right mono">${card.archived ? "已归档" : escapeHtml(card.createdAt)}</span>
        </div>
        <h3 class="sc-title">${escapeHtml(card.title)}</h3>
        <p class="sc-excerpt">${escapeHtml(card.takeaway || card.userNotes)}</p>`;
      node.addEventListener("click", () => {
        Haptics.tap();
        openCardDetail(card.id);
      });
      el.vaultList.appendChild(node);
    });
  }

  // ==================== 11. 全屏星图 Cosmos + 可旋转机械星盘旋钮 ====================
  const CosmosEngine = (() => {
    const canvas = el.cosmosCanvas;
    const ctx = canvas.getContext("2d");
    const dialCanvas = el.dialCanvas;
    const dctx = dialCanvas.getContext("2d");

    let simNodes = [];
    let dragNode = null;
    let panX = 0;
    let panY = -56;
    let zoom = 1;
    let isPanning = false;
    let panStartX = 0;
    let panStartY = 0;
    let dialVelocity = 0;
    let lastDetentStep = 0;

    function sync() {
      const cards = getActiveCards();
      const prevMap = new Map(simNodes.map((n) => [n.id, n]));
      simNodes = cards.map((card, i) => {
        const old = prevMap.get(card.id);
        const angle = (i / Math.max(1, cards.length)) * Math.PI * 2 - Math.PI * 0.5;
        const radius = 84 + (i % 3) * 42;
        return {
          id: card.id,
          card,
          baseAngle: angle,
          radius,
          x: old ? old.x : Math.cos(angle) * radius,
          y: old ? old.y : Math.sin(angle) * radius,
          vx: 0,
          vy: 0,
        };
      });
      if (!state.cosmosFocusId || !getCardById(state.cosmosFocusId)) {
        state.cosmosFocusId = simNodes[0] ? simNodes[0].id : null;
      }
      updateFocusLens();
    }

    function updateFocusLens() {
      const card = getCardById(state.cosmosFocusId) || getActiveCards()[0];
      if (!card) return;
      state.cosmosFocusId = card.id;
      const deg = ((Math.round(state.dialAngle) % 360) + 360) % 360;
      el.cflOrbit.textContent = `ORBIT // ${card.category}`;
      el.cflDegree.textContent = `${String(deg).padStart(3, "0")}° · G=${(card.gravity || 0.85).toFixed(2)}`;
      el.cflTitle.textContent = card.title;
      el.cflSummary.textContent = card.takeaway || card.userNotes;
    }

    function focusCard(id) {
      state.cosmosFocusId = id;
      const idx = simNodes.findIndex((n) => n.id === id);
      if (idx >= 0) {
        state.dialAngle = idx * (360 / Math.max(1, simNodes.length));
      }
      updateFocusLens();
    }

    function drawDial() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 320;
      const h = 170;
      if (dialCanvas.width !== w * dpr) {
        dialCanvas.width = w * dpr;
        dialCanvas.height = h * dpr;
      }
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h + 16;
      const R = 148;

      // 金属拉丝半露表盘底板
      const grad = dctx.createRadialGradient(cx, cy - 30, 18, cx, cy, R);
      grad.addColorStop(0, "rgba(44, 46, 56, 0.92)");
      grad.addColorStop(0.55, "rgba(22, 23, 30, 0.96)");
      grad.addColorStop(0.88, "rgba(38, 39, 48, 0.95)");
      grad.addColorStop(1, "rgba(12, 13, 18, 0.98)");

      dctx.beginPath();
      dctx.arc(cx, cy, R, Math.PI, 0);
      dctx.closePath();
      dctx.fillStyle = grad;
      dctx.fill();

      // 外圈微光边缘
      dctx.beginPath();
      dctx.arc(cx, cy, R, Math.PI, 0);
      dctx.strokeStyle = "rgba(255, 245, 230, 0.36)";
      dctx.lineWidth = 1.25;
      dctx.stroke();

      // 内圈轨道装饰环
      dctx.beginPath();
      dctx.arc(cx, cy, R - 34, Math.PI, 0);
      dctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      dctx.lineWidth = 0.8;
      dctx.stroke();

      // 随旋钮角度旋转的 72 道精密机械刻度
      const radOffset = (state.dialAngle * Math.PI) / 180;
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2 + radOffset;
        const x1 = cx + Math.cos(a) * (R - 4);
        const y1 = cy + Math.sin(a) * (R - 4);
        if (y1 > h + 4) continue;
        const major = i % 6 === 0;
        const len = major ? 15 : 8;
        const x2 = cx + Math.cos(a) * (R - 4 - len);
        const y2 = cy + Math.sin(a) * (R - 4 - len);
        dctx.beginPath();
        dctx.moveTo(x1, y1);
        dctx.lineTo(x2, y2);
        dctx.strokeStyle = major ? "rgba(255, 245, 230, 0.72)" : "rgba(255, 255, 255, 0.25)";
        dctx.lineWidth = major ? 1.3 : 0.8;
        dctx.stroke();
      }

      // 12 点钟炽白指示指针
      dctx.beginPath();
      dctx.moveTo(cx, cy - R - 2);
      dctx.lineTo(cx, cy - R + 24);
      dctx.strokeStyle = "#fff5e6";
      dctx.lineWidth = 2;
      dctx.shadowColor = "rgba(255, 245, 230, 0.9)";
      dctx.shadowBlur = 10;
      dctx.stroke();
      dctx.shadowBlur = 0;

      // 顶部发光指示圆点
      dctx.beginPath();
      dctx.arc(cx, cy - R + 28, 3.6, 0, Math.PI * 2);
      dctx.fillStyle = "#fff5e6";
      dctx.fill();

      const deg = ((Math.round(state.dialAngle) % 360) + 360) % 360;
      el.dialAngleLabel.textContent = `${String(deg).padStart(3, "0")}°`;
    }

    function drawCosmos(t) {
      if (state.activeTab === "cosmos") {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (Math.abs(canvas.width - rect.width * dpr) > 4) {
            canvas.width = Math.round(rect.width * dpr);
            canvas.height = Math.round(rect.height * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, rect.width, rect.height);

          // 旋钮惯性阻尼
          if (Math.abs(dialVelocity) > 0.04) {
            applyDialDelta(dialVelocity);
            dialVelocity *= 0.91;
          }

          const cx = rect.width * 0.5 + panX;
          const cy = rect.height * 0.42 + panY;
          const rotRad = (state.dialAngle * Math.PI) / 180;

          // 背景微弱极坐标刻度环
          [74, 122, 170].forEach((r, idx) => {
            ctx.beginPath();
            ctx.arc(cx, cy, r * zoom, 0, Math.PI * 2);
            ctx.strokeStyle = idx === 1 ? "rgba(255, 245, 230, 0.13)" : "rgba(255, 255, 255, 0.055)";
            ctx.lineWidth = 0.75;
            if (idx === 2) ctx.setLineDash([3, 5]);
            else ctx.setLineDash([]);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // 十字星盘基准线
          ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(cx - 190 * zoom, cy);
          ctx.lineTo(cx + 190 * zoom, cy);
          ctx.moveTo(cx, cy - 190 * zoom);
          ctx.lineTo(cx, cy + 190 * zoom);
          ctx.stroke();

          // 中央日食奇点
          const g = ctx.createRadialGradient(cx, cy, 12 * zoom, cx, cy, 62 * zoom);
          g.addColorStop(0, "rgba(255, 245, 230, 0.45)");
          g.addColorStop(0.5, "rgba(255, 245, 230, 0.09)");
          g.addColorStop(1, "rgba(3, 3, 5, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 62 * zoom, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cx, cy, 18 * zoom, 0, Math.PI * 2);
          ctx.fillStyle = "#030305";
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 245, 230, 0.85)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // 更新节点位置（带弹簧阻尼回弹）
          simNodes.forEach((n, idx) => {
            if (dragNode !== n) {
              const targetA = n.baseAngle + rotRad * 0.55 + Math.sin(t * 0.0005 + idx) * 0.05;
              const tx = Math.cos(targetA) * n.radius;
              const ty = Math.sin(targetA) * n.radius;
              n.vx += (tx - n.x) * 0.06;
              n.vy += (ty - n.y) * 0.06;
              n.vx *= 0.82;
              n.vy *= 0.82;
              n.x += n.vx;
              n.y += n.vy;
            }
          });

          // 绘制双向引力弧线
          const nodeMap = new Map(simNodes.map((n) => [n.id, n]));
          simNodes.forEach((n) => {
            (n.card.links || []).forEach((tid) => {
              const target = nodeMap.get(tid);
              if (!target || n.id > tid) return;
              const isFocusEdge = n.id === state.cosmosFocusId || tid === state.cosmosFocusId;
              const sx = cx + n.x * zoom;
              const sy = cy + n.y * zoom;
              const tx = cx + target.x * zoom;
              const ty = cy + target.y * zoom;
              const mx = (sx + tx) * 0.5 + (cy - (sy + ty) * 0.5) * 0.16;
              const my = (sy + ty) * 0.5 + ((sx + tx) * 0.5 - cx) * 0.16;

              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.quadraticCurveTo(mx, my, tx, ty);
              ctx.strokeStyle = isFocusEdge
                ? "rgba(255, 245, 230, 0.62)"
                : "rgba(255, 255, 255, 0.14)";
              ctx.lineWidth = isFocusEdge ? 1.3 : 0.75;
              ctx.stroke();
            });
          });

          // 绘制知识恒星节点
          simNodes.forEach((n) => {
            const sx = cx + n.x * zoom;
            const sy = cy + n.y * zoom;
            const isFocused = n.id === state.cosmosFocusId;
            const r = (isFocused ? 6.2 : 3.8) * zoom;

            if (isFocused) {
              ctx.beginPath();
              ctx.arc(sx, sy, (14 + Math.sin(t * 0.005) * 2) * zoom, 0, Math.PI * 2);
              ctx.strokeStyle = "rgba(255, 245, 230, 0.5)";
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fillStyle = isFocused ? "#fff5e6" : "#ffffff";
            ctx.shadowColor = "rgba(255, 245, 230, 0.95)";
            ctx.shadowBlur = isFocused ? 18 : 8;
            ctx.fill();
            ctx.shadowBlur = 0;

            // 简洁星体标签
            ctx.font = `${isFocused ? 500 : 400} ${isFocused ? 11.5 : 10}px -apple-system, "PingFang SC", sans-serif`;
            ctx.fillStyle = isFocused ? "rgba(255, 248, 236, 0.96)" : "rgba(240, 242, 248, 0.58)";
            ctx.textAlign = "center";
            const shortTitle = n.card.title.length > 9 ? n.card.title.slice(0, 9) + "…" : n.card.title;
            ctx.fillText(shortTitle, sx, sy + (isFocused ? 21 : 16));
          });

          drawDial();
        }
      }
      requestAnimationFrame(drawCosmos);
    }

    function applyDialDelta(deltaDeg) {
      state.dialAngle += deltaDeg;
      const step = Math.floor(state.dialAngle / 20);
      if (step !== lastDetentStep) {
        lastDetentStep = step;
        Haptics.dialTick();
        if (simNodes.length > 0) {
          const idx = ((step % simNodes.length) + simNodes.length) % simNodes.length;
          state.cosmosFocusId = simNodes[idx].id;
          updateFocusLens();
        }
      }
    }

    // 星图画布拖拽节点 / 平移
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const cx = rect.width * 0.5 + panX;
      const cy = rect.height * 0.42 + panY;

      const hit = simNodes.find((n) => Math.hypot(cx + n.x * zoom - px, cy + n.y * zoom - py) < 24);
      if (hit) {
        dragNode = hit;
        Haptics.tap();
        state.cosmosFocusId = hit.id;
        updateFocusLens();
      } else {
        isPanning = true;
        panStartX = px - panX;
        panStartY = py - panY;
      }
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (dragNode) {
        const cx = rect.width * 0.5 + panX;
        const cy = rect.height * 0.42 + panY;
        dragNode.x = (px - cx) / zoom;
        dragNode.y = (py - cy) / zoom;
      } else if (isPanning) {
        panX = Math.max(-140, Math.min(140, px - panStartX));
        panY = Math.max(-180, Math.min(120, py - panStartY));
      }
    });

    const endCanvas = () => {
      dragNode = null;
      isPanning = false;
    };
    canvas.addEventListener("pointerup", endCanvas);
    canvas.addEventListener("pointercancel", endCanvas);

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoom = Math.max(0.68, Math.min(1.55, zoom - e.deltaY * 0.0012));
    }, { passive: false });

    // 机械星盘旋钮拖拽交互
    (() => {
      let draggingDial = false;
      let lastX = 0;

      el.dialWheelArea.addEventListener("pointerdown", (e) => {
        draggingDial = true;
        lastX = e.clientX;
        dialVelocity = 0;
        el.dialWheelArea.setPointerCapture(e.pointerId);
      });
      el.dialWheelArea.addEventListener("pointermove", (e) => {
        if (!draggingDial) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        const deg = dx * 0.72;
        dialVelocity = deg;
        applyDialDelta(deg);
      });
      const stopDial = () => { draggingDial = false; };
      el.dialWheelArea.addEventListener("pointerup", stopDial);
      el.dialWheelArea.addEventListener("pointercancel", stopDial);
    })();

    el.cosmosResetBtn.addEventListener("click", () => {
      Haptics.tap();
      panX = 0;
      panY = -56;
      zoom = 1;
      Island.showMessage("星图视角已归位", 1400);
    });

    el.cosmosDialToggleBtn.addEventListener("click", () => {
      Haptics.tap();
      state.cosmosDialOpen = !state.cosmosDialOpen;
      el.views.cosmos.classList.toggle("dial-collapsed", !state.cosmosDialOpen);
      el.cosmosDialToggleBtn.classList.toggle("active", state.cosmosDialOpen);
    });

    el.cflOpenCardBtn.addEventListener("click", () => {
      if (state.cosmosFocusId) {
        Haptics.tap();
        openCardDetail(state.cosmosFocusId);
      }
    });

    el.cflCollideBtn.addEventListener("click", () => {
      if (state.cosmosFocusId) {
        Haptics.tap();
        sendCardToCollider(state.cosmosFocusId);
      }
    });

    sync();
    requestAnimationFrame(drawCosmos);
    return { sync, focusCard, updateFocusLens };
  })();

  // ==================== 12. 双星对撞 · 找灵感剧场 (Knowledge Collider) ====================
  const SparkEngine = (() => {
    const canvas = el.sparkCanvas;
    const ctx = canvas.getContext("2d");
    let phase = "idle"; // idle | colliding | burst
    let progress = 0;
    let waves = [];
    let sparks = [];
    let trailA = [];
    let trailB = [];

    function pickDefaultPair() {
      const active = getActiveCards();
      if (active.length < 2) return;
      if (!state.sparkA || !getCardById(state.sparkA)) state.sparkA = active[0].id;
      if (!state.sparkB || !getCardById(state.sparkB) || state.sparkB === state.sparkA) {
        const diff = active.find((c) => c.id !== state.sparkA && c.category !== getCardById(state.sparkA)?.category);
        state.sparkB = (diff || active[1]).id;
      }
      renderSlots();
    }

    function renderSlots() {
      const a = getCardById(state.sparkA);
      const b = getCardById(state.sparkB);
      if (a) {
        el.slotCatA.textContent = a.category;
        el.slotTitleA.textContent = a.title;
      }
      if (b) {
        el.slotCatB.textContent = b.category;
        el.slotTitleB.textContent = b.title;
      }
    }

    function cycleSlot(which) {
      const active = getActiveCards();
      if (active.length < 2) return;
      Haptics.tap();
      const curId = which === "A" ? state.sparkA : state.sparkB;
      const otherId = which === "A" ? state.sparkB : state.sparkA;
      let idx = active.findIndex((c) => c.id === curId);
      for (let step = 1; step <= active.length; step++) {
        const cand = active[(idx + step) % active.length];
        if (cand.id !== otherId) {
          if (which === "A") state.sparkA = cand.id;
          else state.sparkB = cand.id;
          break;
        }
      }
      renderSlots();
    }

    function randomizePair() {
      const active = getActiveCards();
      if (active.length < 2) return;
      Haptics.dialTick();
      const i = Math.floor(Math.random() * active.length);
      let j = Math.floor(Math.random() * active.length);
      if (j === i) j = (i + 1) % active.length;
      state.sparkA = active[i].id;
      state.sparkB = active[j].id;
      renderSlots();
      triggerCollision();
    }

    function generateCrossInsight(a, b) {
      const score = 89 + ((a.title.length + b.title.length) % 9);
      const title = `${a.category} × ${b.category}：反直觉跨界切入点`;
      const body = `将「${a.title}」的底层机制与「${b.title}」的结构耦合，可以跳过常规线性堆砌，构造低摩擦高回响的产品闭环。`;
      const points = [
        `核心交点：用「${a.tags?.[0] || "#结构化"}」替代机械整理，再以「${b.tags?.[0] || "#动态反馈"}」承接唤醒体验`,
        `反常识破局：与其增加新功能，不如把两者的衔接延迟压缩到 3 秒以内，让认知连接成为即时多巴胺`,
        `落地实验：围绕这两颗星卡直接生成一份 3 步方案大纲，并在本周内完成一次最小原型验证`,
      ];
      return { score, title, body, points, a, b };
    }

    function triggerCollision() {
      const a = getCardById(state.sparkA);
      const b = getCardById(state.sparkB);
      if (!a || !b) return;
      Haptics.captureStart();
      phase = "colliding";
      progress = 0;
      trailA = [];
      trailB = [];
      el.sparkResultLens.classList.remove("burst");
      el.srlBadge.textContent = "✦ 引力捕捉中 · 双星加速交汇";
      el.srlTitle.textContent = `${a.title.slice(0, 10)} ⟶ ◉ ⟵ ${b.title.slice(0, 10)}`;
      el.srlBody.textContent = "正在沿日食奇点引力轨道计算跨领域结构映射…";
      el.srlPoints.innerHTML = "";
      el.srlActions.classList.add("hidden");
    }

    function onImpact() {
      Haptics.collisionBoom();
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width * 0.5;
      const cy = rect.height * 0.44;

      waves.push({ r: 16, maxR: 220, alpha: 0.95 });
      waves.push({ r: 8, maxR: 150, alpha: 0.72 });
      waves.push({ r: 4, maxR: 96, alpha: 0.55 });

      for (let i = 0; i < 48; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 4.4;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          size: 1.2 + Math.random() * 2.2,
        });
      }

      const a = getCardById(state.sparkA);
      const b = getCardById(state.sparkB);
      if (!a || !b) return;
      const insight = generateCrossInsight(a, b);
      state.lastSparkInsight = insight;

      el.srlBadge.textContent = "✦ 跨界灵感切入点";
      el.srlScore.textContent = `匹配度 ${insight.score}%`;
      el.srlTitle.textContent = insight.title;
      el.srlBody.textContent = insight.body;
      el.srlPoints.innerHTML = insight.points.map((p) => `<div class="srl-point">${escapeHtml(p)}</div>`).join("");
      el.srlActions.classList.remove("hidden");
      el.sparkResultLens.classList.add("burst");
      Island.showMessage("双星对撞完成 · 已生成跨界灵感", 2200, true);
    }

    function draw(t) {
      if (state.activeTab === "spark") {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (Math.abs(canvas.width - rect.width * dpr) > 4) {
            canvas.width = Math.round(rect.width * dpr);
            canvas.height = Math.round(rect.height * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, rect.width, rect.height);

          const cx = rect.width * 0.5;
          const cy = rect.height * 0.44;

          // 外围引力轨道
          [66, 114, 156].forEach((r, idx) => {
            ctx.beginPath();
            ctx.ellipse(cx, cy, r, r * 0.64, idx === 1 ? 0.25 : -0.22, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 245, 230, 0.11)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
          });

          // 中央日食黑洞
          const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 88);
          g.addColorStop(0, phase === "burst" ? "rgba(255, 245, 230, 0.72)" : "rgba(255, 245, 230, 0.36)");
          g.addColorStop(0.5, "rgba(255, 245, 230, 0.08)");
          g.addColorStop(1, "rgba(3, 3, 5, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 88, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cx, cy, 24, 0, Math.PI * 2);
          ctx.fillStyle = "#030305";
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 245, 230, 0.9)";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // 计算双星坐标
          let ax, ay, bx, by;
          if (phase === "colliding") {
            progress += 0.028;
            const ease = progress * progress;
            const r = 132 * (1 - ease);
            const angA = -2.3 + progress * 4.2;
            const angB = 0.84 + progress * 4.2;
            ax = cx + Math.cos(angA) * r;
            ay = cy + Math.sin(angA) * r * 0.76;
            bx = cx + Math.cos(angB) * r;
            by = cy + Math.sin(angB) * r * 0.76;
            trailA.push({ x: ax, y: ay });
            trailB.push({ x: bx, y: by });
            if (trailA.length > 20) trailA.shift();
            if (trailB.length > 20) trailB.shift();

            if (progress >= 1) {
              phase = "burst";
              onImpact();
            }
          } else {
            const slowA = t * 0.0008 - 2.3;
            const slowB = t * 0.0008 + 0.84;
            ax = cx + Math.cos(slowA) * 124;
            ay = cy + Math.sin(slowA) * 82;
            bx = cx + Math.cos(slowB) * 124;
            by = cy + Math.sin(slowB) * 82;
          }

          // 绘制加速光尾
          [trailA, trailB].forEach((trail) => {
            if (trail.length > 2) {
              ctx.beginPath();
              trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
              ctx.strokeStyle = "rgba(255, 245, 230, 0.65)";
              ctx.lineWidth = 2.2;
              ctx.stroke();
            }
          });

          // 绘制双星本体
          if (phase !== "burst" || waves.length === 0) {
            [[ax, ay], [bx, by]].forEach(([x, y]) => {
              ctx.beginPath();
              ctx.arc(x, y, 5.2, 0, Math.PI * 2);
              ctx.fillStyle = "#ffffff";
              ctx.shadowColor = "rgba(255, 245, 230, 0.95)";
              ctx.shadowBlur = 16;
              ctx.fill();
              ctx.shadowBlur = 0;
            });
          }

          // 绘制碰撞引力波
          for (let i = waves.length - 1; i >= 0; i--) {
            const wv = waves[i];
            wv.r += (wv.maxR - wv.r) * 0.11;
            wv.alpha *= 0.93;
            if (wv.alpha < 0.02) {
              waves.splice(i, 1);
              continue;
            }
            ctx.beginPath();
            ctx.arc(cx, cy, wv.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 245, 230, ${wv.alpha})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          // 绘制迸发粒子
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vx *= 0.95;
            sp.vy *= 0.95;
            sp.life *= 0.94;
            if (sp.life < 0.03) {
              sparks.splice(i, 1);
              continue;
            }
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 245, 230, ${sp.life})`;
            ctx.fill();
          }

          if (phase === "burst" && waves.length === 0 && sparks.length === 0) {
            phase = "idle";
          }
        }
      }
      requestAnimationFrame(draw);
    }

    el.slotStarA.addEventListener("click", () => cycleSlot("A"));
    el.slotStarB.addEventListener("click", () => cycleSlot("B"));
    el.fireCollisionBtn.addEventListener("click", triggerCollision);
    el.sparkRandomBtn.addEventListener("click", randomizePair);

    el.saveSparkInsightBtn.addEventListener("click", () => {
      const ins = state.lastSparkInsight;
      if (!ins) return;
      Haptics.photonWhoosh();
      const newCard = {
        id: "star-" + Date.now(),
        title: ins.title,
        category: ins.a.category,
        type: "synthesis",
        isSample: false,
        pinned: false,
        archived: false,
        internalized: false,
        gravity: 0.95,
        createdAt: "刚刚 · 灵感碰撞",
        tags: ["#双星对撞", "#跨界灵感"],
        takeaway: ins.body,
        outline: ins.points.map((pt, i) => ({
          text: pt,
          anchor: `[灵感 #${i + 1}]`,
          quote: `由「${ins.a.title}」×「${ins.b.title}」跨界碰撞生成。`,
        })),
        userNotes: `源于 [[${ins.a.title}]] 与 [[${ins.b.title}]] 的引力碰撞灵感。`,
        links: [ins.a.id, ins.b.id],
      };
      // 双向建立链接
      ins.a.links = Array.from(new Set([...(ins.a.links || []), newCard.id]));
      ins.b.links = Array.from(new Set([...(ins.b.links || []), newCard.id]));
      commitNewCardWithPhoton(newCard, el.iphoneScreen.clientWidth * 0.5, el.iphoneScreen.clientHeight * 0.72);
    });

    el.sendSparkToAgentBtn.addEventListener("click", () => {
      Haptics.tap();
      openAgentSheet();
      if (state.lastSparkInsight) {
        runAgentCommand("outline", `基于刚生成的「${state.lastSparkInsight.title}」展开一份 3 步方案树状大纲`);
      }
    });

    pickDefaultPair();
    requestAnimationFrame(draw);
    return { pickDefaultPair, triggerCollision, randomizePair, renderSlots };
  })();

  function sendCardToCollider(cardId) {
    state.sparkA = cardId;
    const other = getActiveCards().find((c) => c.id !== cardId && c.category !== getCardById(cardId)?.category)
      || getActiveCards().find((c) => c.id !== cardId);
    if (other) state.sparkB = other.id;
    closeCardDetail();
    switchTab("spark");
    SparkEngine.renderSlots();
    setTimeout(() => SparkEngine.triggerCollision(), 240);
  }

  // ==================== 13. 长按 ✦ 语音捕星 & 光子坍缩飞入灵动岛 ====================
  const VoiceCapture = (() => {
    const canvas = el.voiceWaveCanvas;
    const ctx = canvas.getContext("2d");
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let holdTimer = null;
    let isRecording = false;
    let isCancelling = false;
    let startY = 0;
    let recStartTime = 0;
    let rafId = null;
    let transcriptText = "";
    let fullTargetText = "";
    let recognition = null;
    let usingRealMic = false;
    let liveFinalText = "";
    let liveInterimText = "";

    function drawWave(t) {
      if (!isRecording) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const elapsed = (performance.now() - recStartTime) / 1000;
      el.voiceTimer.textContent = `00:${elapsed < 10 ? "0" : ""}${elapsed.toFixed(1)}`;

      if (usingRealMic) {
        transcriptText = (liveFinalText + liveInterimText).trim();
        el.voiceTranscript.textContent = transcriptText || "正在通过麦克风实时收音…请直接说话";
      } else {
        const charCount = Math.min(fullTargetText.length, Math.floor(elapsed * 14));
        transcriptText = fullTargetText.slice(0, charCount);
        el.voiceTranscript.textContent = transcriptText || "正在倾听你的灵感闪念…";
      }

      // 绘制银白精密振幅条
      const bars = 46;
      const gap = w / bars;
      for (let i = 0; i < bars; i++) {
        const distCenter = 1 - Math.abs(i - bars / 2) / (bars / 2);
        const wave = Math.sin(t * 0.012 + i * 0.45) * 0.5 + 0.5;
        const wave2 = Math.cos(t * 0.019 - i * 0.3) * 0.5 + 0.5;
        const amp = Math.max(4, (wave * 0.65 + wave2 * 0.35) * 44 * (0.35 + distCenter * 0.85));
        const x = i * gap + gap * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.5 - amp * 0.5);
        ctx.lineTo(x, h * 0.5 + amp * 0.5);
        ctx.strokeStyle = isCancelling
          ? `rgba(228, 120, 120, ${0.4 + distCenter * 0.55})`
          : `rgba(255, 245, 230, ${0.32 + distCenter * 0.65})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      rafId = requestAnimationFrame(drawWave);
    }

    function startRecording() {
      isRecording = true;
      isCancelling = false;
      recStartTime = performance.now();
      fullTargetText = VOICE_SAMPLES[state.voiceSampleIdx % VOICE_SAMPLES.length];
      state.voiceSampleIdx += 1;
      transcriptText = "";
      liveFinalText = "";
      liveInterimText = "";
      usingRealMic = false;

      if (aiConfig.realVoice && SpeechRec && !DEMO.on) {
        try {
          recognition = new SpeechRec();
          recognition.lang = "zh-CN";
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.onresult = (event) => {
            let fin = "";
            let inter = "";
            for (let i = 0; i < event.results.length; i++) {
              const seg = event.results[i][0]?.transcript || "";
              if (event.results[i].isFinal) fin += seg;
              else inter += seg;
            }
            liveFinalText = fin;
            liveInterimText = inter;
          };
          recognition.onerror = () => {
            usingRealMic = false;
          };
          recognition.start();
          usingRealMic = true;
        } catch {
          usingRealMic = false;
        }
      }

      Haptics.captureStart();
      el.captureOrbBtn.classList.add("holding");
      el.voiceSheet.classList.remove("hidden", "cancel-hover");
      el.voiceCancelZone.textContent = usingRealMic
        ? "真机收音中 · 松手坍缩入轨 · 上滑取消"
        : "松手坍缩飞入灵动岛 · 上滑取消";
      rafId = requestAnimationFrame(drawWave);
    }

    function stopRecording(commit = true) {
      if (!isRecording) return;
      isRecording = false;
      cancelAnimationFrame(rafId);
      if (recognition) {
        try {
          recognition.stop();
        } catch {}
        recognition = null;
      }
      el.captureOrbBtn.classList.remove("holding");
      el.voiceSheet.classList.add("hidden");

      if (!commit || isCancelling) {
        Haptics.tap();
        Island.showMessage("已取消语音录入 · 草稿安全保护", 1800);
        return;
      }

      const spoken = (liveFinalText + liveInterimText).trim();
      const finalBody = usingRealMic && spoken.length >= 2
        ? spoken
        : (transcriptText.length >= 10 ? transcriptText : fullTargetText);
      const newCard = buildCardFromText(finalBody, "voice");
      const rect = el.iphoneScreen.getBoundingClientRect();
      commitNewCardWithPhoton(newCard, rect.width * 0.5, rect.height - 130);
    }

    // 绑定中央 ✦ 按钮：轻点打开速记半屏，长按 180ms 进入语音捕星
    el.captureOrbBtn.addEventListener("contextmenu", (e) => e.preventDefault());
    el.captureOrbBtn.addEventListener("pointerdown", (e) => {
      startY = e.clientY;
      el.captureOrbBtn.setPointerCapture(e.pointerId);
      holdTimer = setTimeout(() => {
        holdTimer = null;
        startRecording();
      }, 180);
    });

    el.captureOrbBtn.addEventListener("pointermove", (e) => {
      if (!isRecording) return;
      const dy = startY - e.clientY;
      const cancelNow = dy > 68;
      if (cancelNow !== isCancelling) {
        isCancelling = cancelNow;
        Haptics.dialTick();
        el.voiceSheet.classList.toggle("cancel-hover", isCancelling);
        el.voiceCancelZone.textContent = isCancelling ? "松手取消本次录音" : "松手坍缩飞入灵动岛 · 上滑取消";
      }
    });

    const releaseOrb = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
        Haptics.tap();
        openCaptureSheet(null);
      } else if (isRecording) {
        stopRecording(!isCancelling);
      }
    };
    el.captureOrbBtn.addEventListener("pointerup", releaseOrb);
    el.captureOrbBtn.addEventListener("pointercancel", () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (isRecording) stopRecording(false);
    });

    // 桌面导览一键演示：自动演示 2.4 秒语音录入 + 飞入灵动岛
    function playAutoDemo() {
      if (isRecording) return;
      switchTab("stream");
      startRecording();
      setTimeout(() => {
        if (isRecording) stopRecording(true);
      }, 2400);
    }

    // 演示中断时静默收起录音面板，不提示、不提交
    function cancelQuiet() {
      if (!isRecording) return;
      isRecording = false;
      cancelAnimationFrame(rafId);
      el.captureOrbBtn.classList.remove("holding");
      el.voiceSheet.classList.add("hidden");
    }

    return { playAutoDemo, hold: startRecording, release: stopRecording, cancelQuiet, isHolding: () => isRecording };
  })();

  // ==================== 14. 极速落笔 / 原生分享半屏 & 300ms 草稿防丢 ====================
  let draftDebounce = null;

  function openCaptureSheet(shareArticle = null) {
    state.pendingShareArticle = shareArticle;
    el.captureBackdrop.classList.remove("hidden");

    if (shareArticle) {
      el.csModeTag.textContent = "IOS SHARE EXTENSION // 3 秒原生分享捕星";
      el.shareSourcePill.classList.remove("hidden");
      el.sspDomain.textContent = shareArticle.domain;
      el.sspTitle.textContent = shareArticle.title;
      el.captureTextarea.value = "很有启发，顺手收进星盘并关联 [[注意力是学习的第一道窄门]]。";
      el.csDraftBadge.textContent = "已附带离线快照";
    } else {
      el.csModeTag.textContent = "QUICK CAPTURE // 1 步极速落笔";
      el.shareSourcePill.classList.add("hidden");
      const savedDraft = localStorage.getItem(DRAFT_KEY) || "";
      el.captureTextarea.value = savedDraft;
      el.csDraftBadge.textContent = savedDraft ? "已自动恢复上次草稿" : "300MS 防丢就绪";
    }
    setTimeout(() => el.captureTextarea.focus(), 80);
  }

  function closeCaptureSheet() {
    el.captureBackdrop.classList.add("hidden");
    el.wikilinkSuggest.classList.add("hidden");
  }

  el.captureBackdrop.addEventListener("click", (e) => {
    if (e.target === el.captureBackdrop) {
      if (!state.pendingShareArticle && el.captureTextarea.value.trim()) {
        localStorage.setItem(DRAFT_KEY, el.captureTextarea.value);
        Island.showMessage("草稿已 300ms 自动落盘防丢", 1800);
      }
      closeCaptureSheet();
    }
  });

  el.captureTextarea.addEventListener("input", () => {
    const val = el.captureTextarea.value;
    el.csDraftBadge.textContent = "正在落盘…";
    clearTimeout(draftDebounce);
    draftDebounce = setTimeout(() => {
      if (!state.pendingShareArticle) {
        localStorage.setItem(DRAFT_KEY, val);
      }
      el.csDraftBadge.textContent = val.trim() ? "✓ 本地草稿已防丢保存" : "300MS 防丢就绪";
    }, 300);

    // [[ 双链即时联想
    const match = val.match(/\[\[([^\]]*)$/);
    if (match) {
      const q = match[1].trim().toLowerCase();
      const hits = getActiveCards().filter((c) => c.title.toLowerCase().includes(q)).slice(0, 4);
      if (hits.length > 0) {
        el.wikilinkSuggest.innerHTML = "";
        hits.forEach((h) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "ws-item";
          b.innerHTML = `<span>${escapeHtml(h.title)}</span><span class="mono muted">${escapeHtml(h.category)}</span>`;
          b.addEventListener("click", () => {
            Haptics.tap();
            el.captureTextarea.value = val.replace(/\[\[([^\]]*)$/, `[[${h.title}]] `);
            el.wikilinkSuggest.classList.add("hidden");
            el.captureTextarea.focus();
          });
          el.wikilinkSuggest.appendChild(b);
        });
        el.wikilinkSuggest.classList.remove("hidden");
        return;
      }
    }
    el.wikilinkSuggest.classList.add("hidden");
  });

  el.csInsertLink.addEventListener("click", () => {
    Haptics.tap();
    el.captureTextarea.value += "[[";
    el.captureTextarea.dispatchEvent(new Event("input"));
    el.captureTextarea.focus();
  });

  el.csInsertTag.addEventListener("click", () => {
    Haptics.tap();
    el.captureTextarea.value += " #日食视界 ";
    el.captureTextarea.focus();
  });

  el.csFillLongText.addEventListener("click", () => {
    Haptics.tap();
    el.captureTextarea.value =
      "深度复盘：当成年人在通勤碎片时间读完一篇干货文章时，最容易陷入“收藏即学会”的错觉。如果知识库能在 3 秒内自动做三件事——第一提取 60 字核心结论，第二保留原文页码和段落快照防 404，第三强制寻找最多 3 条高置信度历史旧卡建立 [[大语言模型与语义拓扑知识图谱]] 双链——知识就会真正生长成自己的思考网络。#知识内化 #AI提炼";
    el.captureTextarea.dispatchEvent(new Event("input"));
  });

  el.csSubmitBtn.addEventListener("click", () => {
    const text = el.captureTextarea.value.trim();
    if (!text && !state.pendingShareArticle) {
      Island.showMessage("先记下一句想法再入轨", 1600);
      return;
    }

    let newCard;
    if (state.pendingShareArticle) {
      const a = state.pendingShareArticle;
      newCard = {
        id: "star-" + Date.now(),
        title: a.title,
        category: a.category,
        type: "article",
        isSample: false,
        pinned: false,
        archived: false,
        internalized: false,
        gravity: 0.92,
        createdAt: "刚刚 · 原生分享",
        tags: a.tags.slice(),
        takeaway: a.takeaway,
        outline: a.outline.slice(),
        userNotes: text || "通过 iOS 原生分享秒存入轨。",
        links: extractLinksFromText(text),
      };
    } else {
      newCard = buildCardFromText(text, "quick_note");
      localStorage.removeItem(DRAFT_KEY);
    }

    closeCaptureSheet();
    const rect = el.iphoneScreen.getBoundingClientRect();
    commitNewCardWithPhoton(newCard, rect.width * 0.5, rect.height * 0.72);
  });

  function extractLinksFromText(text) {
    const linked = [];
    const regex = /\[\[([^\]]+)\]\]/g;
    let m;
    while ((m = regex.exec(text)) !== null) {
      const hit = state.cards.find((c) => c.title.includes(m[1]) || m[1].includes(c.title));
      if (hit) linked.push(hit.id);
    }
    // AI 自动补齐至少 1~2 条语义双链
    if (linked.length === 0 && getActiveCards().length > 0) {
      linked.push(getActiveCards()[0].id);
      if (getActiveCards()[1]) linked.push(getActiveCards()[1].id);
    }
    return Array.from(new Set(linked)).slice(0, 3);
  }

  function inferCategory(text) {
    if (/模型|AI|Agent|RAG|图谱|拓扑|算力|Diff/i.test(text)) return "AI 架构";
    if (/注意|记忆|多巴胺|认知|心理|大脑|学习/.test(text)) return "认知科学";
    if (/留存|产品|商业|增长|数值|打卡|用户/.test(text)) return "产品商业";
    return "创作表达";
  }

  function buildCardFromText(text, sourceType) {
    const clean = text.replace(/\s+/g, " ").trim();
    const isShort = clean.length < 150;
    const cat = inferCategory(clean);
    const title = clean.slice(0, 22) + (clean.length > 22 ? "…" : "");
    const tagMatches = clean.match(/#[^\s#]+/g) || [];
    const tags = Array.from(new Set([...tagMatches, sourceType === "voice" ? "#语音闪念" : isShort ? "#极速闪念" : "#四段提炼"])).slice(0, 3);
    const links = extractLinksFromText(clean);

    return {
      id: "star-" + Date.now(),
      title,
      category: cat,
      type: sourceType,
      isSample: false,
      pinned: false,
      archived: false,
      internalized: false,
      gravity: 0.91,
      createdAt: sourceType === "voice" ? "刚刚 · 语音捕星" : "刚刚",
      tags,
      takeaway: isShort
        ? clean
        : `AI 四段提炼主旨：${clean.slice(0, 62)}…`,
      outline: isShort
        ? [
            {
              text: "短闪念（<150 字）已触发直通旁路，100% 保留你的原始语感不强行扩写",
              anchor: sourceType === "voice" ? "[原声 00:08]" : "[原话直通]",
              quote: clean,
            },
          ]
        : [
            { text: "核心论点已结构化浓缩，并与历史高置信度旧卡建立双向引力轨道", anchor: "[§1]", quote: clean.slice(0, 120) },
            { text: "系统已自动归一化标签并纳入 1/3/7/21 天无负罪感温故池", anchor: "[§2]", quote: clean },
          ],
      userNotes: clean,
      links,
    };
  }

  function finalizeNewCard(newCard, statusPrefix) {
    if (demoExpired(newCard)) return;
    (newCard.links || []).forEach((tid) => {
      const target = getCardById(tid);
      if (target) {
        target.links = Array.from(new Set([...(target.links || []), newCard.id]));
      }
    });
    state.cards.unshift(newCard);
    state.freshCardId = newCard.id;
    saveCards();
    switchTab("stream");
    renderAll();
    el.streamScroll.scrollTo({ top: 0, behavior: "smooth" });
    Haptics.dialTick();
    Island.showMessage(`${statusPrefix} · 已织就 ${(newCard.links || []).length} 条双链`, 2600, true);
    setTimeout(() => {
      if (state.freshCardId === newCard.id) {
        state.freshCardId = null;
      }
    }, 4200);
  }

  // 核心招牌动画：光子流线飞入灵动岛 → 云端或本地 AI 提炼建链 → 新星卡点亮星轨
  function commitNewCardWithPhoton(newCard, startX, startY) {
    if (DEMO.on) newCard.demoGen = DEMO.gen;
    Haptics.photonWhoosh();
    FxEngine.launchPhotonToIsland(startX, startY, () => {
      if (demoExpired(newCard)) return;
      if (MoteAI.isConfigured() && !DEMO.on) {
        let pct = 18;
        Island.showProgress("✦ 云端 AI 提炼与织链中…", pct);
        const tickTimer = setInterval(() => {
          pct = Math.min(88, pct + 10);
          Island.showProgress("✦ 云端 AI 提炼与织链中…", pct);
        }, 320);

        MoteAI.distill(newCard.userNotes || newCard.title, newCard.type, state.cards)
          .then((aiData) => {
            clearInterval(tickTimer);
            if (aiData) {
              newCard.title = aiData.title || newCard.title;
              newCard.category = aiData.category || newCard.category;
              newCard.tags = aiData.tags?.length ? aiData.tags : newCard.tags;
              newCard.takeaway = aiData.takeaway || newCard.takeaway;
              newCard.outline = aiData.outline?.length ? aiData.outline : newCard.outline;
              newCard.links = Array.isArray(aiData.links) ? aiData.links : newCard.links;
            }
            Island.showProgress("✦ 云端 AI 提炼完成", 100);
            setTimeout(() => finalizeNewCard(newCard, "云端 AI 入轨"), 200);
          })
          .catch(() => {
            clearInterval(tickTimer);
            Island.showProgress("✦ 离线回退本地入轨", 100);
            setTimeout(() => finalizeNewCard(newCard, "本地引擎入轨"), 200);
          });
        return;
      }

      let pct = 18;
      Island.showProgress("✦ AI 提炼与织链中…", pct);
      const timer = setInterval(() => {
        pct = Math.min(100, pct + 24);
        Island.showProgress("✦ AI 提炼与织链中…", pct);
        if (pct >= 100) {
          clearInterval(timer);
          finalizeNewCard(newCard, "新星点亮");
        }
      }, 240);
    });
  }

  // ==================== 15. 星卡精读舱 & 320ms 原地坍缩进星图 ====================
  function openCardDetail(cardId) {
    const card = getCardById(cardId);
    if (!card) return;
    state.selectedCardId = cardId;

    el.dtCoord.textContent = `ORBIT // ${card.category}`;
    el.detailBadges.innerHTML = (card.tags || [])
      .map((t) => `<span class="sc-badge">${escapeHtml(t)}</span>`)
      .join("");
    el.detailTitle.textContent = card.title;
    el.detailMeta.textContent = `${card.createdAt} · 引力值 G=${(card.gravity || 0.85).toFixed(2)} · ${card.internalized ? "已内化恒星" : "活跃星卡"}`;

    el.detailTakeaway.textContent = card.takeaway || card.userNotes;
    el.detailOutline.innerHTML = "";
    (card.outline || []).forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `${escapeHtml(item.text)} <button type="button" class="cite-anchor">${escapeHtml(item.anchor)}</button>`;
      li.querySelector(".cite-anchor").addEventListener("click", () => {
        Haptics.tap();
        openSourceModal(item.anchor, card.title, item.quote);
      });
      el.detailOutline.appendChild(li);
    });

    el.detailNotesInput.value = card.userNotes || "";
    el.noteSaveStatus.textContent = "已同步 · 物理隔离";

    // 双链列表
    const linkedCards = (card.links || []).map(getCardById).filter((c) => c && !c.archived);
    el.detailLinkCount.textContent = `${linkedCards.length} 条引力边`;
    el.detailBilinkList.innerHTML = "";
    if (linkedCards.length === 0) {
      el.detailBilinkList.innerHTML = `<div class="muted" style="font-size:12px;">暂无关联星卡，可在笔记中输入 [[标题]] 手动建链</div>`;
    } else {
      linkedCards.forEach((lc) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bilink-item";
        btn.innerHTML = `<span class="bi-title">[[${escapeHtml(lc.title)}]]</span><span class="bi-rel mono">${escapeHtml(lc.category)} →</span>`;
        btn.addEventListener("click", () => {
          Haptics.tap();
          openCardDetail(lc.id);
        });
        el.detailBilinkList.appendChild(btn);
      });
    }

    el.detailInternalizeBtn.textContent = card.internalized ? "✓ 已内化恒星" : "✓ 标记已内化";
    el.detailPinBtn.textContent = card.pinned ? "取消置顶" : "置顶星卡";

    el.detailOverlay.classList.remove("hidden");
    el.agentFab.classList.add("hidden-fab");
  }

  function closeCardDetail() {
    el.detailOverlay.classList.add("hidden");
    el.agentFab.classList.remove("hidden-fab");
  }

  // 320ms 原地空间坍缩入星图
  function triggerPinchCollapseToCosmos() {
    const id = state.selectedCardId;
    if (!id) return;
    Haptics.photonWhoosh();
    el.collapseTransition.classList.remove("hidden");
    requestAnimationFrame(() => el.collapseTransition.classList.add("active"));

    setTimeout(() => {
      closeCardDetail();
      switchTab("cosmos");
      CosmosEngine.focusCard(id);
    }, 220);

    setTimeout(() => {
      el.collapseTransition.classList.remove("active");
      setTimeout(() => el.collapseTransition.classList.add("hidden"), 240);
    }, 420);
  }

  el.closeDetailBtn.addEventListener("click", () => {
    Haptics.tap();
    closeCardDetail();
  });

  el.pinchCollapseBtn.addEventListener("click", triggerPinchCollapseToCosmos);

  // 个人手写笔记 300ms 毫秒防丢实时落盘
  let detailSaveTimer = null;
  el.detailNotesInput.addEventListener("input", () => {
    const card = getCardById(state.selectedCardId);
    if (!card) return;
    el.noteSaveStatus.textContent = "落盘中…";
    clearTimeout(detailSaveTimer);
    detailSaveTimer = setTimeout(() => {
      card.userNotes = el.detailNotesInput.value;
      saveCards();
      el.noteSaveStatus.textContent = "✓ 300ms 已防丢保存";
    }, 300);
  });

  el.redictillBtn.addEventListener("click", () => {
    const card = getCardById(state.selectedCardId);
    if (!card) return;
    Haptics.tap();
    Island.showProgress("✦ 重新提炼中（手写区锁定）", 48);
    setTimeout(() => {
      Island.showMessage("提炼已刷新 · 个人思考区零覆盖", 2200, true);
    }, 760);
  });

  el.detailInternalizeBtn.addEventListener("click", () => {
    const card = getCardById(state.selectedCardId);
    if (!card) return;
    Haptics.dialTick();
    card.internalized = !card.internalized;
    card.gravity = Math.min(0.99, (card.gravity || 0.85) + 0.03);
    saveCards();
    renderAll();
    openCardDetail(card.id);
    Island.showMessage(card.internalized ? "已点亮为常亮内化恒星 ✦" : "已恢复常规温故周期", 2000, true);
  });

  el.detailPinBtn.addEventListener("click", () => {
    const card = getCardById(state.selectedCardId);
    if (!card) return;
    Haptics.tap();
    card.pinned = !card.pinned;
    saveCards();
    renderAll();
    openCardDetail(card.id);
    Island.showMessage(card.pinned ? "已置顶至星轨顶部" : "已取消置顶", 1600);
  });

  el.detailCollideBtn.addEventListener("click", () => {
    if (state.selectedCardId) sendCardToCollider(state.selectedCardId);
  });

  // 原件溯源切片核验
  function openSourceModal(anchor, title, quote) {
    el.sourceAnchorTag.textContent = `L0 SOURCE ASSET // ${anchor}`;
    el.sourceHeading.textContent = title;
    el.sourceQuote.textContent = quote;
    el.sourceBackdrop.classList.remove("hidden");
  }
  el.closeSourceBtn.addEventListener("click", () => {
    Haptics.tap();
    el.sourceBackdrop.classList.add("hidden");
  });
  el.sourceBackdrop.addEventListener("click", (e) => {
    if (e.target === el.sourceBackdrop) el.sourceBackdrop.classList.add("hidden");
  });

  // ==================== 16. 知微管家 Agent & Diff 光学预览镜片 ====================
  function initAgentWelcome() {
    el.agentStream.innerHTML = `
      <div class="ag-msg">
        <div class="ag-role mono">MOTE BUTLER // 光谱索引就绪</div>
        已扫描当前 ${getActiveCards().length} 张星卡与 ${countTotalLinks()} 条引力双链。所有写操作均会先弹出 <strong>光学 Diff 预览镜片</strong>，由你确认后才生效。
      </div>`;
  }

  function openAgentSheet() {
    if (!el.agentStream.children.length) initAgentWelcome();
    el.agentBackdrop.classList.remove("hidden");
  }

  function closeAgentSheet() {
    el.agentBackdrop.classList.add("hidden");
  }

  function renderLiveAgentResponse(aMsg, data) {
    if (data.mode === "diff") {
      const proposals = Array.isArray(data.proposals) ? data.proposals : [];
      const rowsHtml = proposals.length
        ? proposals
            .map((p) => `<div class="dl-row"><span>${escapeHtml(p.label || p.detail || "星轨调整")}</span><span>${escapeHtml(p.score ? `Rerank ${p.score}` : (p.newCategory || p.addTag || "预览"))}</span></div>`)
            .join("")
        : `<div class="dl-row"><span>当前星库已高度收敛</span><span>无需改动</span></div>`;

      aMsg.innerHTML = `
        <div class="ag-role mono">MOTE BUTLER · LIVE CLOUD DIFF</div>
        <div>${escapeHtml(data.summary || "已完成真实光谱扫描，确认后生效：")}</div>
        <div class="diff-lens">
          <div class="dl-head mono">
            <span>${escapeHtml(data.diffTitle || "云端 AI 变更预览")}</span>
            <span>安全预览态</span>
          </div>
          <div class="dl-items">${rowsHtml}</div>
          ${proposals.length ? `<div class="dl-actions"><button type="button" class="lens-btn primary dl-apply">确认应用</button><button type="button" class="lens-btn dl-cancel">撤销</button></div>` : ""}
          <div class="dl-status mono hidden"></div>
        </div>`;

      const lens = aMsg.querySelector(".diff-lens");
      const applyBtn = lens.querySelector(".dl-apply");
      const cancelBtn = lens.querySelector(".dl-cancel");
      const statusEl = lens.querySelector(".dl-status");

      if (applyBtn) {
        applyBtn.addEventListener("click", () => {
          Haptics.photonWhoosh();
          const backup = JSON.stringify(state.cards);
          proposals.forEach((p) => {
            if (data.diffType === "bilinks" && p.fromId && p.toId && p.fromId !== p.toId) {
              const cA = getCardById(p.fromId);
              const cB = getCardById(p.toId);
              if (cA && cB) {
                cA.links = Array.from(new Set([...(cA.links || []), cB.id]));
                cB.links = Array.from(new Set([...(cB.links || []), cA.id]));
              }
            } else if (p.cardId) {
              const target = getCardById(p.cardId);
              if (target) {
                if (p.newCategory && CATEGORIES.includes(p.newCategory)) target.category = p.newCategory;
                if (p.addTag) target.tags = Array.from(new Set([...(target.tags || []), p.addTag])).slice(0, 4);
              }
            }
          });
          saveCards();
          renderAll();
          lens.querySelector(".dl-actions").classList.add("hidden");
          statusEl.textContent = "✓ 云端 AI 提案已落库生效 · 星图已刷新";
          statusEl.classList.remove("hidden");
          Island.showUndo("知微管家变更已生效", () => {
            state.cards = JSON.parse(backup);
            saveCards();
            renderAll();
          });
        });
      }
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          Haptics.tap();
          lens.querySelector(".dl-actions").classList.add("hidden");
          statusEl.textContent = "已取消本次预览 · 知识库零改动";
          statusEl.classList.remove("hidden");
        });
      }
      return;
    }

    const bulletsHtml = (data.bullets || [])
      .map((b) => `<div style="margin-top:6px;">• ${escapeHtml(b)}</div>`)
      .join("");
    aMsg.innerHTML = `
      <div class="ag-role mono">${escapeHtml(data.badge || "MOTE BUTLER // LIVE AI")}</div>
      <div class="diff-lens">
        <div class="dl-head mono"><span>${escapeHtml(data.title || "知微管家回答")}</span><span>LIVE</span></div>
        <div style="font-size:12px;line-height:1.68;color:var(--ink-dim);">
          ${data.summary ? `<div style="color:var(--ink);margin-bottom:4px;">${escapeHtml(data.summary)}</div>` : ""}
          ${bulletsHtml}
        </div>
      </div>`;
  }

  function runAgentCommand(action, customPrompt = null) {
    Haptics.tap();
    const userLabel = customPrompt || {
      organize: "智能整理当前星云分类与归一化冗余标签",
      bilinks: "扫描全库潜在高置信度隐藏双链",
      outline: "基于当前星库生成结构化树状逻辑大纲",
      viewpoints: "汇总带原件页码/秒数出处的正反方观点库",
    }[action];

    const uMsg = document.createElement("div");
    uMsg.className = "ag-msg user";
    uMsg.textContent = userLabel;
    el.agentStream.appendChild(uMsg);

    const aMsg = document.createElement("div");
    aMsg.className = "ag-msg";

    if (MoteAI.isConfigured()) {
      aMsg.innerHTML = `<div class="ag-role mono">MOTE BUTLER // 云端光谱推演中…</div><div class="muted" style="font-size:12px;">正在检索当前 ${getActiveCards().length} 张星卡并生成精准提案…</div>`;
      el.agentStream.appendChild(aMsg);
      el.agentStream.scrollTop = el.agentStream.scrollHeight;
      MoteAI.agent(action, userLabel, state.cards)
        .then((data) => {
          renderLiveAgentResponse(aMsg, data);
          el.agentStream.scrollTop = el.agentStream.scrollHeight;
        })
        .catch((err) => {
          aMsg.innerHTML = `<div class="ag-role mono">MOTE BUTLER // 离线回退提示</div><div style="font-size:12px;color:var(--ink-dim);">云端接口暂不可达（${escapeHtml(err.message || "网络异常")}），请检查设置中的 Worker 地址与口令。</div>`;
          el.agentStream.scrollTop = el.agentStream.scrollHeight;
        });
      return;
    }

    if (action === "organize" || action === "bilinks") {
      const isOrg = action === "organize";
      const diffId = "diff-" + Date.now();
      const active = getActiveCards();
      const targetCount = Math.min(active.length, isOrg ? 4 : 3);

      aMsg.innerHTML = `
        <div class="ag-role mono">BUTLER AGENT · DRY-RUN DIFF</div>
        <div>${isOrg ? `检测到 ${targetCount} 张星卡轨道可进一步收敛，并发现 2 组可合并同义标签：` : `在跨领域星云中发现 2 条重排分 ≥ 0.87 的隐藏认知引力边：`}</div>
        <div class="diff-lens" id="${diffId}">
          <div class="dl-head mono">
            <span>变更预览 · ${isOrg ? "2 项星轨调整" : "新增 2 条引力双链"}</span>
            <span>安全预览态</span>
          </div>
          <div class="dl-visual mono">
            <div>原：散落轨道</div>
            <div style="color:var(--corona)">→</div>
            <div style="color:var(--corona)">现：交汇星团</div>
          </div>
          <div class="dl-items">
            ${
              isOrg
                ? `<div class="dl-row"><span>归一化标签 #多巴胺 / #微习惯</span><span>→ #认知回路</span></div>
                   <div class="dl-row"><span>提升高引力核心星卡权重</span><span>${targetCount} 张星卡</span></div>`
                : `<div class="dl-row"><span>钩子模型 ⇄ 无负罪感温故</span><span>Rerank 0.91</span></div>
                   <div class="dl-row"><span>语义拓扑图谱 ⇄ Diff 安全护栏</span><span>Rerank 0.88</span></div>`
            }
          </div>
          <div class="dl-actions">
            <button type="button" class="lens-btn primary dl-apply">确认应用</button>
            <button type="button" class="lens-btn dl-cancel">撤销</button>
          </div>
          <div class="dl-status mono hidden"></div>
        </div>`;

      el.agentStream.appendChild(aMsg);
      const lens = aMsg.querySelector(".diff-lens");
      const applyBtn = lens.querySelector(".dl-apply");
      const cancelBtn = lens.querySelector(".dl-cancel");
      const statusEl = lens.querySelector(".dl-status");

      applyBtn.addEventListener("click", () => {
        Haptics.photonWhoosh();
        const backup = JSON.stringify(state.cards);
        if (isOrg) {
          state.cards.forEach((c) => {
            c.tags = (c.tags || []).map((t) => (t === "#多巴胺" || t === "#微习惯" ? "#认知回路" : t));
          });
        } else {
          const cA = getActiveCards()[0];
          const cB = getActiveCards()[active.length - 1];
          if (cA && cB && cA.id !== cB.id) {
            cA.links = Array.from(new Set([...(cA.links || []), cB.id]));
            cB.links = Array.from(new Set([...(cB.links || []), cA.id]));
          }
        }
        saveCards();
        renderAll();
        lens.querySelector(".dl-actions").classList.add("hidden");
        statusEl.textContent = "✓ 变更已落库生效 · 星图已实时更新";
        statusEl.classList.remove("hidden");

        Island.showUndo(isOrg ? "管家已完成星轨整理" : "已新增 2 条引力双链", () => {
          state.cards = JSON.parse(backup);
          saveCards();
          renderAll();
        });
      });

      cancelBtn.addEventListener("click", () => {
        Haptics.tap();
        lens.querySelector(".dl-actions").classList.add("hidden");
        statusEl.textContent = "已取消本次预览 · 知识库零改动";
        statusEl.classList.remove("hidden");
      });
    } else if (action === "outline") {
      aMsg.innerHTML = `
        <div class="ag-role mono">PRAGMATIC OUTPUT · 树状逻辑大纲</div>
        <div class="diff-lens">
          <div class="dl-head mono"><span>OUTLINE TREE // 3 层结构</span><span>可直贴飞书/MD</span></div>
          <div style="font-size:12px;line-height:1.7;color:var(--ink-dim);">
            <strong>1. 极速捕获层（降低摩擦）</strong><br/>
            └─ 免登录 1 步落笔 + 300ms 草稿防丢 + 灵动岛流光进度<br/>
            <strong>2. 语义织网层（抵抗熵增）</strong><br/>
            └─ 5~9 受控星云目录 + Rerank ≥ 0.85 单卡 ≤ 3 条硬约束<br/>
            <strong>3. 零压唤醒层（实现内化）</strong><br/>
            └─ 取消未读红点 + 双星对撞找灵感 + 桌面微件随机漫步
          </div>
        </div>`;
      el.agentStream.appendChild(aMsg);
    } else {
      aMsg.innerHTML = `
        <div class="ag-role mono">SOURCED VIEWPOINTS · 带出处观点汇编</div>
        <div class="diff-lens">
          <div class="dl-head mono"><span>100% 原文锚点对齐</span><span>ZERO HALLUCINATION</span></div>
          <div style="font-size:12px;line-height:1.68;color:var(--ink-dim);">
            • <strong>正向论据</strong>：AI 提炼区与手写区物理分离，才能建立长期信任 <span class="mono" style="color:var(--corona)">[P.14]</span><br/>
            • <strong>反方警示</strong>：机械连胜打卡在断签第 4 天会产生强烈弃用逆反 <span class="mono" style="color:var(--corona)">[小宇宙 24:15]</span><br/>
            • <strong>破局结论</strong>：用“双星对撞”制造多巴胺期待，而非考卷式复习 <span class="mono" style="color:var(--corona)">[原声 00:18]</span>
          </div>
        </div>`;
      el.agentStream.appendChild(aMsg);
    }

    el.agentStream.scrollTop = el.agentStream.scrollHeight;
  }

  el.agentFab.addEventListener("click", () => {
    Haptics.tap();
    openAgentSheet();
  });
  el.closeAgentBtn.addEventListener("click", () => {
    Haptics.tap();
    closeAgentSheet();
  });
  el.agentBackdrop.addEventListener("click", (e) => {
    if (e.target === el.agentBackdrop) closeAgentSheet();
  });
  document.querySelectorAll(".aq-pill").forEach((btn) => {
    btn.addEventListener("click", () => runAgentCommand(btn.dataset.agent));
  });
  el.agentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = el.agentInput.value.trim();
    if (!text) return;
    el.agentInput.value = "";
    const inferred = /整理|归类|标签/.test(text)
      ? "organize"
      : /双链|连接|关联/.test(text)
        ? "bilinks"
        : /观点|出处|反方/.test(text)
          ? "viewpoints"
          : "outline";
    runAgentCommand(inferred, text);
  });

  // ==================== 17. 全局引力查找 (Omni-Search) ====================
  function openSearchOverlay() {
    el.searchOverlay.classList.remove("hidden");
    el.omniSearchInput.value = "";
    renderSearchResults("");
    setTimeout(() => el.omniSearchInput.focus(), 60);
  }

  function closeSearchOverlay() {
    el.searchOverlay.classList.add("hidden");
  }

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    el.soClearBtn.classList.toggle("hidden", !query);

    const hits = getActiveCards().filter((c) => {
      if (!query) return true;
      return (
        c.title.toLowerCase().includes(query) ||
        (c.takeaway || "").toLowerCase().includes(query) ||
        (c.userNotes || "").toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(query))
      );
    });

    el.omniSearchResults.innerHTML = "";
    if (hits.length === 0) {
      el.omniSearchResults.innerHTML = `
        <div style="text-align:center;padding:38px 14px;">
          <p style="font-size:12.5px;color:var(--ink-dim);margin-bottom:14px;">未在本地星库找到直接匹配「${escapeHtml(q)}」的切片</p>
          <button type="button" class="lens-btn primary" id="zeroHitSparkBtn">⚡ 切入双星对撞找灵感</button>
        </div>`;
      const btn = $("zeroHitSparkBtn");
      if (btn) {
        btn.addEventListener("click", () => {
          closeSearchOverlay();
          switchTab("spark");
          SparkEngine.randomizePair();
        });
      }
      return;
    }

    hits.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "so-item";
      const anchor = c.outline?.[0]?.anchor || "[星卡]";
      btn.innerHTML = `
        <div class="so-item-top mono">
          <span>ORBIT // ${escapeHtml(c.category)}</span>
          <span>切片命中 ${escapeHtml(anchor)}</span>
        </div>
        <div class="so-item-title">${escapeHtml(c.title)}</div>
        <div class="so-item-snip">${escapeHtml(c.takeaway || c.userNotes)}</div>`;
      btn.addEventListener("click", () => {
        Haptics.tap();
        closeSearchOverlay();
        openCardDetail(c.id);
      });
      el.omniSearchResults.appendChild(btn);
    });
  }

  el.omniSearchInput.addEventListener("input", () => renderSearchResults(el.omniSearchInput.value));
  el.soClearBtn.addEventListener("click", () => {
    el.omniSearchInput.value = "";
    renderSearchResults("");
    el.omniSearchInput.focus();
  });
  el.closeSearchBtn.addEventListener("click", () => {
    Haptics.tap();
    closeSearchOverlay();
  });

  // ==================== 18. Face ID 私密暗盒 ====================
  function openDarkBox() {
    state.darkBoxUnlocked = false;
    el.dbScanner.classList.remove("scanning");
    el.dbStatus.textContent = "PRIVATE VAULT // FACE ID LOCKED";
    el.dbTitle.textContent = "私密暗盒已物理隐身";
    el.dbDesc.classList.remove("hidden");
    el.dbSecretList.classList.add("hidden");
    el.unlockDarkBoxBtn.classList.remove("hidden");
    el.darkBoxBackdrop.classList.remove("hidden");
  }

  el.unlockDarkBoxBtn.addEventListener("click", () => {
    Haptics.captureStart();
    el.dbScanner.classList.add("scanning");
    el.dbStatus.textContent = "VERIFYING BIOMETRICS...";
    setTimeout(() => {
      Haptics.photonWhoosh();
      el.dbScanner.classList.remove("scanning");
      el.dbStatus.textContent = "UNLOCKED · TTL 5 MIN";
      el.dbTitle.textContent = "私密暗盒已解锁";
      el.dbDesc.classList.add("hidden");
      el.unlockDarkBoxBtn.classList.add("hidden");
      el.dbSecretList.innerHTML = PRIVATE_VAULT_CARDS.map(
        (s) => `
        <div class="db-secret-card">
          <div class="mono" style="font-size:9.5px;color:var(--corona-warm);margin-bottom:4px;">${escapeHtml(s.meta)}</div>
          <div style="font-size:13.5px;font-weight:500;margin-bottom:4px;">${escapeHtml(s.title)}</div>
          <div style="font-size:12px;color:var(--ink-dim);line-height:1.55;">${escapeHtml(s.body)}</div>
        </div>`
      ).join("");
      el.dbSecretList.classList.remove("hidden");
    }, 680);
  });

  el.closeDarkBoxBtn.addEventListener("click", () => {
    Haptics.tap();
    el.darkBoxBackdrop.classList.add("hidden");
  });
  el.darkBoxBackdrop.addEventListener("click", (e) => {
    if (e.target === el.darkBoxBackdrop) el.darkBoxBackdrop.classList.add("hidden");
  });

  // ==================== 19. 导航切换 & 全局快捷键 & 桌面演示控制 ====================
  function switchTab(tabName) {
    if (!el.views[tabName]) return;
    state.activeTab = tabName;
    Object.entries(el.views).forEach(([k, v]) => v.classList.toggle("active", k === tabName));
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === tabName);
    });
    if (tabName === "vault") renderVault();
    if (tabName === "cosmos") CosmosEngine.sync();
    if (tabName === "spark") SparkEngine.pickDefaultPair();
    if (tabName === "stream") MiniHorizon.syncNodes();
  }

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      Haptics.tap();
      switchTab(btn.dataset.nav);
    });
  });

  el.streamFilterTabs.querySelectorAll(".ftab").forEach((btn) => {
    btn.addEventListener("click", () => {
      Haptics.tap();
      state.streamFilter = btn.dataset.filter;
      el.streamFilterTabs.querySelectorAll(".ftab").forEach((b) => b.classList.toggle("active", b === btn));
      renderStream();
    });
  });

  $("openSearchBtn").addEventListener("click", () => {
    Haptics.tap();
    openSearchOverlay();
  });

  function triggerSimulatedShare() {
    Haptics.tap();
    const article = SHARE_SAMPLE_ARTICLES[state.shareSampleIdx % SHARE_SAMPLE_ARTICLES.length];
    state.shareSampleIdx += 1;
    openCaptureSheet(article);
  }

  $("openShareSimBtn").addEventListener("click", triggerSimulatedShare);
  $("openDarkBoxBtn").addEventListener("click", () => {
    Haptics.tap();
    openDarkBox();
  });

  el.quickSparkEntryBtn.addEventListener("click", () => {
    Haptics.tap();
    switchTab("spark");
    setTimeout(() => SparkEngine.triggerCollision(), 220);
  });

  // iPhone 左侧 Action Button：一键语音捕星
  $("hwActionBtn").addEventListener("click", () => VoiceCapture.playAutoDemo());

  // 左侧桌面交互导览卡片
  $("demoVoiceBtn").addEventListener("click", () => VoiceCapture.playAutoDemo());
  $("demoShareBtn").addEventListener("click", triggerSimulatedShare);
  $("demoCollapseBtn").addEventListener("click", () => {
    Haptics.tap();
    const first = getActiveCards()[0];
    if (first) {
      openCardDetail(first.id);
      setTimeout(() => triggerPinchCollapseToCosmos(), 900);
    }
  });
  $("demoColliderBtn").addEventListener("click", () => {
    Haptics.tap();
    switchTab("spark");
    setTimeout(() => SparkEngine.randomizePair(), 260);
  });
  $("demoAgentBtn").addEventListener("click", () => {
    Haptics.tap();
    openAgentSheet();
    setTimeout(() => runAgentCommand("organize"), 260);
  });

  $("soundToggleBtn").addEventListener("click", () => {
    const next = !Haptics.enabled;
    Haptics.setEnabled(next);
    $("soundToggleBtn").classList.toggle("active", next);
    $("soundToggleText").textContent = next ? "触感音效 ON" : "触感音效 OFF";
    if (next) Haptics.dialTick();
  });

  $("fullscreenModeBtn").addEventListener("click", () => {
    Haptics.tap();
    el.studioLayout.classList.toggle("fullscreen-phone");
  });

  $("resetDataBtn").addEventListener("click", () => {
    Haptics.tap();
    state.cards = createSeedCards();
    state.freshCardId = null;
    localStorage.removeItem(DRAFT_KEY);
    saveCards();
    renderAll();
    initAgentWelcome();
    Island.showMessage("已重置为创世示范星团", 2000, true);
  });

  // 全局键盘快捷键 (⌘K 查找 / Esc 关闭浮层)
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchOverlay();
    } else if (e.key === "Escape") {
      closeSearchOverlay();
      closeCaptureSheet();
      closeAgentSheet();
      $("settingsBackdrop")?.classList.add("hidden");
      el.sourceBackdrop.classList.add("hidden");
      el.darkBoxBackdrop.classList.add("hidden");
    }
  });

  // ==================== 20. AI 引擎设置、JSON 备份、PWA 分享接入与离线注册 ====================
  const settingsBackdrop = $("settingsBackdrop");
  const aiEndpointInput = $("aiEndpointInput");
  const aiPasscodeInput = $("aiPasscodeInput");
  const settingsAiBadge = $("settingsAiBadge");
  const aiStatusDot = $("aiStatusDot");
  const aiTestResult = $("aiTestResult");
  const realVoiceToggleBtn = $("realVoiceToggleBtn");
  const pwaInstallTip = $("pwaInstallTip");

  function syncSettingsUI() {
    if (aiEndpointInput) aiEndpointInput.value = aiConfig.endpoint;
    if (aiPasscodeInput) aiPasscodeInput.value = aiConfig.passcode;
    const live = MoteAI.isConfigured();
    if (aiStatusDot) aiStatusDot.classList.toggle("live", live);
    if (settingsAiBadge) {
      settingsAiBadge.textContent = live ? "ENGINE // CLOUD AI WORKER" : "ENGINE // LOCAL HEURISTIC";
    }
    if (realVoiceToggleBtn) {
      realVoiceToggleBtn.classList.toggle("active", aiConfig.realVoice);
      realVoiceToggleBtn.textContent = aiConfig.realVoice ? "ON" : "OFF";
    }
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (pwaInstallTip) pwaInstallTip.classList.toggle("hidden", isStandalone);
  }

  $("openSettingsBtn")?.addEventListener("click", () => {
    Haptics.tap();
    syncSettingsUI();
    settingsBackdrop?.classList.remove("hidden");
  });
  $("closeSettingsBtn")?.addEventListener("click", () => {
    Haptics.tap();
    settingsBackdrop?.classList.add("hidden");
  });
  settingsBackdrop?.addEventListener("click", (e) => {
    if (e.target === settingsBackdrop) settingsBackdrop.classList.add("hidden");
  });

  $("testAiBtn")?.addEventListener("click", async () => {
    Haptics.tap();
    aiConfig.endpoint = (aiEndpointInput?.value || "").trim().replace(/\/+$/, "");
    aiConfig.passcode = (aiPasscodeInput?.value || "").trim();
    saveAiConfig();
    syncSettingsUI();
    if (!aiConfig.endpoint) {
      if (aiTestResult) aiTestResult.textContent = "请先填入部署好的 Cloudflare Worker 地址（以 https:// 开头）。";
      return;
    }
    if (aiTestResult) aiTestResult.textContent = "正在检测云端中转连通性…";
    try {
      const info = await MoteAI.health();
      const msg = info.configured
        ? `云端 AI 已连通 · 模型 ${info.model}`
        : "Worker 已连通，但服务端尚未配置大模型密钥";
      if (aiTestResult) aiTestResult.textContent = `✓ ${msg}`;
      Haptics.photonWhoosh();
      Island.showMessage(msg, 2600, true);
    } catch (err) {
      if (aiTestResult) aiTestResult.textContent = `连接失败：${err.message || "请检查地址、CORS 或访问口令"}`;
      Island.showMessage("云端连接失败 · 保持本地引擎", 2200);
    }
  });

  $("clearAiBtn")?.addEventListener("click", () => {
    Haptics.tap();
    aiConfig.endpoint = "";
    aiConfig.passcode = "";
    saveAiConfig();
    syncSettingsUI();
    if (aiTestResult) aiTestResult.textContent = "已切回本地即时提炼引擎，离线也能零阻塞使用。";
    Island.showMessage("已切回本地引擎", 1800);
  });

  realVoiceToggleBtn?.addEventListener("click", () => {
    aiConfig.realVoice = !aiConfig.realVoice;
    saveAiConfig();
    syncSettingsUI();
    Haptics.dialTick();
  });

  $("exportBackupBtn")?.addEventListener("click", () => {
    Haptics.tap();
    const payload = {
      app: "知微 · Mote",
      exportedAt: new Date().toISOString(),
      version: 1,
      cards: state.cards,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    a.href = url;
    a.download = `mote-stars-${stamp}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Island.showMessage(`已导出 ${state.cards.length} 张星卡备份`, 2200, true);
  });

  const importFileInput = $("importBackupFile");
  $("importBackupBtn")?.addEventListener("click", () => {
    Haptics.tap();
    importFileInput?.click();
  });
  importFileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = Array.isArray(parsed) ? parsed : parsed.cards;
      if (!Array.isArray(imported) || !imported.length) throw new Error("文件内未找到有效星卡数组");
      state.cards = imported;
      saveCards();
      renderAll();
      initAgentWelcome();
      settingsBackdrop?.classList.add("hidden");
      Haptics.photonWhoosh();
      Island.showMessage(`已恢复 ${imported.length} 张星卡`, 2400, true);
    } catch (err) {
      Island.showMessage(`导入失败：${err.message || "格式错误"}`, 2400);
    } finally {
      importFileInput.value = "";
    }
  });

  // 处理 PWA 系统分享传入的参数 (?share_title=&share_text=&share_url=)
  function handleIncomingShareParams() {
    const params = new URLSearchParams(window.location.search);
    const shared = [params.get("share_title"), params.get("share_text"), params.get("share_url")]
      .filter(Boolean)
      .join("\n")
      .trim();
    if (shared) {
      openCaptureSheet(null);
      el.captureTextarea.value = shared;
      updateCaptureCount();
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  // 仅在 HTTP/HTTPS 环境、且不是被嵌入 iframe 时注册离线 Service Worker
  if (!IS_EMBED && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // 实时更新状态栏时间
  function updateClock() {
    const d = new Date();
    el.iosClock.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAll() {
    renderStream();
    renderVault();
    MiniHorizon.syncNodes();
    CosmosEngine.sync();
    SparkEngine.pickDefaultPair();
  }

  // 个站自动演示接口（同源父页面调用）
  window.MoteDemo = {
    get holding() { return VoiceCapture.isHolding(); },
    begin(fresh) {
      if (!DEMO.on) {
        DEMO.saved = JSON.stringify(state.cards);
        DEMO.on = true;
      } else if (!fresh) return;
      DEMO.gen += 1;
      state.cards = JSON.parse(DEMO.saved);
      renderAll();
    },
    end() {
      if (!DEMO.on) return;
      VoiceCapture.cancelQuiet();
      DEMO.on = false;
      state.cards = JSON.parse(DEMO.saved);
      DEMO.saved = null;
      state.freshCardId = null;
      // 等访客这一下点击完成后再重绘，避免点到的卡片被替换
      setTimeout(renderAll, 400);
    },
    cancel: () => VoiceCapture.cancelQuiet(),
    hold: () => { if (!VoiceCapture.isHolding()) VoiceCapture.hold(); },
    release: () => VoiceCapture.release(true),
    light() {
      if (state.cards.some((c) => c.demoGen === DEMO.gen)) return;
      const card = buildCardFromText(VOICE_SAMPLES[state.voiceSampleIdx % VOICE_SAMPLES.length], "voice");
      card.demoGen = DEMO.gen;
      finalizeNewCard(card, "新星点亮");
    },
    tab: (name) => { if (state.activeTab !== name) switchTab(name); },
    collide: () => el.fireCollisionBtn.click(),
  };

  // 初始化渲染与首屏欢迎脉冲
  syncSettingsUI();
  renderAll();
  initAgentWelcome();
  handleIncomingShareParams();
  setTimeout(() => {
    Island.showMessage(MoteAI.isConfigured() ? "知微 Mote · 云端 AI 就绪" : "知微 Mote · 01 日食视界就绪", 2000, true);
  }, 550);
})();
