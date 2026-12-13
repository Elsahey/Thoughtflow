window.__ModuleLoader__.load({id:'dsh-thoughtflow',factory(require){
'use strict'
const {createElement:h,useEffect,useMemo,useState,useRef,useSyncExternalStore}=require('react')
const compact=t=>t.replace(/\s+/g,'').toLowerCase()
const intents=[
 ['目标澄清',/^(我其实|我换个描述|我的目标|我的目的|我真正|核心需求|我希望)/],
 ['表达反馈',/病句|不通顺|说通顺|措辞|语气太|别啰嗦|换个说法|怎么读/],
 ['回到主线',/回到主线|继续原来|回到刚才|先不管|回到正题/],
 ['概念追问',/什么意思|怎么理解|是啥意思|解释一下|什么含义|什么叫/],
 ['风险核对',/安全隐患|残留|有风险|安全吗|有隐患/],
 ['故障排查',/报错|打不开|空白|闪退|加载失败|排查|无法启动|出错了|不生效/],
 ['验证结果',/前后|验证一下|确认效果|是否生效|测试结果|有变化吗|符合预期/],
 ['上手试用',/如何使用|怎么用|如何用|已安装|安装了|怎么操作/],
 ['目标澄清',/我换个描述|我其实|核心需求|我的目的|我希望|我真正|我想要|我的目标|真正想要/],
 ['方案对照',/区别|差异|有什么不同|不可能三角|对比|相比|优缺点|有何不同/],
 ['临时追问',/顺便|插一句|题外话|临时问|另外问|好奇/],
 ['推进任务',/开始做|直接做|下一步|按这个|实现一下|继续开发|就选|决定用|确定用|可以做了/]
]
const concepts=[
 ['会话',/session|对话|会话|聊天/i],['图谱',/画布|连线|会话图|关系图|脑图|思维图|导图|改图/],
 ['编辑',/调整|修改|更改|编辑|改动|改图/],['流程',/编排|规划|部署|工作流|流程/],
 ['定位',/迷失|走偏|主线|找回|跑偏/],['插件',/插件|扩展|plugin/i],['存储',/保存|存储|持久化|存档/],
 ['可用性',/加载|打开|点开|启动/],['安全',/隐私|泄露|隐患|风险|安全/]
]
const terms=t=>{
 const map=new Map()
 for(const [k,r] of concepts)if(r.test(t))map.set('@'+k,1.8)
 for(const [w] of t.toLowerCase().matchAll(/[a-z][a-z0-9._-]+|[\u4e00-\u9fff]{2,}/g)){
  if(/^[a-z]/.test(w)){map.set(w.replace(/^dsh-/,''),w==='dsh'?0.3:3);continue}
  for(let i=1;i<w.length;i++){
   const word=w.slice(i-1,i+1)
   if(!/这个|那个|一个|可以|什么|怎么|是否|一下|的话|还有|然后|你能|我想|我的|帮我|现在|已经|你觉|觉得|里面|其实|我们|一样|这种|那个|的是/.test(word))map.set(word,.65)
  }
 }
 return map
}
function title(q){
 const parts=q.split(/[。？！?!，,\n；]/).map(x=>x.trim().replace(/^(我想知道|能不能|请问|请你|帮我|你觉得|我觉得|我希望|比如|我其实是|我其实|我想要|我想|那么|然后|另外|但是|如果是|我通过)/,'')).filter(Boolean)
 const score=t=>Math.min(12,t.length)*.25+(/主线|走偏|目标|迷失|痛点|核心/.test(t)?5:0)+(/修改|调整|使用|空白|区别|隐患|卸载|三角|通顺|实现|存储|安装|如何|怎么|安排|排列/.test(t)?3:0)+(/[a-z]{3}/i.test(t)?1:0)
 return parts.sort((a,b)=>score(b)-score(a))[0]||q
}
function fromSnapshot(s){
 const arr=[]
 for(const n of s?.nodes||[]){
  if(n.kind==='user'||n.kind==='steering'){
   const q=(n.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(' ').trim()
   if(q)arr.push({q,a:''})
  }else if(n.kind==='assistant'&&arr.length){
   for(const b of n.blocks||[])if(b.kind==='text')arr.at(-1).a=(arr.at(-1).a+' '+b.text).slice(0,1600)
  }
 }
 return arr
}
const dimensions=[
 ['time','时间'],['topic','话题'],['goal','目标'],['link','关系']
]
const subjects=[
 ['设计/视觉/配色',/配色|颜色|色板|黑白灰|色彩/],['设计/视觉/字体',/字体|字号|字重/],
 ['设计/交互/导航',/导航|定位原文|跳转|缩略图|minimap/i],['设计/视觉/布局',/布局|间距|排版|样式/],
 ['设计/视觉',/视觉|界面设计|设计稿|外观/],['设备/数位板/驱动',/驱动|安装包/],['设备/数位板/压感',/压感|笔压|画笔/],
 ['设备/数位板',/数位板|充电笔/],['设备/外设连接',/鼠标|USB/i],['开发/插件/安装',/安装插件|插件安装|卸载/],
 ['开发/插件/集成',/接入|对接|接口|API\b/i],['开发/插件',/插件|plugin/i],
 ['会话/结构/分支',/迷失|主线任务|支线|走偏|分支/],['会话/结构/话题',/话题|语义|聚类/],['会话/结构',/会话图|画布|思维图|连线/],
 ['成本',/价格|费用|报价|预算|成本/],['交付/导出',/导出|下载|打包/],['交付/发布',/发布|上线/],
 ['风险',/安全|隐患|病毒|隐私/],['沟通',/病句|通顺|语气|措辞/]
]
function splitText(q){
 // Preserve question wording. Split separate requests but keep continuations and code intact.
 if(q.includes('~~~')||q.includes('\x60\x60\x60'))return [q]
 const pieces=q.split(/(?<=[。！？!?；;])\s*|\n+|[，,、 ]+(?=(?:另外|顺便|同时|再帮|再问|还有|帮我|也请|然后请|再看|以及|并且|并检查|还要|还想|其次|接着)|\d+[、.)])/u)
 const out=[]
 for(const raw of pieces){
  const t=raw.trim()
  if(!t)continue
  if(out.length&&(/^(?:请|帮我|麻烦)?(?:检查|看看|查查|分析|确认|处理)(?:下|一下)?[。！？!?]*$/.test(t)||/^[。！？!?；;]+$/.test(t)||/^(?:比如|例如|也就是|因为|具体来说|这样的话)/.test(t)||/^(?:比如|请问|例如|我想知道|我想问|以下)[：:]?$/.test(out.at(-1))))out[out.length-1]+=' '+t
  else out.push(t)
 }
 return out.length?out:[q]
}
function classify(s){
 if(/不对|纠正|改成|搞错|不是.+是|理解错/.test(s))return '修正'
 if(/回到|重新讨论|再说回|继续之前/.test(s))return '回溯'
 if(/结合|合并|整合|综合/.test(s))return '合并'
 if(/确认完成|已经解决|成功了|可以了|测试通过|已恢复/.test(s)&&!/[?？]|没有|还没|是否/.test(s))return '确认'
 if(/先不做|先别|暂缓|暂停|搁置/.test(s))return '暂缓'
 if(/放弃|取消这个|不再需要/.test(s))return '取消'
 return intents.find(([,r])=>r.test(s))?.[0]||'延续讨论'
}
const statusOf=k=>({'确认':'用户确认','取消':'已取消','暂缓':'已暂缓','故障排查':'遇到阻碍','验证结果':'待核对'}[k]||'待确认')
function goalName(s,label){
 const action=s.match(/(?:我的目标是|想要|希望|目的是|我想|帮我)([^。，；！？]{4,40})/)?.[1]
 const t=(action||label).replace(/^(?:怎么|如何|能否|怎样|有没有|我想知道|想知道|我要)/,'').replace(/(?:吗|呢|吧)$/,'')
 if(/(?:在哪|如何使用|怎么用|怎么操作|怎么打开)/.test(t))return '了解'+t.replace(/(?:在哪|如何使用|怎么用|怎么操作|怎么打开)/,'')+'的用法'
 if(/(?:对比|区别|优缺点)/.test(t))return '比较'+t.replace(/(?:有什么区别|有区别|区别|对比)/,'')
 return t.slice(0,28)||label
}
function fragments(){
 let cache=[]
 return rows=>{
  cache=rows.map((row,i)=>{
   if(cache[i]?.q===row.q&&cache[i].a===row.a)return cache[i]
   const parts=splitText(row.q)
   return {...row,reply:terms(row.a),parts:parts.map((s,j)=>({s,turn:i,key:i+'.'+j,num:''+(i+1)+(parts.length>1?'·'+(j+1):''),features:terms(s),intent:classify(s),tags:subjects.filter(([,r])=>r.test(s)).map(([k])=>k)}))}
  })
  return cache
 }
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null
function nouns(s){
 const stop=/^(?:现在|大概|可以|怎么|一下|帮我|是否|这里|哪里|那个|这个|什么|没有|觉得|这种|如果|还是|如何|刚才|继续|已经|然后|需要|我们|自己|因为|还有|问题|一个|两个|想要|不同|使用|希望|目的|为什么|另外|以及|是不是|你们|一些|开始|之前|感觉|时候|这样|看看|能不能|一样|分别|知道|正常|应该|方便|上面|主要|实现|dsh)$/i
 return segmenter?[...new Set(Array.from(segmenter.segment(s.slice(0,800)),t=>t.segment).filter(w=>w.length>=2&&/[\p{L}]/u.test(w)&&!stop.test(w)))]:[]
}
function network(rows,patch=[]){
 const nodes=[],index=new Map(),freq=new Map()
 const all=rows.flatMap(row=>row.parts)
 const vocabulary=new Map()
 for(const row of rows)for(const w of nouns(row.q))vocabulary.set(w,(vocabulary.get(w)||0)+1)
 for(const f of all)for(const w of f.features.keys())freq.set(w,(freq.get(w)||0)+1)
 const ai=new Map(patch.map(p=>[p.key,p]))
 for(const f of all){
  const {intent,s,turn,tags}=f,i=nodes.length,last=nodes.at(-1)
  const scores=new Map()
  const add=(j,x)=>scores.set(j,(scores.get(j)||0)+x)
  for(const [w,weight] of f.features){
   const candidates=index.get(w)||[]
   const idf=Math.log(1+all.length/(freq.get(w)||1))
   for(const j of candidates.slice(-48))add(j,weight*idf)
  }
  for(let j=i-1;j>=Math.max(0,i-16);j--){
   const n=nodes[j]
   if(turn!==n.turn)for(const [w,weight] of f.features)if(rows[n.turn].reply.has(w))add(j,weight*.16)
   if(tags.length&&n.tags.includes(tags[0]))add(j,2.8)
   if(intent==='故障排查'&&n.intent==='上手试用')add(j,2.5)
   if(n.intent==='表达反馈'&&intent!=='表达反馈')scores.set(j,(scores.get(j)||0)*.12)
  }
  const ranked=[...scores].sort((a,b)=>b[1]-a[1]||b[0]-a[0])
  const shorthand=/^(那|这|它|继续|再试|按|好|对|可以|还有|如何|是的|已经|然后|现在|为什么|怎么|那就)/.test(s)&&s.length<24
  const contextual=shorthand||['确认','暂缓','取消','表达反馈','风险核对','概念追问','修正','回溯'].includes(intent)
  let parent=(ranked[0]?.[1]||0)>=2?ranked[0][0]:contextual&&last?i-1:-1
  if(last&&['表达反馈','确认','取消','暂缓'].includes(intent))parent=i-1
  if(last&&parent<0&&/^(我刚描述|那|刚才|这句话|对比|与|和|我希望|能不能|能否)/.test(s))parent=i-1
  if(intent==='故障排查'){
   const usage=nodes.findLast(n=>n.intent==='上手试用')
   if(usage&&turn-usage.turn<=3&&nodes.slice(usage.i+1).some(n=>n.intent==='表达反馈'))parent=usage.i
  }
  if(intent==='回溯'&&i>0)parent=ranked.find(([j,v])=>v>=1.5&&nodes[j].intent!=='表达反馈')?.[0]??0
  if(/^(另一个问题|换个话题|题外话)/.test(s))parent=-1
  const prev=nodes[parent],label=title(s).slice(0,52)
  const shared=ranked.filter(([j,v])=>j!==parent&&v>=Math.max(3.2,(ranked[0]?.[1]||0)*.54)).slice(0,5).map(([j])=>j)
  const keywords=nouns(s).filter(w=>vocabulary.get(w)>1).sort((a,b)=>vocabulary.get(b)-vocabulary.get(a)||b.length-a.length)
  const path=tags[0]?.split('/')||prev?.path||[keywords[0]||label.slice(0,19)]
  const goal=(!prev||/^(新目标|另一个|我还想|另外我想)/.test(s))?goalName(s,label):prev.goal
  const edge=parent<0?'新起点':intent==='延续讨论'?(parent<i-1?'回接':'延续'):intent
  const phase=({'表达反馈':'改进说明','概念追问':'澄清概念','目标澄清':'明确要求','回溯':'回到原目标','风险核对':'检查风险','方案对照':'比较方案','上手试用':'试用方案','推进任务':'执行','修正':'调整要求'}[intent]||'待确认')
  const n={...f,i,parent,refs:shared,label,path,goal,edge,status:statusOf(intent)==='待确认'?phase:statusOf(intent),source:'本地'}
  const a=ai.get(f.key)
  if(a&&a.s===s){
   for(const k of ['label','edge','goal'])if(typeof a[k]==='string'&&a[k].trim())n[k]=a[k].trim().slice(0,52)
   if(Array.isArray(a.path)&&a.path.length&&a.path.every(v=>typeof v==='string'&&v.trim()))n.path=a.path.map(v=>v.slice(0,32))
   if(a.parent===null)n.parent=-1
   else if(Number.isInteger(a.parent)&&a.parent>=0&&a.parent<i)n.parent=a.parent
   if(Array.isArray(a.refs))n.refs=[...new Set(a.refs.filter(j=>Number.isInteger(j)&&j>=0&&j<i&&j!==n.parent))]
   n.source='AI'
  }
  if(n.parent>=0&&nodes[n.parent].source==='AI'&&!a){
   if(goal===prev?.goal)n.goal=nodes[n.parent].goal
   if(!tags.length)n.path=nodes[n.parent].path
  }
  nodes.push(n)
  for(const word of f.features.keys()){
   if(!index.has(word))index.set(word,[])
   index.get(word).push(i)
  }
 }
 return nodes
}
function project(nodes,view,semantic){
 const result=[],groups=new Map(),children=new Map(),owners=new Map()
 for(const n of nodes){
  const ps=view==='topic'?n.path:view==='goal'?[n.goal]:[]
  const group=JSON.stringify(ps)
  if(!groups.has(group))groups.set(group,n.i)
  const anchor=groups.get(group)
  let parent=n.parent
  if(ps.length){
   if(anchor!==n.i)parent=anchor
   else{
    parent=-1
    for(let k=ps.length-1;k>0;k--){
     const p=owners.get(JSON.stringify(ps.slice(0,k)))
     if(p!==undefined){parent=p;break}
    }
   }
   for(let k=1;k<=ps.length;k++){
    const key=JSON.stringify(ps.slice(0,k))
    if(!owners.has(key)||k===ps.length&&n.i===anchor)owners.set(key,anchor)
   }
  }
  if(!children.has(parent))children.set(parent,[])
  children.get(parent).push(n.i)
  const refs=[...new Set([n.parent,...n.refs])].filter(j=>j>=0&&j!==parent)
  const name=view==='goal'?n.status:view==='topic'?ps.join(' › '):view==='link'?n.edge:n.intent
  result.push({...n,parent,refs,main:parent===-1,kind:name,heading:ps.length&&anchor===n.i,original:n.i})
 }
 const order=[]
 if(semantic&&view!=='time'){
  const stack=[...(children.get(-1)||[])].reverse()
  while(stack.length){
   const j=stack.pop();order.push(j)
   for(const child of [...(children.get(j)||[])].reverse())stack.push(child)
  }
 }else for(const n of result)order.push(n.i)
 const dest=new Map(order.map((j,i)=>[j,i]))
 return order.map((j,i)=>{
  const n=result[j],refs=n.refs.map(k=>dest.get(k))
  return {...n,i,parent:dest.get(n.parent)??-1,refs,ref:refs[0]??-1}
 })
}

// Groups are display-only. Navigation always uses the original fragment.
function grouped(g,view){
 const root={children:new Map(),members:[]}
 for(const n of g){
  let node=root
  for(const title of view==='topic'?n.path:[n.goal]){
   if(!node.children.has(title))node.children.set(title,{title,children:new Map(),members:[],count:0,first:n.i})
   node=node.children.get(title)
   node.count++
  }
  node.members.push(n)
 }
 const out=[],at=[],stack=[{node:root,parent:-1}]
 while(stack.length){
  const {node,parent}=stack.pop()
  let id=parent
  if(node!==root){
   id=out.length
   out.push({i:id,key:'group'+id,group:true,parent,main:parent<0,refs:[],label:node.title,kind:node.count+' 个片段',jump:node.first,s:node.title})
  }
  for(const n of node.members){
   at[n.i]=out.length
   out.push({...n,i:out.length,parent:id,main:false,heading:false,jump:n.i})
  }
  for(const child of [...node.children.values()].reverse())stack.push({node:child,parent:id})
 }
 for(const n of out)if(!n.group)n.refs=n.refs.map(k=>at[k])
 return {out,at}
}
function layout(g,wide,tree){
 const depth=[],pos=[],children=g.map(()=>[])
 for(const n of g){
  depth[n.i]=n.parent<0?0:depth[n.parent]+1
  if(n.parent>=0)children[n.parent].push(n.i)
 }
 if(!wide)return g.map((n,i)=>({x:19+Math.min(6,depth[i])*17,y:26+i*52}))
 if(!tree)return g.map((n,i)=>({x:130+depth[i]*82,y:54+i*78}))
 let lane=0
 for(let i=g.length-1;i>=0;i--){
  const kids=children[i]
  const row=kids.length?(pos[kids[0]].y+pos[kids.at(-1)].y)/2:lane++*86
  pos[i]={x:130+depth[i]*264,y:row}
 }
 return pos.map(p=>({...p,y:54+(lane-1)*86-p.y}))
}
function wires(g,pos,wide,tree,active){
 const paths=[]
 for(const n of g){
  const {x,y}=pos[n.i]
  function edge(j,dashed){
   const {x:a,y:b}=pos[j],lit=n.i===active||j===active
   let d
   if(wide&&tree&&!dashed)d='M'+(a+101)+' '+b+'C'+(a+135)+' '+b+' '+(x-135)+' '+y+' '+(x-101)+' '+y
   else if(wide){
    const left=Math.min(a,x)-117
    d='M'+(a-100)+' '+b+'H'+left+'V'+y+'H'+(x-100)
   }else d=dashed?'M'+a+' '+b+'H5V'+y+'H'+x:'M'+a+' '+b+'V'+(y-10)+'Q'+a+' '+y+' '+x+' '+y
   paths.push(h('path',{key:n.i+'-'+j,d,fill:'none',stroke:lit?palette.accent:palette.muted,strokeWidth:lit?1.35:.85,opacity:lit?1:.5,strokeDasharray:dashed?'3 4':undefined}))
  }
  if(n.parent>=0)edge(n.parent,false)
  for(const j of n.refs)if(n.i===active||j===active)edge(j,true)
 }
 return paths
}

const palette={fg:'var(--dsw-alias-label-primary,CanvasText)',muted:'var(--dsw-alias-label-secondary,GrayText)',bg:'var(--dsw-alias-bg-layer-1,Canvas)',border:'var(--dsw-alias-border-l2,#8885)',accent:'var(--dsw-alias-label-deep-diving,Highlight)',hover:'var(--dsw-alias-interactive-bg-hover,#8882)'}
function readPref(id){
 try{
  const v=JSON.parse(localStorage.getItem('tf3:'+id))
  if(dimensions.some(d=>d[0]===v?.view))return {view:v.view,semantic:v.semantic===true}
 }catch{}
 return {view:'time',semantic:false}
}
function useControls(id,rows){
 const [pref,set]=useState(()=>readPref(id))
 const [panel,open]=useState(false),[providers,list]=useState([]),[choice,choose]=useState(0)
 const [msg,note]=useState(''),[pending,wait]=useState(false),[applied,save]=useState(null)
 const [batch,setBatch]=useState(0)
 const request=useRef()
 useEffect(()=>()=>request.current?.abort(),[])
 const change=v=>{
  const next={...pref,...v};set(next)
  try{localStorage.setItem('tf3:'+id,JSON.stringify(next))}catch{}
 }
 const all=rows.flatMap(r=>r.parts)
 const valid=applied&&applied.original.every((s,i)=>all[i]?.s===s)
 const patch=valid?applied.patch:EMPTY
 const count=Math.max(1,Math.ceil(all.length/24)),page=Math.min(batch,count-1)
 const items=all.slice(page*24,page*24+24).map((n,i)=>({id:page*24+i,text:n.s.slice(0,600)}))
 const call=async(action,body)=>{
  wait(true);note('')
  const abort=new AbortController();request.current=abort
  const timeout=setTimeout(()=>abort.abort(),action==='models'?15000:95000)
  try{
   const res=await fetch('/plugins/thoughtflow/'+action,{method:body?'POST':'GET',headers:{'X-ThoughtFlow':'1','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:abort.signal})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!Array.isArray(data))throw Error()
   if(!body){
    list(data);choose(0)
    if(!data.length)note('暂无可用模型，请先在 DSH 配置模型。')
   }else{
    const update=items.map(t=>{
     const f=all[t.id],a=data.find(x=>x.id===t.id)
     if(!a?.label||!Array.isArray(a.path))throw Error()
     return {...a,key:f.key,s:f.s}
    })
    save({original:all.map(n=>n.s),patch:[...patch.filter(n=>!update.some(t=>t.key===n.key)),...update]})
    note('已分析 '+update.length+' 个片段，结果仅保留在当前会话页面。')
   }
  }catch{note('请求未完成，保留原分析。请检查 DSH 模型或稍后重试。')}
  finally{clearTimeout(timeout);wait(false)}
 }
 const selectStyle={font:'inherit',color:palette.fg,background:palette.bg,border:'1px solid '+palette.border,borderRadius:6,padding:4,maxWidth:'100%'}
 const btn=(text,click,disabled=false)=>h('button',{className:'tf-action',onClick:click,disabled,style:{opacity:disabled?.5:1}},text)
 const menu=h('select',{style:selectStyle,'aria-label':'展示维度',value:pref.view,onChange:e=>change({view:e.target.value})},...dimensions.map(([k,t])=>h('option',{key:k,value:k},t)))
 const sort=pref.view!=='time'&&h('select',{style:selectStyle,'aria-label':'排列方式',value:pref.semantic?'semantic':'time',onChange:e=>change({semantic:e.target.value==='semantic'})},h('option',{value:'time'},'时间顺序'),h('option',{value:'semantic'},'语义归组'))
 const ai=btn(panel?'收起 AI':pending?'分析中…':patch.length?'AI · '+patch.length:'AI 增强',()=>{open(!panel);if(!panel&&!pending&&!providers.length)call('models')})
 const options=panel&&h('div',{style:{padding:'8px 14px',fontSize:12,maxHeight:'45%',overflow:'auto',background:palette.hover}},
  h('div',null,'按次启用 · 仅将选中批次的用户片段发给下方模型，每段最多 600 字，可能产生费用。新增片段默认本地分析。'),
  count>1&&h('select',{style:selectStyle,'aria-label':'分析范围',disabled:pending,value:page,onChange:e=>setBatch(+e.target.value)},...Array.from({length:count},(_,i)=>h('option',{key:i,value:i},'片段 '+(i*24+1)+' – '+Math.min(all.length,(i+1)*24)))),
  !!providers.length&&h('select',{style:{...selectStyle,width:'100%'},'aria-label':'分析模型',disabled:pending,value:choice,onChange:e=>choose(+e.target.value)},...providers.map((p,i)=>h('option',{value:i,key:i},p.provider+' / '+p.model))),
  h('details',null,h('summary',{style:{cursor:'pointer'}},'预览将发送的 '+items.length+' 个片段'),...items.map(n=>h('p',{key:n.id,style:{overflowWrap:'anywhere'}},n.text))),
  btn(pending?'正在请求…':'确认发送并分析',()=>call('analyse',{...providers[choice],items}),pending||!providers[choice]),
  pending&&btn('停止等待',()=>request.current?.abort()),!!patch.length&&btn('恢复本地',()=>{save(null);note('')},pending),
  msg&&h('div',{role:'status'},msg))
 return {...pref,patch,menu,sort,ai,options}
}
const EMPTY=[]

const css='.tf2{position:fixed;z-index:30;pointer-events:auto;color:var(--dsw-alias-label-primary,CanvasText);font:inherit;font-size:13px;line-height:1.5;box-sizing:border-box}.tf2 *{box-sizing:border-box}.tf2 button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;border-radius:var(--dsw-radius-md,6px);text-align:left}.tf2 button:hover,.tf2 button[aria-current=true]{background:var(--dsw-alias-interactive-bg-hover,#8882)}.tf2 button:focus-visible{outline:2px solid currentColor}.tf2 .tf-cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tf2 .tf-action{padding:5px 8px}.tf2 .tf-bar{display:flex;align-items:center;gap:6px;padding:10px 12px}.tf2 svg{display:block}'
function sessionId(s){
 return s.current??Object.values(s.byId||{}).find(v=>v.retainedBy?.mainView)?.id
}
function Mount({sessions,useSessions,conversation}){
 const id=useSessions(sessionId)
 const binding=id?sessions.binding(id):null
 const face=useMemo(()=>binding?conversation.binding(binding).target('chat'):null,[binding,conversation])
 return face?h(Flow,{key:id,id,face,session:binding.session}):null
}
function Flow({face,session,id}){
 const listen=useMemo(()=>cb=>session.subscribe(cb),[session])
 const more=useSyncExternalStore(listen,()=>!!session.getSnapshot().hasMore)
 const [mode,setMode]=useState(0),[selected,select]=useState(-1),[notice,tell]=useState(''),[zoom,scale]=useState(1)
 const parse=useMemo(fragments,[face]),scroller=useRef(null),follow=useRef(true),landing=useRef(null)
 const sub=useMemo(()=>cb=>face.subscribe(cb),[face])
 const snap=useSyncExternalStore(sub,()=>face.getSnapshot())
 const rows=useMemo(()=>parse(fromSnapshot(snap?.legacy)),[snap?.legacy?.nodes,parse])
 const ui=useControls(id,rows)
 const nodes=useMemo(()=>network(rows,ui.patch),[rows,ui.patch])
 const g=useMemo(()=>project(nodes,ui.view,ui.semantic),[nodes,ui.view,ui.semantic])
 const byTurn=useMemo(()=>{
  const first=[]
  g.forEach(n=>{if(first[n.turn]===undefined||g[first[n.turn]].original>n.original)first[n.turn]=n.i})
  return first
 },[g])
 const latest=g.findIndex(n=>n.original===nodes.length-1)
 const chosen=g.findIndex(n=>n.key===selected)
 const pick=i=>{select(g[i].key);follow.current=i===latest;tell('')}
 const wide=mode===2,mini=mode===0,active=chosen<0?latest:chosen
 const chart=useMemo(()=>!mini&&ui.semantic&&['topic','goal'].includes(ui.view)?grouped(g,ui.view):{out:g,at:g.map(n=>n.i)},[mini,g,ui.semantic,ui.view])
 const pos=useMemo(()=>layout(chart.out,wide,ui.semantic&&ui.view!=='time'),[chart,wide,ui.semantic,ui.view])
 const [box,place]=useState(null)
 useEffect(()=>{
  let frame=0,root
  const resize=new ResizeObserver(update)
  function update(){
   if(frame)return
   frame=requestAnimationFrame(()=>{
    frame=0
    const flow=document.querySelector('[data-slot="conversation.chat.flow"],[data-chat-flow-kind="user"]')
    let el=flow?.closest('[data-slot="main.conversation"],[data-slot="conversation"],[data-slot="conversation.view"]')||flow?.parentElement
    while(el&&el.getBoundingClientRect().height<130)el=el.parentElement
    if(root!==el){resize.disconnect();root=el;if(el)resize.observe(el)}
    const r=el?.getBoundingClientRect()
    const top=Math.max(82,(r?.top||0)+8)
    const next=r&&r.width>110&&r.height>130?{right:Math.max(6,innerWidth-r.right+9),top,height:Math.max(96,Math.min(innerHeight,r.bottom)-top-125),width:r.width}:null
    place(prev=>JSON.stringify(prev)===JSON.stringify(next)?prev:next)
   })
  }
  const mo=new MutationObserver(update)
  mo.observe(document.body,{childList:true,subtree:true})
  window.addEventListener('resize',update);update()
  return ()=>{cancelAnimationFrame(frame);resize.disconnect();mo.disconnect();window.removeEventListener('resize',update)}
 },[face])
 useEffect(()=>{
  if(!mode)return
  const key=e=>{if(e.key==='Escape')setMode(0)}
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[mode])
 useEffect(()=>{
  if(follow.current){select(-1);tell('')}
 },[g.length])
 useEffect(()=>{
  const el=scroller.current?.querySelector('[aria-current=true]')
  if(el&&mode)el.scrollIntoView({block:'nearest',inline:'nearest'})
 },[active,mode,zoom,box,ui.view,ui.semantic])
 useEffect(()=>{
  if(!box||wide)return
  let frame=0
  const scroll=e=>{
   if(!e.target?.closest?.('[data-slot="conversation"],[data-slot="main.conversation"],[data-slot="conversation.view"]')||frame)return
   frame=requestAnimationFrame(()=>{
    frame=0
    // Ignore the scroll generated by the jump, including a clamped first/last page.
    const mark=landing.current
    if(mark?.panel===e.target&&Math.abs(mark.y-e.target.scrollTop)<1)return
    landing.current=null
    const dom=userRows(),top=box.top
    let k=-1
    for(const row of dom){
     if(row.getBoundingClientRect().top>top+80)break
     k=byTurn[findTurn(rows,row,dom)]
    }
    const panel=e.target
    if(panel.scrollHeight-panel.clientHeight-panel.scrollTop<8)k=latest
    if(k>=0){if(g[active]?.turn!==g[k].turn)pick(k)}
   })
  }
  document.addEventListener('scroll',scroll,true)
  return ()=>{document.removeEventListener('scroll',scroll,true);cancelAnimationFrame(frame)}
 },[box,g,wide,active])
 if(!box||!g.length)return null
 function jump(i,keepPanel=false){
  pick(i)
  const dom=userRows(),row=dom.find(r=>findTurn(rows,r,dom)===g[i].turn)
  if(!row){setMode(1);tell('原文未加载或无法唯一定位，请先在会话中加载。');return}
  tell('');setMode(keepPanel?1:0)
  row.scrollIntoView({block:'center',behavior:'instant'})
  let panel=row.parentElement
  while(panel&&!(/auto|scroll/.test(getComputedStyle(panel).overflowY)&&panel.scrollHeight>panel.clientHeight))panel=panel.parentElement
  landing.current=panel?{panel,y:panel.scrollTop}:null
  row.animate?.([{backgroundColor:palette.hover},{backgroundColor:'transparent'}],{duration:1200})
 }
 const style={right:box.right,top:box.top,height:box.height}
 if(mini)return h(Rail,{box,g,rows,active,jump,pick,expand:()=>setMode(1),view:ui.view,landing})
 const tree=ui.semantic&&ui.view!=='time'
 const width=wide?pos.reduce((v,p)=>Math.max(v,p.x+132),0):'100%',height=pos.reduce((v,p)=>Math.max(v,p.y+(wide?50:28)),0)
 const act=(t,click,label=t)=>h('button',{className:'tf-action',onClick:click,title:label,'aria-label':label},t)
 const cur=g[active]
 const navigate=i=>jump(i,true)
 // Mask only behind text so the branches remain visible in the gutter.
 const mask='.tf2 button:is(:hover,[aria-current=true]){--tf-tint:'+palette.hover+'}.tf2 .tf-caption{margin-left:-4px;padding:2px 0 2px 4px;background:linear-gradient(var(--tf-tint,transparent) 0 100%),'+palette.bg+'}'
 const desc={time:'按发言顺序',topic:'按主题路径归类',goal:'按预期结果归类',link:'按承接关系连接'}
 return h('section',{className:'tf2','aria-label':'思维图',style:{...style,...(wide?{inset:'5vh 4vw',height:'auto'}:{width:Math.min(360,box.width-16),height:Math.min(box.height+70,innerHeight-box.top-10)}),display:'flex',flexDirection:'column',border:'1px solid '+palette.border,background:palette.bg,borderRadius:'var(--dsw-radius-xl,12px)',boxShadow:'0 6px 30px #0001',overflow:'hidden'}},
  h('style',null,css+mask),
  h('div',{className:'tf-bar',style:{flexWrap:'wrap'}},ui.menu,ui.sort,h('span',{style:{flex:1}}),wide&&act('−',()=>scale(Math.max(.45,zoom-.15)),'缩小'),wide&&act('+',()=>scale(Math.min(2,zoom+.15)),'放大'),act(wide?'侧栏':'全景',()=>{setMode(wide?1:2);scale(1)}),act('×',()=>setMode(0),'收起思维图')),
  h('div',{style:{display:'flex',alignItems:'center',padding:'0 12px 6px',fontSize:12,color:palette.muted}},h('span',{style:{flex:1}},desc[ui.view]+' · '+rows.length+' 轮 / '+g.length+' 片段'),ui.ai),
  ui.options,
  more&&act('当前仅分析已加载内容 · 载入更早消息',async()=>{try{await session.loadOlder();select(-1);follow.current=true}catch{tell('更早的记录未能载入')}}),
  h('div',{ref:scroller,style:{overflow:'auto',flex:1,minHeight:64,overscrollBehavior:'contain',borderBlock:'1px solid '+palette.border}},
   h('div',{style:{position:'relative',width,height,zoom:wide?zoom:1}},
    h('svg',{width:'100%',height,style:{position:'absolute',inset:0,pointerEvents:'none'}},...wires(chart.out,pos,wide,tree,chart.at[active])),
    ...chart.out.map((n,i)=>{
     const dest=n.jump??i
     const p=pos[i],focus=i===chart.at[active],primary=n.heading?(ui.view==='topic'?n.path.at(-1):n.goal):n.label
     const hint=n.group?(ui.view==='goal'?'目标 · ':'话题 · ')+n.kind:n.num+'  ·  '+(n.heading&&n.label!==primary?n.label:ui.view==='topic'&&(tree||n.kind===primary)?n.intent:n.kind)+(n.refs.length?'  ·  '+n.refs.length+' 关联':'')
     return h('button',{key:n.key,'aria-current':focus,title:n.kind+' · '+n.s,onClick:()=>navigate(dest),
      style:{position:'absolute',display:'flex',alignItems:'center',gap:8,...(wide?{top:p.y-30,left:p.x-101,width:202,height:60,padding:9,border:'1px solid '+(focus?palette.accent:palette.border),background:palette.bg}:{top:p.y-23,left:p.x-5,right:8,height:46}),color:focus?palette.accent:palette.fg}},
      h('span',{style:{flex:'none',width:10,height:10,borderRadius:10,border:'1.5px solid '+(n.main?palette.accent:palette.muted),background:n.main?palette.accent:palette.bg}}),
      h('div',{className:wide?undefined:'tf-caption',style:{minWidth:0,flex:1}},h('div',{className:'tf-cut',style:{fontWeight:n.group||n.main||n.heading?600:400}},primary),h('div',{className:'tf-cut',style:{fontSize:11,color:palette.muted}},hint)))
    }))),
  h('div',{style:{padding:'10px 14px',maxHeight:'37%',overflow:'auto',overflowWrap:'anywhere'}},
   h('div',{style:{color:palette.muted,fontSize:12}},cur.source+'推断 · '+cur.num+' · '+cur.kind),
   ui.view==='goal'&&h('strong',null,cur.goal),
   h('div',{style:{marginBlock:6,whiteSpace:'pre-wrap'}},cur.s),
   notice&&h('div',{role:'status'},notice),
   act('定位原文',()=>jump(active)),cur.parent>=0&&act('上游 '+g[cur.parent].num,()=>navigate(cur.parent)),...cur.refs.map(j=>h('button',{key:j,className:'tf-action',title:g[j].label,onClick:()=>navigate(j)},'关联 '+g[j].num)),active!==latest&&act('最新',()=>navigate(latest))))
}

// Rail units are a read-only projection. A follow-up does not need another dot.
function discussions(rows,g){
 const parts=rows.map(()=>[]),units=[],owner=[]
 for(const n of g)parts[n.turn].push(n)
 for(const list of parts)list.sort((a,b)=>a.original-b.original)
 const unique=s=>new Set([...s.toLowerCase().matchAll(/[a-z][a-z0-9_-]{2,}|[\u4e00-\u9fff]{2}/g)].map(m=>m[0]))
 for(const [turn,row] of rows.entries()){
  const list=parts[turn],first=list[0],prev=units.at(-1)
  const s=row.q.trim(),before=rows[turn-1]
  const confirmed=/^(?:好了|可以了|解决了|成功了|没问题|已恢复)|[，。 ](?:可以了|成功了|解决了)[。！! ]*$/.test(s)&&!/[?？]/.test(s)
  const followup=/^(?:在哪设|在哪找|怎么设|这样[?？]|是这样|这一步|看我的结果|再试试|再查一下|已经使用方案|按你说的|试过了|还是不行|这句话|你再想|具体点|说人话|请继续|好的[，。！ ]*$|继续[。！ ]*$)/.test(s)
  const revisit=/^(?:回到|换个话题|另外|新问题|另一个问题|先不管)/.test(s)
  const refer=/刚描述|刚说的|刚才的|刚刚说|这句话不是很通顺|这几种方案|是都要做吗|怎么验证|前后是否有区别/.test(s)
  const overlap=before&&[...unique(s)].some(k=>k.length>=3&&before.q.toLowerCase().includes(k))
  const quote=before?.a&&s.length>=12&&compact(before.a).includes(compact(s).slice(0,12))
  const merge=prev&&!revisit&&(compact(s)===compact(before.q)||confirmed||followup||refer||quote||
    (overlap&&/检查|核对|再试|验证|这个是否|应该怎么看/.test(s)))
  let unit
  if(merge)unit=prev
  else{
   const linked=list.map(n=>g[n.parent]).find(n=>n&&n.turn<turn)
   let parent=linked?owner[linked.turn]:-1
   // A direct return to an earlier object outranks incidental overlap with the last reply.
   const keywords=nouns(s).filter(k=>!['结果','方案','测试','一下','使用','找到','这个','帮忙'].includes(k))
   if(/再找|继续|再帮|回到|之前|重新|没找到|再试/.test(s)){
    const earlier=units.find(u=>u!==prev&&keywords.some(k=>u.turns.some(t=>t.q.includes(k)&&/帮我|搜|查找|寻找|解决|安装|下载/.test(t.q))))
    if(earlier)parent=earlier.id
   }
   if(/怎么测试|如何测试|如何验证|怎么验证/.test(s)){
    const related=units.find(u=>/压感|笔压|压力感应/.test(s)&&u.turns.some(t=>/压感|笔压|压力感应/.test(t.q)))
    const sharedSubject=related||units.find(u=>u.turns.some(t=>Array.from(s.matchAll(/(?=([\u4e00-\u9fff]{3}))/g)).some(m=>t.q.includes(m[1])&&!/怎么|如何|测试|这个|一下/.test(m[1]))))
    const target=units.find(u=>keywords.some(k=>u.turns.some(t=>t.q.includes(k))))
    if(sharedSubject)parent=sharedSubject.id
    else if(target)parent=target.id
    else if(first.tags.length){const hit=units.find(u=>g[u.first].tags.includes(first.tags[0]));if(hit)parent=hit.id}
   }
   const device=q=>q.match(/鼠标|键盘|打印机|数位板|显示器|手写板|硬盘|耳机|相机|手机/)?.[0]
   const targetDevice=device(s)
   if(targetDevice&&/不动|修|连不上|无法|没反应|故障/.test(s)&&!units.some(u=>u.turns.some(t=>t.q.includes(targetDevice))))parent=-1
   if(/换个话题|新问题|另一个问题/.test(s))parent=-1
   unit={id:units.length,turn,first:first.i,parent,turns:[],label:first.label,topic:first.path.join(' › '),summary:''}
   units.push(unit)
  }
  owner.push(unit.id)
  unit.turns.push({turn,index:first.i,q:s})
  const text=row.a.replace(/[*#\x60]/g,'').trim()
  const conclusion=text.match(/^(?:结论(?:先行)?|检查结果|最终结果|总结)[：:\s]+([^\n]{3,110})/m)
  if(confirmed)unit.summary='用户确认 · '+s.slice(-64)
  else if(conclusion)unit.summary='回答摘录 · '+conclusion[1]
 }
 return {units,owner}
}
function scrollHost(el){
 let fallback
 for(let p=el?.parentElement;p;p=p.parentElement){
  if(!/auto|scroll/.test(getComputedStyle(p).overflowY))continue
  fallback??=p
  if(p.scrollHeight>p.clientHeight)return p
 }
 return fallback
}
// The left spine denotes chronology. Only draw nested connectors inside
// uninterrupted subtrees: long-range references remain in the detail view.
function railTree(units,height){
 const step=(height-20)/Math.max(1,units.length-1)
 const xy=[],open=[],paths=[]
 const depths=[]
 let end=10
 for(const u of units){
  const level=depths[u.parent]
  const depth=u.parent<0?0:open[level]===u.parent?Math.min(3,level+1):1
  depths.push(depth)
  const x=9+depth*8,y=units.length===1?height/2:10+step*u.id
  const parent=xy[u.parent]
  const connected=parent&&open[depth-1]===u.parent
  const origin=connected?parent.x:9
  if(!depth)end=y
  if(depth){
   const bend=Math.min(5,step*.44)
   const start=origin===9?y-bend:parent.y
   if(origin===9)end=y-bend
   paths.push({id:u.id,d:'M'+origin+' '+start+'V'+(y-bend)+'q0 '+bend+' '+bend+' '+bend+'H'+x})
  }
  xy.push({x,y})
  open.length=depth
  open.push(u.id)
 }
 return {step,xy,paths,end}
}
function Rail({box,g,rows,active,jump,pick,expand,view,landing}){
 const {units,owner}=useMemo(()=>discussions(rows,g),[rows,g])
 const current=owner[g[active].turn]
 const rail=useRef(null),drag=useRef(null),single=useRef(),delay=useRef(),host=useRef(null)
 const [hot,hover]=useState(-1),[preview,show]=useState(-1),[grabbing,grab]=useState(false)
 const [metrics,setMetrics]=useState({ratio:1,progress:0})
 const height=Math.min(box.height-26,Math.max(72,(units.length-1)*23+20))
 const thumb=Math.min(height,Math.max(23,height*metrics.ratio)),travel=height-thumb
 const top=metrics.progress*travel
 const hide=()=>{clearTimeout(delay.current);show(-1);hover(-1)}
 useEffect(()=>()=>{clearTimeout(single.current?.timer);single.current=null;clearTimeout(delay.current)},[])
 useEffect(()=>{
  let frame=0
  const el=rail.current
  function measure(){
   frame=0
   const dom=userRows(),panel=scrollHost(dom[0])
   host.current=panel
   if(!panel)return
   const size=panel.scrollHeight,visible=panel.clientHeight,max=size-visible
   setMetrics({ratio:visible/Math.max(1,size),progress:Math.max(0,Math.min(1,panel.scrollTop/Math.max(1,max)))})
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  function wheel(e){
   const p=host.current
   if(!p||e.ctrlKey||!e.deltaY)return
   e.preventDefault();e.stopPropagation();hide();clearTimeout(single.current?.timer);single.current=null
   landing.current=null
   p.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?p.clientHeight:1)
  }
  measure()
  const resize=new ResizeObserver(schedule)
  if(host.current){
   resize.observe(host.current)
   for(const child of host.current.children)resize.observe(child)
  }
  document.addEventListener('scroll',schedule,true)
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>{cancelAnimationFrame(frame);resize.disconnect();document.removeEventListener('scroll',schedule,true);el.removeEventListener('wheel',wheel)}
 },[units,height,box])
 const {step,xy,paths,end}=useMemo(()=>railTree(units,height),[units,height])
 const gap=Math.min(17,step)
 const ink='light-dark(#151515,#fafafa)',paper='light-dark(#fff,#202020)'
 const enter=i=>{
  if(drag.current)return
  clearTimeout(delay.current);hover(i)
  if(preview>=0)show(i)
  else delay.current=setTimeout(()=>show(i),175)
 }
 const leave=()=>{
  clearTimeout(delay.current);hover(-1)
  delay.current=setTimeout(()=>show(-1),170)
 }
 const pointerDown=e=>{
  if(e.button!==0||drag.current)return
  const button=e.target.closest('[data-unit]')
  const i=button?Number(button.dataset.unit):-1
  const y=e.clientY-rail.current.getBoundingClientRect().top
  const onThumb=y>=top&&y<=top+thumb
  if(i<0&&!onThumb)return
  e.preventDefault()
  const double=i>=0&&single.current?.id===i
  if(single.current){clearTimeout(single.current.timer);single.current=null}
  drag.current={id:e.pointerId,i,x:e.clientX,y:e.clientY,progress:metrics.progress,onThumb,double,moved:false}
  rail.current.setPointerCapture(e.pointerId)
 }
 const pointerMove=e=>{
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  const delta=e.clientY-d.y
  if(!d.moved&&Math.hypot(delta,e.clientX-d.x)<5)return
  d.moved=true;hide()
  if(!d.onThumb||!host.current||!travel)return
  grab(true);landing.current=null
  const p=host.current
  p.scrollTop=(d.progress+delta/travel)*(p.scrollHeight-p.clientHeight)
 }
 const finish=e=>{
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null;grab(false)
  if(e.type!=='pointerup'||d.moved||d.i<0||Math.hypot(e.clientY-d.y,e.clientX-d.x)>=5)return
  const i=units[d.i].first
  hide()
  if(d.double){pick(i);expand();return}
  single.current={id:d.i,timer:setTimeout(()=>{single.current=null;jump(i)},280)}
 }
 const item=units[preview],node=item&&g[item.first]
 const focus=hot>=0?hot:current
 const edges=paths.map(({id,d})=>h('path',{key:'e'+id,d,fill:'none',stroke:focus===id?ink:'light-dark(#909090,#aaa)',strokeWidth:focus===id?1.2:.9,strokeLinecap:'round',strokeLinejoin:'round'}))
 const extra='.tf2 .tf-target:hover,.tf2 .tf-target[aria-current=true]{background:transparent}.tf2 .tf-target:hover{background:color-mix(in srgb,currentColor 9%,transparent)}.tf2 .tf-target{transition:background 100ms}.tf2 .tf-tip{animation:tfRise .14s ease-out}.tf2 .tf-tip button{width:100%;padding:5px 6px;font-size:12px}@keyframes tfRise{from{opacity:0;transform:translateX(4px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.tf2 .tf-tip{animation:none}}'
 return h('div',{className:'tf2',style:{right:box.right+28,height,top:box.top+26+(box.height-26-height)/2,width:42}},
  h('style',null,css+extra),
  h('button',{'aria-label':'展开思维图',title:'展开思维图',style:{position:'absolute',right:0,top:-26,width:23,height:23,display:'grid',placeItems:'center',opacity:.75},onClick:expand},
   h('svg',{width:16,height:16,viewBox:'0 0 16 16'},h('rect',{x:1.5,y:2.5,width:13,height:11,rx:2,stroke:'currentColor',fill:'none'}),h('path',{d:'M10 3v10',stroke:'currentColor'}))),
  h('div',{ref:rail,'data-tf-rail':'',style:{position:'relative',height,touchAction:'none',userSelect:'none',cursor:grabbing?'grabbing':'default'},onPointerDown:pointerDown,onPointerMove:pointerMove,onPointerUp:finish,onPointerCancel:finish,onLostPointerCapture:finish,onPointerLeave:leave},
   h('svg',{width:42,height,viewBox:'0 0 42 '+height},
    h('rect',{'data-tf-thumb':'',x:1,y:top,width:40,height:thumb,rx:8,fill:'light-dark(#efefef,#393939)',style:{cursor:grabbing?'grabbing':travel?'grab':'default'}}),
    h('g',{style:{pointerEvents:'none'}},units.length>1&&h('path',{'data-spine':'',d:'M9 '+xy[0].y+'V'+end,stroke:'light-dark(#818181,#bababa)',strokeWidth:1.15,strokeLinecap:'round'}),
     ...edges,...units.map((u,i)=>h('circle',{key:i,cx:xy[i].x,cy:xy[i].y,r:i===focus?4:Math.min(xy[i].x===9?2.55:2.15,gap*.43),fill:i===focus?ink:xy[i].x===9?'light-dark(#494949,#ccc)':paper,stroke:i===focus?paper:'#808080',strokeWidth:i===focus?1.25:xy[i].x===9?0:.9,style:{opacity:hot<0||hot===i?1:.38,transition:'opacity .12s ease, r .12s ease'}})))),
   ...units.map((u,i)=>h('button',{key:i,className:'tf-target','data-unit':i,'aria-label':'定位第 '+(u.turn+1)+' 轮','aria-current':current===i,
    style:{position:'absolute',left:xy[i].x-8,top:xy[i].y-Math.min(8,gap/2),width:16,height:Math.min(16,gap),borderRadius:16,cursor:grabbing?'grabbing':'pointer'},
    onPointerEnter:()=>enter(i),onPointerLeave:leave,onFocus:()=>enter(i),onBlur:leave,onClick:e=>{if(e.detail===0){hide();jump(u.first)}}}))),
  item&&h('aside',{className:'tf-tip',onPointerEnter:()=>enter(preview),onPointerLeave:leave,style:{position:'absolute',right:46,top:Math.max(-box.top+8,Math.min(xy[preview].y-50,innerHeight-(rail.current?.getBoundingClientRect().top||0)-260)),width:Math.min(286,innerWidth-box.right-90),maxHeight:'min(245px,55vh)',overflow:'auto',overscrollBehavior:'contain',background:palette.bg,boxShadow:'0 5px 22px #0002',border:'1px solid '+palette.border,borderRadius:12,padding:12,overflowWrap:'anywhere'}},
   h('div',{style:{fontSize:12,color:palette.muted,marginBottom:5}},dimensions.find(d=>d[0]===view)[1]+' · '+item.turns.length+' 轮 · 点击定位 / 双击展开'),
   h('strong',null,view==='goal'?node.goal:view==='link'?node.edge+' · '+item.label:item.topic),
   ...item.turns.map(t=>h('button',{key:t.turn,onClick:()=>{hide();jump(t.index)},title:'定位第 '+(t.turn+1)+' 轮'},(t.turn+1)+'　'+t.q.slice(0,74)+(t.q.length>74?'…':''))),
   item.summary&&h('div',{style:{borderTop:'1px solid '+palette.border,paddingTop:7,fontSize:12}},item.summary)))
}

function userRows(){
 return [...document.querySelectorAll(':is([data-slot="main.conversation"],[data-slot="conversation"],[data-slot="conversation.view"]) :is([data-chat-flow-kind="user"],[data-chat-flow-kind="steering"])')]
}
function findTurn(g,row,rows){
 const value=compact(row.textContent)
 const matches=n=>value.includes(compact(n.q).slice(0,48))
 const i=rows.indexOf(row)
 if(rows.length===g.length&&g[i]&&matches(g[i]))return i
 const hits=g.filter(matches)
 return hits.length===1?hits[0].i:-1
}
function apply(ctx){
 ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:'dsh-thoughtflow',order:106,inject:()=>({sessions:ctx.sessions,conversation:ctx.uiConversation})},Mount))
}
return {apply,inject:['slots','sessions','uiConversation']}
}})

