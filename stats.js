/* 访问统计（百度统计）。只记录看了什么、点了什么，不发送姓名、邮箱等内容。
   不统计自己：在自己的设备上打开一次 史丽梅.com/?me ；恢复统计打开 ?me=0 */
(() => {
  const SITE_ID = '6dd2ef338afaf9ae95e923cd95b13cb1';

  const me = new URLSearchParams(location.search).get('me');
  let mine = false;
  try {
    if (me === '0') localStorage.removeItem('stats.off');
    else if (me !== null) localStorage.setItem('stats.off', '1');
    mine = localStorage.getItem('stats.off') === '1';
  } catch (e) {}
  if (mine || !/(^|\.)xn--viqx2lr7t\.com$/.test(location.hostname)) return;

  /* 百度的脚本加载完之前，_hmt 会自己排队；加载失败也不影响网站 */
  window._hmt = window._hmt || [];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://hm.baidu.com/hm.js?' + SITE_ID;
  document.head.append(s);
  /* 百度免费版看不到"事件"，所以把每个动作记成一个虚拟页面：/做了什么/哪一类/具体哪个
     在"受访页面"看排行，在"转化路径"看漏斗 */
  const clean = t => t.trim().replace(/[\s/?#&%*]+/g, '-');
  const send = (...parts) => window._hmt.push(['_trackPageview', '/' + parts.filter(Boolean).map(clean).join('/')]);

  /* 1. 看到了哪个板块：停留满 1 秒才算，每次访问每个板块只记一次 */
  const AREAS = { vibecoding: '作品', skills: 'Skills', prompt: '提示词', writing: '文章', mine: '关于我' };
  const timers = {};
  const seen = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    clearTimeout(timers[target.id]);
    if (isIntersecting) timers[target.id] = setTimeout(() => {
      if (reader && !reader.hidden) return;
      seen.unobserve(target);
      send('看到板块', AREAS[target.id]);
    }, 1000);
  }), { rootMargin: '-35% 0px -35% 0px' });

  /* 2. 点开了什么、有没有读到底 */
  const reader = document.getElementById('reader');
  const box = reader.querySelector('.rd-in');
  const title = document.getElementById('rdT');
  const kind = () => {
    const t = reader.querySelector('.rd-bt').textContent;
    return t.startsWith('VIBE') ? '作品' : t.startsWith('AI SKILLS') ? 'Skill' : t.startsWith('THOUGHTS') ? '文章'
      : t.includes('图片') ? '图片提示词' : '文字提示词';
  };
  const now = () => [kind(), title.textContent];
  let finished = true;
  new MutationObserver(() => {
    if (!title.textContent) return;
    finished = false;
    send('打开内容', ...now());
  }).observe(title, { childList: true });
  box.addEventListener('scroll', () => {
    if (finished || box.scrollTop < 80) return;
    if (box.scrollTop + box.clientHeight < box.scrollHeight * .9) return;
    finished = true;
    send('读到底', ...now());
  }, { passive: true });

  Object.keys(AREAS).forEach(id => { const el = document.getElementById(id); if (el) seen.observe(el); });

  /* 3. 复制、去体验、去 GitHub、联系我 */
  document.addEventListener('click', e => {
    const inReader = reader.contains(e.target);
    const btn = e.target.closest('[data-cp],[data-skcopy],[data-pcopy],[data-scopy],[data-copy]');
    if (btn) {
      const d = btn.dataset;
      if (d.copy !== undefined) {
        if (d.copy.includes('@')) send('联系我', '复制邮箱');
        else send('复制指令', ...(inReader ? now() : []));
        return;
      }
      let type, name;
      if (d.cp !== undefined) {
        type = btn.closest('#libSk') ? 'Skill' : '文字提示词';
        name = btn.closest('.tile').querySelector('b').textContent;
      } else if (inReader) [type, name] = now();
      else { type = '图片提示词'; try { name = STYLES[+d.scopy].name; } catch (err) { name = '未知'; } }
      send('复制内容', type, name);
      return;
    }
    const thumb = e.target.closest('.gstrip button');
    if (thumb) { send('点风格缩略图', '图片提示词', thumb.textContent.replace(/^[\s\d]+/, '').trim() || thumb.getAttribute('aria-label') || '未知'); return; }
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const name = inReader ? title.textContent : (a.closest('article')?.querySelector('h3')?.textContent || '页面其他位置').trim();
    if (href.startsWith('mailto:')) send('联系我', '点邮箱');
    else if (href.startsWith('demos/')) send('在线体验', '作品', name);
    else if (href.includes('github.com')) send('去 GitHub', inReader ? kind() : '页面', name);
  }, true);
})();
