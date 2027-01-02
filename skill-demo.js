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
// 后五篇共用：左边一段原文，点一句就能对上右边 [文字, 编号, 毛病]
const doc=(top,h,t)=>`<div class="sd-top">${dots}${top}</div><div class="sd-body"><div class="sd-txt"><h4>${h}</h4><p>${t.map(([x,k,bad])=>`<span${k===undefined?'':` data-k="${k}"`}${bad?` data-bad="${bad}"`:''}>${x}</span>`).join('')}</p></div></div>`
const list=a=>`<div class="sd-ol">${a.map(t=>`<p>${t}</p>`).join('')}</div>`
const sw=(c,t)=>`<i style="background:${c}"></i>${t}`
const reset=(p,s,name,ok)=>{$$('.sd-txt span',p.st).forEach(n=>{n.classList.toggle('in',s>0);n.classList.toggle('bad',s===3&&!!n.dataset.bad)});$$('.sd-chat>div,.sd-ol p',p.st).forEach(n=>n.classList.toggle('in',s===3));$$('.sd-opt span',p.st).forEach(o=>o.classList.remove('on'));$('.sd-tt',p.st).textContent=s===3?name:'和 AI 聊';$('.sd-to .sd-top b',p.st).textContent=s===3?ok:'';pick(p,s===3?0:-1)}
const typeIn=p=>$$('.sd-txt span',p.st).map((n,i)=>[300+i*450,()=>n.classList.add('in')])
const talk=p=>{const c=$$('.sd-chat>div',p.st),li=$$('.sd-ol p',p.st),end=()=>{const b=$('.sd-chat',p.st);b.scrollTop=b.scrollHeight}
 return{li,show:i=>()=>{pick(p,-1);c[i].classList.add('in');end()},line:(i,k)=>()=>{pick(p,k===undefined?i:k);li[i].classList.add('in');end()},aim:i=>()=>p.point('.sd-opt span',c[i]),hit:i=>()=>{p.tap();$('.sd-opt span',c[i]).classList.add('on')},edit:(i,t)=>()=>{li[i].textContent=t;li[i].classList.add('new');pick(p,i)}}}
const fix=(p,s,a,i,t)=>$$('.sd-ol p',p.st).forEach((l,k)=>{l.textContent=s===3&&k===i?t:a[k];l.classList.remove('new')})
const flip=(p,a,gap)=>a.map((k,i)=>[1700+i*gap,()=>pick(p,k)])
const dotsOf=(a,l)=>`<div class="sd-sw"><small>${l}</small>${a.map(([k,c,t])=>`<button type="button" data-t="${k}" aria-label="${t}" title="${t}" style="background:${c}"></button>`).join('')}</div>`
// 杂志风 PPT
const MAG=[['AI 客服已经试运行两周，',0],['主要回答退货、查物流这类常见问题。这两周一共来了 5000 个问题，'],['其中 3500 个是 AI 自己答完的，没有转给人工。',1],['用户原来平均要等 3 分钟，现在 10 秒就能收到回复。',2],['不过也有做得不好的地方，'],['遇到投诉，AI 的回答太生硬，有用户说“像在跟机器吵架”。',3],['所以我们建议，'],['下个月起投诉直接转人工，其他问题继续让 AI 答。',4]]
const LINE=['AI 客服，试运行两周','七成问题，AI 自己就答完','等回复，从 3 分钟到 10 秒','遇到投诉，AI 太生硬','投诉转人工，其余交给 AI']
const PAGE=['<em>内部汇报<span>5 页 · 5 分钟</span></em><strong>AI</strong><h5>客服，试运行两周</h5>','<strong>70</strong><i>%</i><h5>AI 自己就答完</h5><em>5000 个问题里的 3500 个</em>','<p><small>以前要等</small><strong>3</strong><sub>分钟</sub></p><p><small>现在只要</small><strong>10</strong><sub>秒</sub></p>','<q>像在跟<br>机器<mark>吵架</mark></q><em>一位投诉的用户</em>','<h5>投诉<br>转人工</h5><h6>其余交给 AI →</h6><em>下个月开始</em>']
const slide=(h,i,c)=>`<div class="${c} pg${i}" data-k="${i}"><div class="sd-pg">${h}</div></div>`
// 网页幻灯片
const OLD=[['AI 批改作文产品介绍',['给语文老师用的作文批改助手']],['产品价值',['老师现在改一篇作文，要 8 分钟','AI 先改一遍，老师只用看 2 分钟']],['使用流程',['1、老师拍照上传作文','2、AI 标出错别字和病句','3、老师检查并确认']],['补充说明',['AI 只提建议，最后的分数由老师来定']]]
const WEB=['<small>给语文老师的助手</small><h5>AI 批改作文</h5>','<small>改一篇作文</small><div class="wb-n"><p><b style="--to:8"></b>分钟</p><i>→</i><p class="hi"><b style="--to:2"></b>分钟</p></div><em>AI 先改一遍，老师再看</em>','<small>怎么用</small><div class="wb-f"><p><b>1</b>拍照上传</p><p><b>2</b>AI 挑错</p><p><b>3</b>老师确认</p></div>','<small>AI 只提建议</small><h5>分数<br><u>老师来定</u></h5>']
const web=(h,i,c)=>`<div class="${c} wb${i}" data-k="${i}"><div class="wb-pg">${h}</div></div>`
// 去 AI 味
const TONE=[['在人工智能飞速发展的今天，我们很高兴地宣布，智能相册迎来全新升级！',0,'套话'],['不仅大幅提升找图效率，更为用户带来极致体验。',3,'空话'],['过去找一张照片要翻好几分钟，现在输入“海边的狗”就能找到。',1],['值得注意的是，该功能受到了用户的广泛好评。',2,'谁说的？'],['让我们一起开启智能相册新篇章！',3,'口号']]
// 小红书图文
const XHS=[['我每天都用 AI，发现它答得好不好，就看你怎么说。',0],['先说清给谁看，比如“写给爸妈看的说明”。',1],['再给它一个例子，它照着学就行。',2],['还有，一次只让它做一件事，别一口气全丢过去。',3],['你们还有什么好办法？',4]]
const XL=['封面','说清给谁看','给它个例子','一次一件事','结尾，问问大家']
// 「杂志拼贴」是 xhs-cards 自带风格：撕纸边、胶带、剪字，全部用网页代码画
const tear=k=>{const r=i=>Math.abs(Math.sin(i*12.9+k*7.7)*43758.5)%1,n=24,a=[];for(let i=0;i<=n;i++)a.push(`${(i/n*100).toFixed(1)}% ${(r(i)*9).toFixed(1)}%`);for(let i=n;i>=0;i--)a.push(`${(i/n*100).toFixed(1)}% ${(100-r(i+50)*9).toFixed(1)}%`);return`clip-path:polygon(${a})`}
const scrap=(t,c,k)=>`<div class="xt ${c}"><span style="${tear(k)}">${t}</span></div>`
const cut=t=>`<h5>${[...t].map((c,i)=>`<b class="xk${i%5}">${c}</b>`).join('')}</h5>`
const pic=(v,h)=>`<svg viewBox="0 0 200 ${v}" aria-hidden="true">${h}</svg>`
const STAR='M50 4 63 36 97 38 71 60 80 94 50 75 20 94 29 60 3 38 37 36Z'
const ART=[
 pic(120,'<g class="xo"><path d="M8 14h112v62H62L38 98V76H8Z" fill="#fff"/><path d="M108 40h84v52h-14v20l-22-20h-48Z" fill="#ff4a2e"/></g><path d="M24 34h78M24 52h54" stroke="#111" stroke-width="7"/><path d="m128 66 14 14 28-30" stroke="#fff" stroke-width="9" fill="none"/>'),
 pic(130,'<g class="xo"><path d="M44 8h112v114H44Z" fill="#fff" transform="rotate(-4 100 65)"/></g><g transform="rotate(-4 100 65)" stroke="#111" stroke-width="5"><path d="M60 84h80M60 97h80M60 110h46"/></g><g class="xo"><circle cx="66" cy="46" r="30" fill="#2f6bff"/><circle cx="136" cy="46" r="30" fill="#2f6bff"/></g><path d="M94 44q7-8 14 0M36 42 14 30M166 42l22-12" stroke="#111" stroke-width="8" fill="none"/><circle cx="66" cy="46" r="26" fill="#bfe3ff" stroke="#111" stroke-width="8"/><circle cx="136" cy="46" r="26" fill="#bfe3ff" stroke="#111" stroke-width="8"/><path d="m54 50 16-18M124 50l16-18" stroke="#fff" stroke-width="6"/>'),
 pic(125,`<g class="xo"><path d="${STAR}" fill="#ffd21f" transform="translate(2 4) scale(1.12)"/><path d="${STAR}" fill="#ffd21f" transform="translate(140 58) scale(.56) rotate(10 50 50)"/></g><path d="M118 40q34-14 48 14m-13-8 13 9 8-14" stroke="#fff" stroke-width="6" fill="none"/>`),
 pic(125,'<g class="xo"><path d="M10 66h46v46H10Z" fill="#fff"/><path d="M146 66h46v46h-46Z" fill="#fff"/><path d="M58 18h84v84H58Z" fill="#ff4a2e" transform="rotate(-6 100 60)"/></g><path d="m18 74 30 30m0-30-30 30M154 74l30 30m0-30-30 30" stroke="#111" stroke-width="6"/><text x="100" y="88" transform="rotate(-6 100 60)" text-anchor="middle" fill="#fff" font-size="76" font-weight="900" font-family="Archivo,Arial Black,sans-serif">1</text>'),
 pic(120,'<g class="xo"><path d="M20 10h104v72H76l-24 26V82H20Z" fill="#ffd21f"/><path d="M122 56h68v44h-14v16l-18-16h-36Z" fill="#fff"/></g><text x="72" y="70" text-anchor="middle" fill="#111" font-size="66" font-weight="900" font-family="Archivo,Arial Black,sans-serif">?</text><path d="M134 72h44M134 86h26" stroke="#111" stroke-width="6"/>')]
const vs=(h,a,b)=>[cut(h),scrap(`<s>${a}</s>`,'no',3),scrap(b,'yes',8)]
const CARD=[[cut('3个习惯'),scrap('AI 更听话','big',5),scrap('会不会用，差在怎么说','tg',2)],vs('说清给谁看','写一份说明','写给爸妈看的说明'),vs('给它个例子','写得活泼一点','照这段话的语气写'),vs('一次一件事','文案、配图、翻译','先把文案写好'),[cut('还有啥'),scrap('好办法？','big',6),scrap('评论区聊聊','tg',4)]]
const XSTY=[['a','杂志拼贴','linear-gradient(135deg,#ffd21f 50%,#ff4a2e 50%)'],['b','奶油手账','#f6e3c0'],['c','极简黑白','#111'],['d','渐变清新','linear-gradient(135deg,#ffc9de,#bcd3ff)'],['e','信息卡片','#dfe5ee']]
const card=(h,i,c)=>`<div class="${c} xc${i}" data-k="${i}"><div class="xc">${h[0]}<i class="xp a"></i><i class="xp b"></i>${ART[i]}${h[1]}${h[2]}</div></div>`
// 信息图
const INFO=[['上个月有 1000 人打开了我们的 AI 修图 App，600 人传了照片，300 人修完了图，可最后只有 90 人保存下来。',0],['我们去问没保存的人，他们大多说“修得太假，不像我了”。',1],['大家讨论了很久，也提了不少想法。'],['下个版本先做「自然」模式，再把等待时间缩短。',2]]
const IL=['修完图，多少人保存','为什么不保存','下一步：自然模式、缩短等待']
const FACE=i=>{const[h,c,b]=[['#3b2417','#ffd9bd','#ffd34d'],['#1d1147','#f3b98f','#7fd8c4'],['#8a4a1f','#ffe0c9','#ff9fc0'],['#2a1d4d','#e9d9f7'],['#3a2d62','#efe2f8'],['#2a1d4d','#e4d3f4'],['#46397a','#efe2f8'],['#2a1d4d','#e9d9f7'],['#3a2d62','#e4d3f4'],['#46397a','#efe2f8']][i],y=i<3,L=i%2
 return`<div class="${y?'y':''}"><svg viewBox="0 0 80 68" aria-hidden="true"><rect width="80" height="68" rx="9" fill="${b||'#d9cff8'}"/>${L?`<path d="M20 58V32a20 20 0 0 1 40 0v26Z" fill="${h}"/>`:''}<path d="M14 68q2-18 26-18t26 18Z" fill="${y?'#fff':'#b9a9ee'}"/><path d="M34 42h12v10q-6 5-12 0Z" fill="${c}"/><circle cx="40" cy="32" r="14.5" fill="${c}"/><path d="${L?'M25 31q2-15 15-15t15 15q-9-1-15-8-5 7-15 8Z':'M25 30q-2-17 15-17t15 17l-4-7q-12 2-20-2Z'}" fill="${h}"/><circle cx="34.5" cy="34" r="1.7" fill="${h}"/><circle cx="45.5" cy="34" r="1.7" fill="${h}"/><path d="${y?'M35 39q5 5 10 0':'M35 41q5-4 10 0'}" stroke="${h}" stroke-width="2" fill="none" stroke-linecap="round"/></svg><i>${y?'✓':'✕'}</i></div>`}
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
 'magazine-deck':{cls:'sd-mag sd-w',h:'一大段文字，<span>一句话变成杂志风 PPT</span>',p:'场景：AI 产品经理要向老板汇报「AI 客服」试运行结果，手上只有一大段文字。',side:'从一段文字到 PPT，4 步',
  say:'帮我把这份汇报做成 5 页杂志风 PPT，老板只有 5 分钟。',chip:'已附上汇报文字',note:'成品是网页，打开就能放映，也能存成 PDF。',
  steps:[['手上只有一大段字','重点都埋在里面',4400],['对 AI 说一句话','说清几页、讲给谁',4900],['先定内容，再选风格','每页一句话，你来改',11900],['得到杂志风 PPT','点圆点，换个颜色',9000]],
  from:doc('汇报文字','AI 客服试运行汇报',MAG),
  to:`<div class="sd-top">${dots}<span class="sd-tt"></span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('先定每页讲哪句话：'+list(LINE))}${me('第 4 页，直接用用户的原话')}${ai('改好了。想要哪种风格？'+opt(['时尚前卫','象牙编辑部','午夜画廊','北欧晨雾','胶片暖调']))}</div>
   <div class="sd-fin sd-deck"><div class="sd-view">${PAGE.map((h,i)=>slide(h,i,'sd-sl')).join('')}</div><div class="sd-ths">${PAGE.map((h,i)=>slide(h,i,'sd-th')).join('')}</div>${dotsOf([['a','#d6ff3f','荧光黄'],['b','#4350ff','电光蓝'],['c','#ff5a26','亮橙']],'换个颜色')}</div></div>`,
  set(p,s){p.st.dataset.th='a';reset(p,s,'AI 客服汇报','✓ 5 页，做好了');fix(p,s,LINE,3,'“像在跟机器吵架”')},
  play(p,s){
   if(s===0)return typeIn(p)
   if(s===3)return flip(p,[1,2,3,4,0],1500)
   if(s!==2)return[]
   const t=talk(p)
   return[[600,t.show(0)],...LINE.map((l,i)=>[1100+i*850,t.line(i)]),[5700,t.show(1)],[6900,t.edit(3,'“像在跟机器吵架”')],[8200,t.show(2)],[9500,t.aim(2)],[10400,t.hit(2)]]}},
 'web-slides':{cls:'sd-web sd-w',h:'旧 PPT，<span>一句话变成会动的网页</span>',p:'场景：AI 产品经理要给学校演示「AI 批改作文」，可手上的 PPT 又旧又死板。',side:'从旧 PPT 到网页，4 步',
  say:'把这份旧 PPT 改成网页版，要给学校老师演示。',chip:'已附上 旧版介绍.pptx',note:'成品是一个网页文件，用浏览器打开就能放映，不能用 PowerPoint 编辑。',
  steps:[['手上有份旧 PPT','字多、呆板，没人想看',3800],['对 AI 说一句话','把旧文件丢给它',4700],['先看 3 种样子','不用形容，挑一个就行',8600],['得到会动的网页','数字会滚动，点了能翻页',9600]],
  from:`<div class="sd-top">${dots}旧版介绍.pptx</div><div class="sd-body"><div class="op">${OLD.map(([h,l],i)=>`<div class="op-s" data-k="${i}"><div><h6>${h}</h6>${l.map(x=>`<p>${x}</p>`).join('')}</div></div>`).join('')}</div></div>`,
  to:`<div class="sd-top">${dots}<span class="sd-tt"></span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('4 页内容都留着。同一页，先做 3 种样子给你挑：<div class="wb-3">'+[['a','清爽商务'],['b','暗色科技'],['c','温暖叙事']].map(([k,t])=>`<div class="t${k}"><div class="wb-s on wb1"><div class="wb-pg">${WEB[1]}</div></div><small>${t}</small></div>`).join('')+'</div>')}${me('要第一种，干净')}${ai('好，照这个做完 4 页。')}</div>
   <div class="sd-fin sd-deck"><div class="sd-view">${WEB.map((h,i)=>web(h,i,'wb-s sd-sl')).join('')}</div><div class="sd-ths four">${WEB.map((h,i)=>web(h,i,'wb-s sd-th')).join('')}</div>${dotsOf([['a','#1d4ed8','清爽商务'],['b','#0c1220','暗色科技'],['c','#d65a34','温暖叙事']],'换个样子')}</div></div>`,
  set(p,s){p.st.dataset.th='a';reset(p,s,'AI 批改作文','✓ 4 页，做好了');$$('.op-s',p.st).forEach(n=>n.classList.toggle('in',s>0));$$('.wb-3>div',p.st).forEach((n,i)=>{n.classList.toggle('in',s===3);n.classList.toggle('sel',s===3&&!i)})},
  play(p,s){
   if(s===0)return $$('.op-s',p.st).map((n,i)=>[300+i*500,()=>n.classList.add('in')])
   if(s===3)return flip(p,[1,2,3,1],1900)
   if(s!==2)return[]
   const t=talk(p),w=$$('.wb-3>div',p.st)
   return[[600,t.show(0)],...w.map((n,i)=>[1300+i*900,()=>n.classList.add('in')]),[4500,()=>p.point('.wb-3>div')],[5400,()=>{p.tap();w[0].classList.add('sel')}],[6100,t.show(1)],[7100,t.show(2)]]}},
 'de-ai-tone':{cls:'sd-tone',h:'一股 AI 味的文案，<span>改得像真人说话</span>',p:'场景：AI 产品经理写「智能相册」的上线公告，越读越像机器写的。',side:'从 AI 味到人话，4 步',
  say:'帮我去掉这段公告的 AI 味，要像真人说话。',chip:'已附上公告草稿',
  steps:[['读着像机器写的','字很多，没说清啥',4000],['对 AI 说一句话','把文案丢给它',4700],['挑出毛病，缺的问你','不知道的，它不乱编',11200],['得到一段人话','点一句，看它从哪改的',5000]],
  from:doc('公告草稿','智能相册上线公告',TONE),
  to:`<div class="sd-top">${dots}<span class="sd-tt"></span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('找到 4 处 AI 味：'+list(['开头是套话','“极致体验”等于没说','“广泛好评”，谁说的？','结尾在喊口号']))}${ai('套话和口号我删掉。<b>好评是谁说的？</b>我不能编，你告诉我。')}${me('试用的 20 个同事，15 个说会常用')}${ai('好，写进去了。')}</div>
   <div class="sd-fin sd-say"><p data-k="0">智能相册升级了。</p><p data-k="1">以前找一张照片，要翻好几分钟。现在打“海边的狗”，就出来了。</p><p data-k="2">试用的 20 个同事里，15 个说会常用。</p><small data-k="3">删掉了 2 句空话</small></div></div>`,
  set(p,s){reset(p,s,'改好的公告','✓ 意思没变')},
  play(p,s){
   if(s===0)return typeIn(p)
   if(s===3)return flip(p,[1,2],1400)
   if(s!==2)return[]
   const t=talk(p),b=$$('.sd-txt [data-bad]',p.st)
   return[[600,t.show(0)],...b.map((n,i)=>[1200+i*1000,()=>{t.line(i,-1)();n.classList.add('bad')}]),[5500,t.show(1)],[7800,t.show(2)],[9600,t.show(3)]]}},
 'xhs-cards':{cls:'sd-xhs sd-w',h:'一段随手笔记，<span>一句话变成小红书图文</span>',p:'场景：AI 产品经理想把自己用 AI 的心得发到小红书，但只有几行笔记。',side:'从笔记到图文，4 步',
  say:'帮我把这段笔记做成一组小红书图片，配好文案。',chip:'已附上笔记',note:'5 种都是这个 Skill 自带的风格。发布前自己再看一遍。',
  steps:[['手上只有几行笔记','想发，又不会做图',3600],['对 AI 说一句话','把笔记丢给它',4700],['拆成 5 张，你来挑','封面和风格你说了算',12200],['图片和文案都有了','5 种风格，点一下就换',13400]],
  from:doc('我的笔记','和 AI 说话的小习惯',XHS),
  to:`<div class="sd-top">${dots}<span class="sd-tt"></span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('拆成 5 张，一张只讲一件事：'+list(XL))}${ai('封面用哪句？'+opt(['3 个习惯，AI 更听话','AI 总答偏？改这 3 处']))}${ai('想要哪种风格？'+opt(XSTY.map(([k,t,c])=>sw(c,t))))}</div>
   <div class="sd-fin xh"><div class="xh-v">${CARD.map((h,i)=>card(h,i,'sd-sl')).join('')}</div><div class="xh-r"><div class="xh-t">${CARD.map((h,i)=>card(h,i,'sd-th')).join('')}</div><div class="xh-c"><b>AI 总答不到点上？试试这 3 个习惯</b><span>#AI工具 #提示词 #AI产品经理 #效率 #职场</span></div></div><div class="xh-f">${XSTY.map(([k,t])=>`<button type="button" data-t="${k}">${t}</button>`).join('')}</div></div></div>`,
  set(p,s){p.st.dataset.th='a';reset(p,s,'小红书图文','✓ 5 张图 + 文案')},
  play(p,s){
   if(s===0)return typeIn(p)
   if(s===3)return[...['b','c','d','e','a'].map((k,i)=>[1700+i*1500,()=>{p.st.dataset.th=k}]),...[1,2,3,0].map((k,i)=>[9200+i*1100,()=>pick(p,k)])]
   if(s!==2)return[]
   const t=talk(p)
   return[[600,t.show(0)],...XL.map((l,i)=>[1100+i*750,t.line(i)]),[5300,t.show(1)],[6400,t.aim(1)],[7300,t.hit(1)],[8300,t.show(2)],[9500,t.aim(2)],[10400,t.hit(2)]]}},
 'infographic':{cls:'sd-info sd-w',h:'一长段复盘，<span>一句话变成一张图</span>',p:'场景：AI 产品经理写了「AI 修图」的数据复盘，字太多，同事抓不到重点。',side:'从复盘到信息图，4 步',
  say:'帮我把这段复盘做成一张信息图，同事一眼能看懂。',chip:'已附上复盘文字',
  steps:[['一段全是数字的话','看完也记不住',3600],['对 AI 说一句话','把文字丢给它',4700],['只留重点，你来定','先突出什么，你选',11600],['得到一张信息图','点一块，看它来自哪句',7000]],
  from:doc('数据复盘','AI 修图上月复盘',INFO),
  to:`<div class="sd-top">${dots}<span class="sd-tt"></span><b></b></div><div class="sd-body"><div class="sd-chat">${ai('一张图只突出一件事，你选哪个？'+opt(['修完图却不保存','传照片的人太少']))}${ai('好。别的话先删掉，只留 3 块：'+list(IL))}${me('下一步只写自然模式')}${ai('改好了，开始画。')}</div>
   <div class="sd-fin ig"><div class="ig-s"><h5 data-k="0">10 个人修完图，<b>7 个没保存</b></h5><div class="ig-p" data-k="0">${[0,1,2,3,4,5,6,7,8,9].map(FACE).join('')}</div><div class="ig-r"><div data-k="1"><small>他们说</small><p>修得太假，<br>不像我了</p></div><i>→</i><div class="ig-n" data-k="2"><small>下一版</small><p>先做<br>「自然」模式</p></div></div><em>上月修完图 300 人，保存 90 人</em></div></div></div>`,
  set(p,s){reset(p,s,'AI修图复盘.png','✓ 一张图，直接能发');if(s===3)pick(p,-1);fix(p,s,IL,2,'下一步：自然模式')},
  play(p,s){
   if(s===0)return typeIn(p)
   if(s===3)return flip(p,[0,1,2,-1],1300)
   if(s!==2)return[]
   const t=talk(p)
   return[[600,t.show(0)],[1900,t.aim(0)],[2800,t.hit(0)],[3800,t.show(1)],...IL.map((l,i)=>[4500+i*900,t.line(i)]),[7800,t.show(2)],[9000,t.edit(2,'下一步：自然模式')],[10200,t.show(3)]]}},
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
 st.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(k&&s===3){pick(p,+k.dataset.k)};const h=e.target.closest('[data-t]');if(h&&s===3)st.dataset.th=h.dataset.t})
 if(RM){on=false;go(3);t=d.steps[3][2];label()}else go(0)
 last=performance.now();requestAnimationFrame(tick)
}
// SKILL.md 先显示一部分，点按钮展开；没有演示的 Skill 也用它
const SEEN={}
// 安装包：zip 里是「Skill 名/SKILL.md」，内容直接取自网站上的全文
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xEDB88320:n>>>1;return n>>>0})
const skillZip=window.skillZip=(id,body)=>{
 const e=new TextEncoder(),f=e.encode(id+'/SKILL.md'),d=e.encode(body.trimEnd()+'\n'),t=new Date(),c=(d.reduce((a,b)=>CRC[(a^b)&255]^a>>>8,-1)^-1)>>>0
 const le=(...a)=>a.flatMap(([v,n])=>Array.from({length:n},(_,i)=>v>>>8*i&255))
 const h=[[20,2],[0x800,2],[0,2],[t.getHours()<<11|t.getMinutes()<<5|t.getSeconds()>>1,2],[t.getFullYear()-1980<<9|t.getMonth()+1<<5|t.getDate(),2],[c,4],[d.length,4],[d.length,4],[f.length,2],[0,2]]
 const a=le([0x04034b50,4],...h),b=le([0x02014b50,4],[0x314,2],...h,[0,2],[0,2],[0,2],[0x81a40000,4],[0,4]),o=a.length+f.length+d.length
 return new Blob([new Uint8Array(a),f,d,new Uint8Array(b),f,new Uint8Array(le([0x06054b50,4],[0,2],[0,2],[1,2],[1,2],[b.length+f.length,4],[o,4],[0,2]))],{type:'application/zip'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-skzip]');if(!b)return;const s=SEEN[b.dataset.skzip];if(!s)return
 const a=document.createElement('a');a.href=URL.createObjectURL(skillZip(s.id,s.body));a.download=s.id+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)
 const t=b.textContent;b.textContent='已下载 ✓';setTimeout(()=>b.textContent=t,1800)})
const install=s=>`<div class="sd-get"><strong>怎么安装</strong><ol><li><b>下载安装包</b><span>得到 ${s.id}.zip</span><button type="button" data-skzip="${s.id}">下载 Skill</button></li><li><b>安装到你的 AI</b><dl><dt>Claude</dt><dd><a href="https://claude.ai/plugins" target="_blank" rel="noopener">Plugins 页</a> → Add → Upload plugin，上传 zip</dd><dt>Gemini</dt><dd><a href="https://gemini.google.com" target="_blank" rel="noopener">Customize</a> → Skills → Create → Upload，上传解压出的 SKILL.md</dd><dt>Codex</dt><dd>解压后，把文件夹放进 <code>~/.agents/skills/</code></dd></dl></li><li><b>说一句话就能用</b><span>比如：“${esc(s.tr)}”</span></li></ol><p>用 Claude Code：解压后，把文件夹放进 <code>~/.claude/skills/</code>。<br>用其他 AI：点“复制 Skill”，粘贴到对话开头，只在这次对话里有效。</p></div>`
const skillMd=window.skillMd=body=>`<div class="sd-md"><strong>SKILL.md 全文</strong><pre class="rd-pre">${esc(body)}</pre><button type="button" data-more aria-expanded="false">展开全部</button></div>`
document.addEventListener('click',e=>{const b=e.target.closest('.sd-md [data-more]');if(!b)return;const m=b.parentNode,o=m.classList.toggle('open');b.textContent=o?'收起':'展开全部';b.setAttribute('aria-expanded',o);if(!o)m.scrollIntoView({block:'nearest'})})
window.showSkillDemo=(id,s)=>{
 SEEN[id]=s;const d=DEMO[id];if(!d)return''
 requestAnimationFrame(()=>{const r=document.querySelector(`.skd[data-id="${id}"]`);if(r&&!r.dataset.ok){r.dataset.ok=1;mount(r,d)}})
 return `<div class="sk-case clip-case skd" data-id="${id}"><h3>${d.h}</h3><p>${d.p}</p>
 <div class="sd-play"><div class="sd-stage ${d.cls}" data-s="0"><div class="sd-win sd-from">${d.from.replace('MAP',()=>bsWide()+bsTall())}</div><span class="sd-arr" aria-hidden="true">→</span><div class="sd-win sd-to">${d.to}</div>
 <div class="sd-ask"><div class="sd-type"></div><div><em>${d.chip}</em><span class="sd-send">↑</span></div></div>
 <svg class="sd-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 11-7 1.4L9.500 21z" fill="#1f0e17" stroke="#fff" stroke-width="1.6"/></svg></div>
 <div class="sd-side"><strong>${d.side}</strong><div class="sd-steps">${d.steps.map(([a,b],i)=>`<button type="button"><i>${i+1}</i><span>${a}<small>${b}</small></span><u></u></button>`).join('')}</div>
 <div class="sd-ctl"><button type="button" data-pp>暂停</button><button type="button" data-re>从头看</button><button type="button" data-copy="${esc(d.say+(d.link?' '+d.link:''))}">复制这句话去试试</button></div></div></div>
 ${install(s)}
 ${skillMd(s.body)}
 <p class="sk-note" style="margin-top:14px">演示案例，内容为示意。${id==='web-clipper'?'表格为 CSV 格式，可用 Excel 打开；价格以官网为准。':d.note||''}</p></div>`}
})()
