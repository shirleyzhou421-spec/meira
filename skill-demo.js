// Skill 详情页的演示播放器：左边自动演示，右边步骤。index.html 的 openSkill 调用 showSkillDemo(id, skill)
(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const $=(q,r)=>r.querySelector(q),$$=(q,r)=>[...r.querySelectorAll(q)]
const dots='<i></i><i></i><i></i>',RM=matchMedia('(prefers-reduced-motion: reduce)').matches
/* ---------- 手写脑图 ---------- */
const M={
 map:[
  ['#d92662','加什么好？',[262,236],[['识图找菜？',150,150],['自动推荐？',268,96],['语音点餐？',386,150]]],
  ['#d9690a','哪个值得做？',[400,300],[['能多下单吗',440,226],['老板喜欢吗',448,376]]],
  ['#1f6fd6','怎么做得快？',[404,552],[['两周够吗',456,476],['先做小的？',436,632]]],
  ['#12805a','谁会用？',[258,600],[['上班族？',172,694],['一家人？',256,752],['学生？',348,700]]],
  ['#6b43d1','别人做了啥？',[116,552],[['竞品有语音',72,476],['都有推荐了',86,632]]],
  ['#8a6a00','用户想要啥？',[120,300],[['想省钱',72,226],['不想纠结',66,376]]]
 ],
 // 再往外的碎碎念：[文字, x, y, 从哪来 x, y, 颜色]
 more:[['拍照就行？',92,70,140,132,'#d92662'],['会不会太吵',428,70,396,132,'#d92662'],['多小算小？',450,716,438,652,'#1f6fd6'],['那还做吗？',72,716,84,652,'#6b43d1'],['孩子爱吃啥',256,816,256,772,'#12805a']],
 // 横版（电脑）：左边三支、右边三支，每个念头再往外带一句
 wide:[[5,0,4],[1,3,2]],
 next:{'想省钱':'满减算不清','不想纠结':'选择困难…','识图找菜？':'拍照就行？','自动推荐？':'推荐准吗','语音点餐？':'会不会太吵','竞品有语音':'有人用吗','都有推荐了':'那还做吗？','能多下单吗':'怎么算？','老板喜欢吗':'先问问他','上班族？':'中午太赶','一家人？':'孩子爱吃啥','学生？':'预算不多','两周够吗':'要加人吗','先做小的？':'多小算小？'}}
const bsCur=(x1,y1,x2,y2,c,w)=>{const mx=(x1+x2)/2+(y2-y1)*.1,my=(y1+y2)/2-(x2-x1)*.1;return `<path d="M${x1} ${y1}Q${mx.toFixed()} ${my.toFixed()} ${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`}
const bsWord=(t,x,y,c,fs)=>`<text x="${x}" y="${y}" font-size="${fs}" fill="${c}" stroke="${c}" stroke-width=".5">${t}</text>`
const bsRing=(x,y,rx,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="25" stroke="${c}" stroke-width="2.4" transform="rotate(-3 ${x} ${y})"/>`
const grp=(id,line,lab)=>`<g class="br"><g filter="url(#${id})" fill="none" stroke-linecap="round">${line}</g>${lab}</g>`
const bsSvg=(id,box,line,lab)=>`<svg class="${id}" viewBox="${box}" role="img" aria-label="一张手写的头脑风暴图：中间是给外卖 App 加什么 AI 功能，周围分出加什么好、用户想要啥、哪个值得做、怎么做得快、谁会用、别人做了啥，每个问题又带出更多问题，没有结论"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs>${lab}</svg>`
// 横版：电脑上用
function bsWide(){
 let out=''
 M.wide.forEach((side,s)=>{
  const d=s?1:-1,X=v=>600+d*v;let k=0
  side.forEach((m,b)=>{
   let line='',lab=''
   const [c,t,,kids]=M.map[m],ys=kids.map(()=>38+k++*61),y=Math.round(ys.reduce((a,v)=>a+v,0)/ys.length),rx=[...t].length*13+17,x=X(b===1?226:206)
   line+=bsCur(X(b===1?122:84),220+(b-1)*42,b===1?x-d*rx:x-d*rx*.72,b===1?y:y+(b?-18:18),c,4)+bsRing(x,y,rx,c);lab+=bsWord(t,x,y,c,28)
   kids.forEach(([w],i)=>{
    const wy=ys[i],wx=X(390+(i%2?8:0)),h=[...w].length*13.5+8,n=M.next[w],nx=X(541),nh=[...n].length*10.5+5
    line+=bsCur(x+d*rx*(wy===y?1:.86),y+Math.sign(wy-y)*12,wx-d*h,wy,c,2.2)+bsCur(wx+d*h,wy,nx-d*nh,wy+(i%2?5:-4),c,1.6)
    lab+=bsWord(w,wx,wy,'#3a2c33',27)+bsWord(n,nx,wy+(i%2?5:-4),'#6f6067',22)
   })
   out+=grp('bs-wide',line,lab)
  })
 })
 return bsSvg('bs-wide','0 0 1200 440','',out+'<ellipse cx="600" cy="220" rx="124" ry="58" fill="#fff3a8" stroke="#1f0e17" stroke-width="3"/>'+bsWord('给外卖 App',600,202,'#1f0e17',32)+bsWord('加什么 AI 功能？',602,238,'#1f0e17',28))
}
// 竖版：手机上用
function bsTall(){
 let out=''
 const stop=(x1,y1,x2,y2,g)=>{const d=Math.hypot(x2-x1,y2-y1);return [Math.round(x2-(x2-x1)/d*g),Math.round(y2-(y2-y1)/d*g)]}
 for(const [c,t,[x,y],kids] of M.map){
  let line='',lab=''
  const rx=[...t].length*13+17,edge=(px,py)=>{const dx=px-x,dy=py-y,k=1/Math.hypot(dx/rx,dy/25);return [Math.round(x+dx*k),Math.round(y+dy*k)]}
  line+=bsCur(260,425,...edge(260,425),c,4)+bsRing(x,y,rx,c);lab+=bsWord(t,x,y,c,28)
  for(const [k,kx,ky] of kids){line+=bsCur(...edge(kx,ky),...stop(x,y,kx,ky,19),c,2.2);lab+=bsWord(k,kx,ky,'#3a2c33',27)}
  for(const [t,x,y,fx,fy,mc] of M.more)if(mc===c){line+=bsCur(fx,fy,...stop(fx,fy,x,y,15),c,1.6);lab+=bsWord(t,x,y,'#6f6067',23)}
  out+=grp('bs-tall',line,lab)
 }
 return bsSvg('bs-tall','0 40 520 805','',out+'<ellipse cx="260" cy="425" rx="120" ry="58" fill="#fff3a8" stroke="#1f0e17" stroke-width="3"/>'+bsWord('给外卖 App',260,407,'#1f0e17',32)+bsWord('加什么 AI 功能？',262,443,'#1f0e17',28))
}
/* ---------- 两个演示 ---------- */
const ROWS=[['免费版','¥0 人/月','100 用户'],['商业标准版','¥50 人/月','500 用户'],['商业专业版','¥80 人/月','500 用户'],['商业旗舰版','¥120 人/月','500 用户'],['企业旗舰版','定制报价','无上限']]
const X=[10.55,27.3,42.3,57.9,74],W=[15.55,15,15.6,15,15.5]
const ai=h=>`<div class="sd-ai"><i>AI</i><div>${h}</div></div>`,me=h=>`<div class="sd-me">${h}</div>`,opt=a=>`<div class="sd-opt">${a.map(t=>`<span>${t}</span>`).join('')}</div>`
const pick=(p,i)=>{$$('[data-k]',p.st).forEach(e=>e.classList.toggle('on',+e.dataset.k===i))}
// PRD：散落的材料 [类型, 谁说的, 内容, 全屏时 x,y,w%, 并排时 y%]
const NOTE=[['boss','老板 · 群里说','加个 AI 陪练口语，要像真人一样',3,6,45,3],['user','用户反馈 ★★☆☆☆','单词背了一堆，还是不敢开口',51,10,44,22.5],['chat','运营 · 群里说','别老打断人家说话啊',6,39,38,42],['chat','研发 · 会上问','听不清用户说什么，怎么办？',50,44,44,61.5],['memo','我的便签','两周后上线？',27,71,32,81]]
// PRD 的每一栏 [栏目, 内容, 来自第几条材料；5 = 你定的]
const PRD=[['为什么做','单词背了不少，却不敢开口说',1],['怎么算做成','每周开口次数变多；现在几次，待问数据同事',5],['做什么','选个场景开口聊，AI 2 秒内接话',0],['特殊情况','没听清，就请用户再说一遍，不乱猜',3],['怎么验收','用户连说 3 句，AI 一次都不插话',2],['还没定的','上线日期，周三前问研发负责人',4]]
const DEMO={
 'web-clipper':{cls:'sd-clip',h:'竞品定价页，<span>一句话变成 Excel 表格</span>',p:'场景：AI 产品经理做竞品分析，要把飞书 5 个版本的报价整理成表。',side:'从网页到表格，4 步',
  say:'帮我把飞书各版本的价格和人数上限，整理成一张 Excel 能打开的表。',link:'https://www.feishu.cn/service?tab=enterprise',chip:'已附上网页链接',
  steps:[['看到竞品定价页','信息散在 5 张卡片里',3600],['对 AI 说一句话','发个链接，说要什么',5200],['AI 逐项提取','价格、人数，一项不漏',5600],['得到 Excel 表格','能直接打开、编辑',5000]],
  from:`<div class="sd-top">${dots}飞书官网 · 定价</div><div class="sd-body"><div class="sd-shot"><img src="media/feishu-pricing.png" width="1440" height="900" alt="飞书官网定价页，五个版本的价格卡片">${ROWS.map((r,i)=>`<span class="sd-zone" data-k="${i}" style="left:${X[i]}%;width:${W[i]}%"></span>`).join('')}</div></div>`,
  to:`<div class="sd-top">${dots}飞书版本对比.csv<b></b></div><div class="sd-body"><table class="sd-tab"><thead><tr><th>版本</th><th>报价</th><th>用户规模</th></tr></thead><tbody>${ROWS.map((r,i)=>`<tr data-k="${i}">${r.map(c=>`<td><span>${c}</span></td>`).join('')}</tr>`).join('')}</tbody></table><div class="sd-foot">*所有版本需按年付费 · 采集于 2026-12-27</div></div>`,
  set(p,s){$$('.sd-tab tr[data-k]',p.st).forEach(r=>r.classList.toggle('in',s===3));$('.sd-to .sd-top b',p.st).textContent=s===3?'✓ 已生成':'';pick(p,s===3?1:-1)},
  play(p,s){
   if(s===0)return[[500,()=>p.point('.sd-zone[data-k="0"]')],[1300,()=>p.point('.sd-zone[data-k="2"]')],[2200,()=>p.point('.sd-zone[data-k="4"]')]]
   if(s===2)return ROWS.map((r,i)=>[800+i*850,()=>{pick(p,i);$(`.sd-tab tr[data-k="${i}"]`,p.st).classList.add('in')}])
   return[]}},
 'prd-writer':{cls:'sd-prd',h:'零散的需求，<span>一句话整理成 PRD</span>',p:'场景：AI 产品经理要给英语学习 App 做「AI 陪练口语」，但需求散在各处。',side:'从零散需求到 PRD，4 步',
  say:'帮我把这些需求写成 PRD，要研发看完就能开工。',chip:'已附上 5 条材料',
  steps:[['需求散在各处','一人一句，谁也没说全',4600],['对 AI 说一句话','把材料丢给它',4900],['AI 归类，缺的问你','没写清的不瞎编，来问你',9600],['得到一份 PRD','每条都知道从哪来的',5000]],
  from:`<div class="sd-top">${dots}收到的需求</div><div class="sd-body sd-desk">${NOTE.map(([c,w,x,l,y,wd,y2],i)=>`<div class="sd-note ${c}" data-k="${i}" style="--x:${l}%;--y:${y}%;--w:${wd}%;--y2:${y2}%"><small>${w}</small>${x}</div>`).join('')}</div>`,
  to:`<div class="sd-top">${dots}PRD 文档<b></b></div><div class="sd-body"><div class="sd-doc"><h4>「AI 陪练口语」PRD</h4>${PRD.map(([a,b,k])=>`<div class="sd-row" data-k="${k}"><small>${a}</small><span>${b}</span></div>`).join('')}</div><div class="sd-q">${ai('材料里没写：<b>怎么算做成了？</b>'+opt(['开口次数变多','用的时间变长']))}</div></div>`,
  set(p,s){$$('.sd-note',p.st).forEach(n=>n.classList.toggle('in',s>0));$$('.sd-row',p.st).forEach(n=>n.classList.toggle('in',s===3));$('.sd-q',p.st).classList.remove('in');$$('.sd-opt span',p.st).forEach(o=>o.classList.remove('on'));$('.sd-to .sd-top b',p.st).textContent=s===3?'✓ 已整理好':'';pick(p,s===3?0:-1)},
  play(p,s){
   if(s===0)return NOTE.map((n,i)=>[300+i*650,()=>$$('.sd-note',p.st)[i].classList.add('in')])
   if(s!==2)return[]
   const row=k=>()=>{pick(p,k);$(`.sd-row[data-k="${k}"]`,p.st).classList.add('in')},q=$('.sd-q',p.st)
   return[[900,row(1)],[1900,row(0)],[2900,row(2)],[3900,row(3)],[4900,row(4)],[5900,()=>{pick(p,-1);q.classList.add('in')}],[6900,()=>p.point('.sd-opt span',q)],[7700,()=>{p.tap();$('.sd-opt span',q).classList.add('on')}],[8500,()=>{q.classList.remove('in');row(5)()}]]}},
 'brainstorm':{cls:'sd-storm',h:'一堆乱想法，<span>聊几句变成功能方案</span>',p:'场景：AI 产品经理想给外卖 App 加个 AI 功能，但不知道加什么。',side:'从乱想法到方案，4 步',
  say:'帮我头脑风暴一下：想给外卖 App 加个 AI 功能，但想不出加什么。',chip:'头脑风暴',
  steps:[['自己想，越想越乱','想法很多，没有结论',5000],['对 AI 说一句话','把模糊的想法说出来',5000],['一问一答，你来定','它提问、出主意，你选',10800],['得到功能方案','做什么、先做哪步都清楚',5000]],
  from:`<div class="sd-top">${dots}我的草稿</div><div class="sd-body"><div class="sd-map">MAP</div></div>`,
  to:`<div class="sd-top">${dots}<span class="sd-tt">和 AI 聊</span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('这个功能最想帮谁？'+opt(['纠结吃什么的上班族','拼单的同事']))}${ai('想到 3 个方向：<br><b>1.</b> 帮你选吃什么<br><b>2.</b> 拼单自动算钱<br><b>3.</b> 一句话下单')}${me('再加一个：吃腻了提醒我换口味')}${ai('好，现在有 4 个。你最看重什么？'+opt(['用的人多','别人少有']))}${ai('那先做<b>「帮你选吃什么」</b>，可以吗？')}${me('可以，就做这个')}</div>
   <div class="sd-plan"><small>先做这个功能</small><h4>帮你选吃什么</h4><p><i>🍱</i>饭点推荐 3 样，不用自己翻</p><p><i>💬</i>告诉你为什么推荐</p><p><i>🔄</i>不喜欢就换一批</p><p><i>✅</i>选好了一键下单</p><div><b>第一步</b>　先给 20 位同事手动推荐一周午饭，看他们点不点</div></div></div>`,
  set(p,s){$$('.br',p.st).forEach(g=>g.classList.toggle('in',s>0));const c=$$('.sd-chat>div',p.st);c.forEach(d=>d.classList.toggle('in',s===3));$$('.sd-opt span',p.st).forEach(o=>o.classList.remove('on'));$('.sd-tt',p.st).textContent=s===3?'功能方案':'和 AI 聊';$('.sd-to .sd-top b',p.st).textContent=s===3?'✓ 想清楚了':''},
  play(p,s){
   if(s===0)return[0,1,2,3,4,5].map(i=>[400+i*600,()=>$$('.sd-map svg',p.st).forEach(v=>$$('.br',v)[i].classList.add('in'))])
   if(s!==2)return[]
   const c=$$('.sd-chat>div',p.st),show=i=>()=>{c[i].classList.add('in');const b=$('.sd-chat',p.st);b.scrollTop=b.scrollHeight},tap=i=>[()=>p.point('.sd-opt span',c[i]),()=>{p.tap();$('.sd-opt span',c[i]).classList.add('on')}]
   const a=tap(0),d=tap(3)
   return[[700,show(0)],[1700,a[0]],[2500,a[1]],[3200,show(1)],[4700,show(2)],[5800,show(3)],[6700,d[0]],[7500,d[1]],[8200,show(4)],[9500,show(5)]]}}
}
/* ---------- 播放器 ---------- */
function mount(root,d){
 const st=$('.sd-stage',root),btn=$$('.sd-steps button',root),cur=$('.sd-cur',root),type=$('.sd-type',root),send=$('.sd-send',root),pp=$('[data-pp]',root)
 let s=0,t=0,ev=[],on=true,last=0,cx=0,cy=0
 const p={st,
  point(q,r=st){const e=$(q,r);if(!e)return;const a=e.getBoundingClientRect(),b=st.getBoundingClientRect();cx=a.left-b.left+a.width/2;cy=a.top-b.top+Math.min(a.height/2,90);cur.style.opacity=1;cur.style.transform=`translate(${cx}px,${cy}px)`},
  tap(){cur.style.transform=`translate(${cx}px,${cy}px) scale(.8)`;setTimeout(()=>cur.style.transform=`translate(${cx}px,${cy}px)`,180)}}
 const label=()=>{pp.textContent=on?'暂停':(s===3&&t>=d.steps[3][2]?'再看一遍':'继续')}
 function go(i){s=i;t=0;st.dataset.s=i;d.set(p,i);cur.style.opacity=0;send.classList.remove('hit');type.textContent=i>1?d.say:''
  const n=[...d.say].length
  ev=i===1?[[4100,()=>p.point('.sd-send')],[4800,()=>{p.tap();send.classList.add('hit')}]]:d.play(p,i)
  ev=ev.slice()
  btn.forEach((b,k)=>{b.classList.toggle('done',k<i);k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');$('u',b).style.width='0'})
  p.n=n;label()}
 function tick(now){
  if(!root.isConnected||!root.getClientRects().length)return
  const dt=Math.min(60,now-last);last=now
  if(on){t+=dt;const T=d.steps[s][2]
   while(ev.length&&ev[0][0]<=t)ev.shift()[1]()
   if(s===1)type.textContent=[...d.say].slice(0,Math.floor(Math.max(0,t-500)/3300*p.n)).join('')
   $('u',btn[s]).style.width=Math.min(100,t/T*100)+'%'
   if(t>=T){if(s<3)go(s+1);else{on=false;label()}}}
  requestAnimationFrame(tick)}
 btn.forEach((b,i)=>b.addEventListener('click',()=>{on=!RM;go(i);if(innerWidth<=900)st.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'})}))
 pp.addEventListener('click',()=>{if(!on&&s===3&&t>=d.steps[3][2]){on=true;go(0)}else{on=!on;label()}})
 $('[data-re]',root).addEventListener('click',()=>{on=true;go(0)})
 st.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(k&&s===3){pick(p,+k.dataset.k)}})
 if(RM){on=false;go(3);t=d.steps[3][2];label()}else go(0)
 last=performance.now();requestAnimationFrame(tick)
}
// SKILL.md 先显示一部分，点按钮展开；没有演示的 Skill 也用它
const skillMd=window.skillMd=body=>`<div class="sd-md"><strong>SKILL.md 全文</strong><pre class="rd-pre">${esc(body)}</pre><button type="button" data-more aria-expanded="false">展开全部</button></div>`
document.addEventListener('click',e=>{const b=e.target.closest('.sd-md [data-more]');if(!b)return;const m=b.parentNode,o=m.classList.toggle('open');b.textContent=o?'收起':'展开全部';b.setAttribute('aria-expanded',o);if(!o)m.scrollIntoView({block:'nearest'})})
window.showSkillDemo=(id,s)=>{
 const d=DEMO[id];if(!d)return''
 requestAnimationFrame(()=>{const r=document.querySelector(`.skd[data-id="${id}"]`);if(r&&!r.dataset.ok){r.dataset.ok=1;mount(r,d)}})
 return `<div class="sk-case clip-case skd" data-id="${id}"><h3>${d.h}</h3><p>${d.p}</p>
 <div class="sd-play"><div class="sd-stage ${d.cls}" data-s="0"><div class="sd-win sd-from">${d.from.replace('MAP',()=>bsWide()+bsTall())}</div><span class="sd-arr" aria-hidden="true">→</span><div class="sd-win sd-to">${d.to}</div>
 <div class="sd-ask"><div class="sd-type"></div><div><em>${d.chip}</em><span class="sd-send">↑</span></div></div>
 <svg class="sd-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 11-7 1.4L9.500 21z" fill="#1f0e17" stroke="#fff" stroke-width="1.6"/></svg></div>
 <div class="sd-side"><strong>${d.side}</strong><div class="sd-steps">${d.steps.map(([a,b],i)=>`<button type="button"><i>${i+1}</i><span>${a}<small>${b}</small></span><u></u></button>`).join('')}</div>
 <div class="sd-ctl"><button type="button" data-pp>暂停</button><button type="button" data-re>从头看</button><button type="button" data-copy="${esc(d.say+(d.link?' '+d.link:''))}">复制这句话去试试</button></div></div></div>
 ${skillMd(s.body)}
 <p class="sk-note" style="margin-top:14px">演示案例，内容为示意。${id==='web-clipper'?'表格为 CSV 格式，可用 Excel 打开；价格以官网为准。':''}</p></div>`}
})()
