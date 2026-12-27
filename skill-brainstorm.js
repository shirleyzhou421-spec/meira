// 头脑风暴 Skill 的详情页，由 index.html 的 openSkill 调用
(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
// 每个点子在三个标准上的得分（演示用）：用的人多 / 做得快 / 别人少有
const BS={
 rule:['用的人多','做得快','别人少有'],
 idea:[
  {t:'帮你选吃什么',s:[3,2,1],what:'打开 App，AI 直接选好 3 样，点一下就下单',who:'每天中午纠结吃什么的上班族',why:'上班族天天会遇到，还能先做个小版本',step:'先给 20 位同事手动推荐一周午饭，看他们点不点',
   f:[['🍱','饭点推荐 3 样','打开就能看到，不用自己翻'],['💬','说清推荐理由','比如“你好几天没吃牛肉了”'],['🔄','不喜欢就换一批','越换越懂你的口味'],['✅','一键下单','地址和口味自动填好']]},
  {t:'多人点餐自动算钱',s:[1,3,1],what:'几个人一起点，AI 算好每人该付多少',who:'经常拼单的同事',why:'只在结算页加一步，做起来最快',step:'先找 5 个常拼单的小组，看看他们现在怎么算钱',
   f:[['🧾','算好每人多少钱','配送费和优惠券一起平摊'],['📤','一键发给大家','每人只看到自己那份'],['🔔','没付款自动提醒','不用你一个个去催'],['✏️','算错了可以改','谁多加了菜，点一下就调']]},
  {t:'一句话下单',s:[2,1,2]},
  {t:'吃腻了提醒换口味',s:[2,2,3],what:'发现你老吃同一家，AI 推荐口味相近的新店',who:'总点那几家、又懒得挑的人',why:'别的 App 很少有，还是你自己想到的点子',step:'翻一翻数据，看多少人一周重复点同一家',
   f:[['🔁','发现你吃腻了','同一家连点 4 天就提醒'],['🍲','推荐口味相近的店','爱吃黄焖鸡，就推砂锅鸡'],['💬','说清哪里像','比如“一样下饭，没那么咸”'],['🙅','不想看就关掉','提醒由你决定要不要']]}
 ],
 // 脑图：[颜色, 一级文字, [x,y], [[二级文字,x,y],…]]，画布 520×850，中心 260,425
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
const bsSvg=(id,box,line,lab)=>`<svg class="${id}" viewBox="${box}" role="img" aria-label="一张手写的头脑风暴图：中间是给外卖 App 加什么 AI 功能，周围分出加什么好、用户想要啥、哪个值得做、怎么做得快、谁会用、别人做了啥，每个问题又带出更多问题，没有结论"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs><g filter="url(#${id})" fill="none" stroke-linecap="round">${line}</g>${lab}</svg>`
// 横版：电脑上用
function bsWide(){
 let line='',lab=''
 BS.wide.forEach((side,s)=>{
  const d=s?1:-1,X=v=>600+d*v;let k=0
  side.forEach((m,b)=>{
   const [c,t,,kids]=BS.map[m],ys=kids.map(()=>38+k++*61),y=Math.round(ys.reduce((a,v)=>a+v,0)/ys.length),rx=[...t].length*13+17,x=X(b===1?226:206)
   line+=bsCur(X(b===1?122:84),220+(b-1)*42,b===1?x-d*rx:x-d*rx*.72,b===1?y:y+(b?-18:18),c,4)+bsRing(x,y,rx,c);lab+=bsWord(t,x,y,c,28)
   kids.forEach(([w],i)=>{
    const wy=ys[i],wx=X(390+(i%2?8:0)),h=[...w].length*13.5+8,n=BS.next[w],nx=X(541),nh=[...n].length*10.5+5
    line+=bsCur(x+d*rx*(wy===y?1:.86),y+Math.sign(wy-y)*12,wx-d*h,wy,c,2.2)+bsCur(wx+d*h,wy,nx-d*nh,wy+(i%2?5:-4),c,1.6)
    lab+=bsWord(w,wx,wy,'#3a2c33',27)+bsWord(n,nx,wy+(i%2?5:-4),'#6f6067',22)
   })
  })
 })
 line+='<ellipse cx="600" cy="220" rx="124" ry="58" fill="#fff3a8" stroke="#1f0e17" stroke-width="3"/>'
 return bsSvg('bs-wide','0 0 1200 440',line,lab+bsWord('给外卖 App',600,202,'#1f0e17',32)+bsWord('加什么 AI 功能？',602,238,'#1f0e17',28))
}
// 竖版：手机上用
function bsTall(){
 let line='',lab=''
 const stop=(x1,y1,x2,y2,g)=>{const d=Math.hypot(x2-x1,y2-y1);return [Math.round(x2-(x2-x1)/d*g),Math.round(y2-(y2-y1)/d*g)]}
 for(const [c,t,[x,y],kids] of BS.map){
  const rx=[...t].length*13+17,edge=(px,py)=>{const dx=px-x,dy=py-y,k=1/Math.hypot(dx/rx,dy/25);return [Math.round(x+dx*k),Math.round(y+dy*k)]}
  line+=bsCur(260,425,...edge(260,425),c,4)+bsRing(x,y,rx,c);lab+=bsWord(t,x,y,c,28)
  for(const [k,kx,ky] of kids){line+=bsCur(...edge(kx,ky),...stop(x,y,kx,ky,19),c,2.2);lab+=bsWord(k,kx,ky,'#3a2c33',27)}
 }
 for(const [t,x,y,fx,fy,c] of BS.more){line+=bsCur(fx,fy,...stop(fx,fy,x,y,15),c,1.6);lab+=bsWord(t,x,y,'#6f6067',23)}
 line+='<ellipse cx="260" cy="425" rx="120" ry="58" fill="#fff3a8" stroke="#1f0e17" stroke-width="3"/>'
 return bsSvg('bs-tall','0 40 520 805',line,lab+bsWord('给外卖 App',260,407,'#1f0e17',32)+bsWord('加什么 AI 功能？',262,443,'#1f0e17',28))
}
function bsPick(on){
 const sc=BS.idea.map(x=>on.reduce((a,k)=>a+x.s[k],0)),w=BS.idea[sc.indexOf(Math.max(...sc))]
 return {me:on.map(k=>BS.rule[k]).join('，还要')+'。',
  ai:`那建议先做<b>「${w.t}」</b>。${w.why}。<br>第一步：${w.step}。<br>你觉得可以吗？`,
  tag:`想清楚了，先做「${w.t}」`,
  plan:`<h4>${w.t}</h4><dl><dt>做什么</dt><dd>${w.what}</dd><dt>给谁用</dt><dd>${w.who}</dd><dt>为什么先做它</dt><dd>${w.why}</dd><dt>第一步</dt><dd>${w.step}</dd></dl>`,
  panel:`<strong>功能有这些</strong>${w.f.map(([e,a,b])=>`<div class="bs-f"><i>${e}</i><span>${a}<small>${b}</small></span></div>`).join('')}`}
}
function showBrainstorm(s){
 const say='帮我头脑风暴一下：想给外卖 App 加个 AI 功能，但想不出加什么。',r=bsPick([0,1]),dots='<i></i><i></i><i></i>'
 const ai=h=>`<div class="bs-a"><i>AI</i><div>${h}</div></div>`,me=(h,c='')=>`<div class="bs-u${c}">${h}</div>`
 return `<div class="sk-case clip-case bs-case">
 <h3>越想越乱的时候，<span>让 AI 陪你一步步想清楚</span></h3>
 <p>场景：产品经理想给外卖 App 加个 AI 功能，但不知道加什么。</p>
 <div class="bs-flow">
 <div class="bs-side"><div class="bs-tag">用之前<small>自己想，越想越散，没有结论</small></div><div class="bs-map">${bsWide()}${bsTall()}</div></div>
 <div class="bs-side"><div class="clip-ask"><strong>对 AI 说</strong><div><div class="clip-ready">装好「头脑风暴」Skill 后，把想法说出来就行</div><blockquote>${esc(say)}</blockquote></div><div class="sk-tools"><button type="button" data-copy="${esc(say)}">复制指令</button></div></div></div>
 <div class="bs-side"><div class="bs-tag">和 AI 一起想<small>它提问、出主意，你来做决定</small></div>
 <div class="bs-win"><div class="bs-bar0">${dots}<span>头脑风暴</span></div><div class="bs-log">
 ${me(say)}
 ${ai(`好，先问一个问题：这个功能最想帮谁？<div class="bs-opt"><span class="on">纠结吃什么的上班族</span><span>一起拼单的同事</span><span>想吃健康点的人</span></div>`)}
 ${me('每天中午纠结吃什么的上班族。')}
 ${ai(`明白。我先想到 3 个方向：<ol><li>1. <b>帮你选吃什么</b>：直接选好 3 样</li><li>2. <b>多人点餐自动算钱</b>：每人多少算清楚</li><li>3. <b>一句话下单</b>：说一声就点好</li></ol>你有想补充的吗？`)}
 ${me('再加一个：老吃同一家，吃腻了提醒我换口味。')}
 ${ai(`好主意，加上了，现在有 4 个。你最看重什么？我按它来排。<div class="bs-opt" role="group" aria-label="选择标准，可多选">${BS.rule.map((t,i)=>`<button type="button" data-bs="${i}" aria-pressed="${i<2}">${t}</button>`).join('')}</div>`)}
 ${me(r.me,' bs-me')}
 ${ai(`<div class="bs-ai" aria-live="polite">${r.ai}</div>`)}
 ${me('可以，就做这个。')}
 </div><div class="bs-in" aria-hidden="true">继续聊…<i>↑</i></div></div></div>
 <div class="bs-side"><div class="bs-tag">用之后<small class="bs-res">${r.tag}</small></div>
 <div class="bs-out"><div class="bs-got"><div class="bs-lb">你得到的方案</div><div class="bs-plan">${r.plan}</div></div>
 <div class="bs-card2">${r.panel}</div></div></div></div>
 <p class="sk-note" style="margin-top:16px">演示案例：对话为节选，内容为示意。对话里的「最看重什么」可以点，换个选择，结果会跟着变。</p>
 <details><summary>SKILL.md 全文</summary><pre class="rd-pre">${esc(s.body)}</pre></details></div>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.bs-case [data-bs]');if(!b)return
 const box=b.closest('.bs-case'),all=[...box.querySelectorAll('[data-bs]')],on=b.getAttribute('aria-pressed')==='true',picked=()=>all.filter(x=>x.getAttribute('aria-pressed')==='true')
 if(on&&picked().length===1)return // 至少留一个标准
 b.setAttribute('aria-pressed',String(!on))
 const r=bsPick(picked().map(x=>+x.dataset.bs)),set=(q,h)=>box.querySelector(q).innerHTML=h
 set('.bs-me',r.me);set('.bs-ai',r.ai);set('.bs-res',r.tag);set('.bs-plan',r.plan);set('.bs-card2',r.panel)
})
window.showBrainstorm=showBrainstorm
})()
