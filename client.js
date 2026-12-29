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
 // DSH now exposes ordered chat view nodes. Older hosts only provide legacy rows.
 const keyed=s?.order&&typeof s.nodes?.get==='function'
 const list=keyed?s.order.map(key=>s.nodes.get(key)):s?.legacy?.nodes||s?.nodes||[]
 for(const entry of list){
  if(!entry)continue
  const n=keyed?entry.data:entry
  if(!n)continue
  const kind=entry.kind
  if(kind==='user'||kind==='steering'){
   const q=(n.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(' ').trim()
   if(q)arr.push({q,a:'',full:''})
  }else if((kind==='assistant'||kind==='assistant-step')&&arr.length){
   for(const b of n.blocks||[])if(b.kind==='text'){const row=arr.at(-1);row.full+=(row.full?'\n\n':'')+b.text;row.a=row.full.slice(0,1600)}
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
   if(cache[i]?.q===row.q&&cache[i].a===row.a&&cache[i].full===row.full)return cache[i]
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

// Coordinates are in world space. Keep manual layouts only for the mounted session.
function useCanvas(wide,ref,layoutKey,chart,base,active,frame){
 const [camera,setCamera]=useState({x:0,y:0,z:1})
 const [moves,move]=useState(()=>new Map())
 const [clear,deselect]=useState(false),[hand,setHand]=useState(false)
 const drag=useRef(null),block=useRef(false),space=useRef(false)
 const key=i=>layoutKey+':'+chart.out[i].key
 const pos=wide?base.map((p,i)=>moves.get(key(i))||p):base
 function center(all=false,points=pos){
  const el=ref.current
  if(!el||!points.length)return
  const w=el.clientWidth,h=el.clientHeight
  if(frame){
   const z=Math.max(.01,Math.min(1,(w-36)/frame.width,all?(h-24)/frame.height:1))
   setCamera({z,x:(w-z*frame.width)/2,y:all?(h-z*frame.height)/2:Math.min(0,Math.max(h-z*frame.height,Math.min(0,h*.2-frame.top*z)))})
   return
  }
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity
  for(const p of points){
   minX=Math.min(minX,p.x-101);maxX=Math.max(maxX,p.x+101)
   minY=Math.min(minY,p.y-30);maxY=Math.max(maxY,p.y+30)
  }
  const z=all?Math.min(1,Math.max(.01,(w-64)/(maxX-minX)),Math.max(.01,(h-64)/(maxY-minY))):1
  const target=points[chart.at[active]]||points[0]
  const x=all||maxX-minX<w-48?(minX+maxX)/2:target.x
  const y=all||maxY-minY<h-48?(minY+maxY)/2:target.y
  setCamera({x:w/2-z*x,y:h/2-z*y,z})
 }
 function zoom(factor,x,y){
  const el=ref.current
  if(!el)return
  x??=el.clientWidth/2;y??=el.clientHeight/2
  setCamera(c=>{
   const z=Math.min(3,Math.max(Math.min(.15,c.z),c.z*factor))
   return {z,x:x-(x-c.x)*z/c.z,y:y-(y-c.y)*z/c.z}
  })
 }
 useEffect(()=>{
  if(!wide)return
  const el=ref.current
  if(!el)return
  deselect(false);center()
  let w=el.clientWidth,h=el.clientHeight
  const resize=new ResizeObserver(()=>{
   const dx=(el.clientWidth-w)/2,dy=(el.clientHeight-h)/2
   w=el.clientWidth;h=el.clientHeight
   if((dx||dy)&&!drag.current)setCamera(c=>({...c,x:c.x+dx,y:c.y+dy}))
  })
  resize.observe(el)
  function wheel(e){
   e.preventDefault();e.stopPropagation()
   if(drag.current)return
   const rect=el.getBoundingClientRect(),unit=e.deltaMode===1?16:e.deltaMode===2?h:1
   if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*unit*.002),e.clientX-rect.left,e.clientY-rect.top)
   else setCamera(c=>({...c,x:c.x-unit*(e.deltaX|| (e.shiftKey?e.deltaY:0)),y:c.y-unit*(e.shiftKey?0:e.deltaY)}))
  }
  const release=()=>{space.current=false;setHand(false)}
  const down=e=>{
   if(e.code!=='Space'||e.target.closest?.('input,textarea,select,button,[contenteditable=true]'))return
   e.preventDefault();space.current=true;setHand(true)
  }
  const up=e=>{if(e.code==='Space')release()}
  el.addEventListener('wheel',wheel,{passive:false})
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',release)
  return ()=>{
   resize.disconnect();drag.current=null;block.current=false;release()
   el.removeEventListener('wheel',wheel)
   window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',release)
  }
 },[wide,layoutKey,!!base.length])
 function start(e){
  if(drag.current||![0,1].includes(e.button))return
  const card=e.target.closest('[data-card]')
  const index=card&&!space.current&&e.button===0?Number(card.dataset.card):-1
  if(e.button===1)e.preventDefault()
  block.current=false
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,index,origin:pos[index],camera,panKey:space.current||e.button===1}
  const capture=(card||e.currentTarget)
  capture.setPointerCapture(e.pointerId)
 }
 function slide(e){
  const d=drag.current
  if(!d||e.pointerId!==d.id)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.moved&&Math.hypot(dx,dy)<4)return
  d.moved=true;block.current=true
  if(d.index<0)setCamera({...d.camera,x:d.camera.x+dx,y:d.camera.y+dy})
  else move(old=>new Map(old).set(key(d.index),{x:d.origin.x+dx/d.camera.z,y:d.origin.y+dy/d.camera.z}))
 }
 function end(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null
  if(d.panKey)block.current=true
  if(e.type==='pointerup'&&!d.moved&&!d.panKey&&d.index<0)deselect(true)
 }
 const events={onPointerDown:start,onPointerMove:slide,onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,
  onClickCapture:e=>{if(block.current&&e.detail){e.stopPropagation();e.preventDefault()}},
  onDoubleClickCapture:e=>{if(block.current)e.stopPropagation()}}
 return {camera,events,hand,pos,clear:wide&&clear,select:()=>deselect(false),zoom,center,
  reset:()=>{move(old=>new Map([...old].filter(([k])=>!k.startsWith(layoutKey+':'))));center(false,base)}}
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
 const [mode,setMode]=useState(0),[selected,select]=useState(-1),[notice,tell]=useState('')
 const clips=useExcerpts(id,mode,setMode)
 const parse=useMemo(fragments,[face]),scroller=useRef(null),follow=useRef(true),landing=useRef(null)
 const sub=useMemo(()=>cb=>face.subscribe(cb),[face])
 const snap=useSyncExternalStore(sub,()=>face.getSnapshot())
 const rows=useMemo(()=>parse(fromSnapshot(snap)),[snap,parse])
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
 const autoPos=useMemo(()=>layout(chart.out,wide,ui.semantic&&ui.view!=='time'),[chart,wide,ui.semantic,ui.view])
 const [box,place]=useState(null)
 const panelRef=useRef(null)
 const timeline=wide&&ui.view==='time',timeCache=useRef({undo:[],redo:[]})
 const atlas=wide&&(ui.view==='topic'||ui.view==='goal'),atlasCache=useRef({serial:0})
 const board=useCanvas(wide&&!timeline&&!atlas,scroller,ui.view+'-'+ui.semantic,chart,autoPos,active)
 const {pos,camera}=board
 const back=()=>setMode(wide?1:0)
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
  const key=e=>{
   if(e.key!=='Escape'||e.repeat||e.isComposing)return
   if(panelRef.current?.querySelector('[data-tf-reader]')||panelRef.current?.querySelector('[data-tf-atlas]')?.shadowRoot?.querySelector('aside:not([hidden])'))return
   e.stopPropagation();back()
  }
  const outside=e=>{
   if(mode===1&&!e.composedPath().some(n=>n.hasAttribute?.('data-tf-selection'))&&panelRef.current&&!e.composedPath().includes(panelRef.current))back()
  }
  window.addEventListener('keydown',key,true)
  document.addEventListener('click',outside,true)
  return ()=>{
   window.removeEventListener('keydown',key,true)
   document.removeEventListener('click',outside,true)
  }
 },[mode])
 useEffect(()=>{
  if(follow.current){select(-1);tell('')}
 },[g.length])
 useEffect(()=>{
  const el=scroller.current?.querySelector('[aria-current=true]')
  if(el&&mode&&!wide)el.scrollIntoView({block:'nearest',inline:'nearest'})
 },[active,mode,box,ui.view,ui.semantic])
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
 // Keep explicit coordinates for both modes. Removing CSS inset also clears top/right.
 const style=wide
  ?{left:'4vw',right:'4vw',top:'5vh',bottom:'5vh',width:'auto',height:'auto'}
  :{left:'auto',right:box.right,top:box.top,bottom:'auto',width:Math.min(360,box.width-16),height:Math.min(box.height+70,innerHeight-box.top-10)}
 const wrap=body=>h('div',{style:{display:'contents'}},clips.overlay,body)
 if(mini)return wrap(h(Rail,{box,g,rows,active,jump,pick,expand:()=>setMode(1),clips,view:ui.view,landing}))
 if(mode===3)return wrap(clips.sidebar(style,panelRef))
 const tree=ui.semantic&&ui.view!=='time'
 const width=wide?pos.reduce((v,p)=>Math.max(v,p.x+132),0):'100%',height=pos.reduce((v,p)=>Math.max(v,p.y+(wide?50:28)),0)
 const act=(t,click,label=t)=>h('button',{className:'tf-action',onClick:click,title:label,'aria-label':label},t)
 const cur=g[active]
 const navigate=i=>{board.select();wide?pick(i):jump(i,true)}
 // Mask only behind text so the branches remain visible in the gutter.
 const mask='.tf2 button:is(:hover,[aria-current=true]){--tf-tint:'+palette.hover+'}.tf2 .tf-caption{margin-left:-4px;padding:2px 0 2px 4px;background:linear-gradient(var(--tf-tint,transparent) 0 100%),'+palette.bg+'}'
 const desc={time:'按发言顺序',topic:'按主题路径归类',goal:'按预期结果归类',link:'按承接关系连接'}
 return wrap(h('section',{ref:panelRef,className:'tf2','aria-label':'思维图',style:{...style,display:'flex',flexDirection:'column',border:'1px solid '+palette.border,background:palette.bg,borderRadius:'var(--dsw-radius-xl,12px)',boxShadow:'0 6px 30px #0001',overflow:'hidden'}},
  h('style',null,css+mask),
  h('div',{className:'tf-bar',style:{flexWrap:'wrap'}},ui.menu,!atlas&&ui.sort,!wide&&act('摘录 '+clips.count,clips.open,'查看摘录'),h('span',{style:{flex:1}}),wide&&!timeline&&!atlas&&act('−',()=>board.zoom(.8),'缩小'),wide&&!timeline&&!atlas&&act(Math.round(camera.z*100)+'%',()=>board.zoom(1/camera.z),'原始大小'),wide&&!timeline&&!atlas&&act('+',()=>board.zoom(1.25),'放大'),wide&&!timeline&&!atlas&&act('适应画布',()=>board.center(true)),wide&&!timeline&&!atlas&&act('重置布局',board.reset),act(wide?'侧栏':'全景',()=>setMode(wide?1:2)),act('×',()=>setMode(0),'收起思维图')),
  h('div',{style:{display:'flex',alignItems:'center',padding:'0 12px 6px',fontSize:12,color:palette.muted}},h('span',{style:{flex:1}},atlas?(ui.patch.length?'AI 增强与本地分析':'本地分析')+' · '+rows.length+' 轮　拖空白平移 · 滚轮缩放':timeline?'按时间 · '+rows.length+' 轮 · 本地摘录　拖空白平移 · Ctrl + 滚轮缩放':desc[ui.view]+' · '+rows.length+' 轮 / '+g.length+' 片段'+(wide?'　拖空白平移 · 拖节点排布 · Ctrl + 滚轮缩放':'')),ui.ai),
  ui.options,
  more&&act('当前仅分析已加载内容 · 载入更早消息',async()=>{try{await session.loadOlder();select(-1);follow.current=true}catch{tell('更早的记录未能载入')}}),
  atlas?h(SemanticBoard,{view:ui.view,rows,nodes,patch:ui.patch,cache:atlasCache,byTurn,jump}):timeline?h(TimeBoard,{rows,g,byTurn,active,jump,cache:timeCache}):h('div',{ref:scroller,...(wide?board.events:{}),style:{overflow:wide?'hidden':'auto',...(wide?{position:'relative',touchAction:'none',userSelect:'none',cursor:'grab',backgroundImage:'radial-gradient(circle, #8883 1px, transparent 1px)',backgroundSize:'20px 20px',backgroundPosition:camera.x+'px '+camera.y+'px'}:{}),flex:1,minHeight:64,overscrollBehavior:'contain',borderBlock:'1px solid '+palette.border}},
   h('div',{style:{position:'relative',width,height,...(wide?{position:'absolute',left:0,top:0,transformOrigin:'0 0',transform:'translate('+camera.x+'px,'+camera.y+'px) scale('+camera.z+')'}:{})}},
    h('svg',{width:'100%',height,style:{position:'absolute',inset:0,pointerEvents:'none',overflow:'visible'}},...wires(chart.out,pos,wide,tree,board.clear?-1:chart.at[active])),
    ...chart.out.map((n,i)=>{
     const dest=n.jump??i
     const p=pos[i],focus=!board.clear&&i===chart.at[active],primary=n.heading?(ui.view==='topic'?n.path.at(-1):n.goal):n.label
     const hint=n.group?(ui.view==='goal'?'目标 · ':'话题 · ')+n.kind:n.num+'  ·  '+(n.heading&&n.label!==primary?n.label:ui.view==='topic'&&(tree||n.kind===primary)?n.intent:n.kind)+(n.refs.length?'  ·  '+n.refs.length+' 关联':'')
     return h('button',{key:n.key,'data-card':wide?i:undefined,'aria-current':focus,title:(wide?'单击预览，双击定位原文 · ':'')+n.kind+' · '+n.s,onClick:()=>navigate(dest),onDoubleClick:wide?()=>jump(dest,true):undefined,
      style:{position:'absolute',display:'flex',alignItems:'center',gap:8,...(wide?{cursor:board.hand?'grab':'move',top:p.y-30,left:p.x-101,width:202,height:60,padding:9,border:'1px solid '+(focus?palette.accent:palette.border),background:palette.bg}:{top:p.y-23,left:p.x-5,right:8,height:46}),color:focus?palette.accent:palette.fg}},
      h('span',{style:{flex:'none',width:10,height:10,borderRadius:10,border:'1.5px solid '+(n.main?palette.accent:palette.muted),background:n.main?palette.accent:palette.bg}}),
      h('div',{className:wide?undefined:'tf-caption',style:{minWidth:0,flex:1}},h('div',{className:'tf-cut',style:{fontWeight:n.group||n.main||n.heading?600:400}},primary),h('div',{className:'tf-cut',style:{fontSize:11,color:palette.muted}},hint)))
    }))),
  !timeline&&!atlas&&!board.clear&&h('div',{style:{...(wide?{position:'absolute',right:16,bottom:16,width:'min(320px,40%)',background:palette.bg,border:'1px solid '+palette.border,borderRadius:12,boxShadow:'0 3px 14px #0001'}:{}),padding:'10px 14px',maxHeight:'37%',overflow:'auto',overflowWrap:'anywhere'}},
   h('div',{style:{color:palette.muted,fontSize:12}},cur.source+'推断 · '+cur.num+' · '+cur.kind),
   ui.view==='goal'&&h('strong',null,cur.goal),
   h('div',{style:{marginBlock:6,whiteSpace:'pre-wrap'}},cur.s),
   notice&&h('div',{role:'status'},notice),
   act('定位原文',()=>jump(active,wide)),cur.parent>=0&&act('上游 '+g[cur.parent].num,()=>navigate(cur.parent)),...cur.refs.map(j=>h('button',{key:j,className:'tf-action',title:g[j].label,onClick:()=>navigate(j)},'关联 '+g[j].num)),active!==latest&&act('最新',()=>navigate(latest)))))
}


// Enrich vague requests only if the turn itself supplies a concrete object.
function atlasPhrase(q,a,subject,category){
 const context=q+' '+a
 const cmd=context.match(/\/[a-z][a-z0-9_-]{1,20}(?=\s|$|[。，、）\x60])/i)?.[0]
 if(/连线|上下文/.test(a)&&/画布/.test(q)&&/上下文/.test(a)&&/连线/.test(a))return '连线如何决定上下文'
 if(/提取|还原/.test(q)&&/回答|问答/.test(q)&&/日志|事件/.test(context))return '从日志还原问答'
 if(/换电脑|换机/.test(q)&&/会话|查询|记录/.test(q))return '换电脑能查旧会话吗'
 if(/工具|各家/.test(q)&&/格式|记录规则/.test(q))return '日志格式是否通用'
 if(/工具/.test(q)&&/换成|换用/.test(q)&&/日志|记录/.test(context))return '谁在写会话日志'
 if(/输出|解释/.test(q)&&/轮次|几轮|turn\b/i.test(a))return '读懂查询里的轮次'
 if(/文件|日志/.test(q)&&/打开|解压|读取/.test(q)&&/zstd|分帧/i.test(a))return '解压多帧日志'
 if(/提取|还原/.test(q)&&/问答|提问|回答/.test(q)&&/日志|事件/.test(context))return '从日志还原问答'
 if(/输出|解释/.test(q)&&/轮次|几轮|turn\b/i.test(a)&&/查询|文件|会话/.test(context))return '读懂查询结果中的轮次'
 if(/例子|示例/.test(q)&&cmd)return cmd+' 用法示例'
 if(/桌面|下载/.test(q)&&/下载/.test(a)&&/桌面/.test(a))return '桌面版在哪下载'
 if(/日志|记录/.test(q)&&/位置|查找|哪里|在哪/.test(q))return '会话日志存在哪'
 if(/兼容|产品|实现|原理|怎么工作/.test(q)&&/上下文/.test(a)&&/连线/.test(a))return '连线如何决定上下文'
 if(/如何|怎样|为什么/.test(subject)&&subject.length>14)return subject.replace(/^(?:如何|怎样|为什么)/,'')
 return subject
}
function atlasIntent(subject,category){
 const t=subject.replace(/[？?。！!]+$/,'').replace(/^(?:能否|可以|能不能|能|是否|可不可以|想知道|我想知道)/,'')
 if(/^(怎么|怎样|如何)/.test(t))return '学会'+t.slice(2)
 if(/(哪里|在哪|从哪)/.test(t))return '找到'+t.replace(/在哪里|从哪里|哪里|在哪|从哪/,'')
 if(/(怎么|如何|怎样)/.test(t))return '弄清'+t.replace(/(怎么|如何|怎样)/,'如何')
 if(/有何区别|区别|有什么不同|差别/.test(t))return '比较'+t.replace(/有何区别|有什么区别|区别|有什么不同|有什么差别|差别/,'')
 if(/吗$/.test(t))return '确认'+t.slice(0,-1).replace(/还?能/,'能否').replace(/还?有/,'是否有').replace(/是(?!否)/,'是不是')
 if(/^(查找|核实|检查|对比|测试|寻找|解决|安装|确认|打开|实现|用|给|了解|解释|提取|查看|关闭|开通|找|看|验证|把|让|配置|接入|调整|区分|整理|设计)/.test(t))return t
 if(/错误|失败|异常|不动|没反应|空白|不工作|不亮|错位|没有变化|无变化/.test(t))return '排查'+t
 return '弄清'+(t||category)
}
// Build the two semantic lenses from the same ordered user turns.
// The optional model patch already validated by network() can supply shorter names.
const atlasTopics=[

 ['画布与插件',/画布怎么工作|桌面端|桌面版|产品.{0,5}实现|独立应用|产品定位/],
 ['工具兼容',/协议|换成.{0,12}工具|兼容范围|跨工具|其他工具/],
 ['会话日志',/提取.{0,12}(回答|记录)|读.{0,5}日志|记录格式/],
 ['会话日志',/日志|jsonl|zstd|事件流|分帧|记录规则/i],
 ['文件溯源',/\/?why\b|溯源|谁改|查询输出|换电脑|换机查询/i],
 ['工作流对比',/coze|dify|grasshopper|工作流|流程编排|工具.{0,5}替代/i],

 ['广告设置',/广告|弹窗/],
 ['屏幕连接',/屏幕|显示屏|黑屏|不亮|物理接口|接口数量|手绘屏|显示器|hdmi/i],
 ['绘图操作',/笔尖|光标|滚轮/],
 ['压力测试',/感应压力|压力信号|压力测试/],
 ['绘图压感',/压感|笔压|笔刷|画笔|photoshop|感应压力/i],
 ['设备驱动',/驱动|安装包|设备型号/],
 ['外设连接',/鼠标|数位板|手绘屏|充电线|显示器|hdmi|usb|外接屏/i],

 ['岗位方向',/选岗|性格|技术方向|适合.{0,6}岗位/],
 ['内推与跳槽',/内推|跳槽|私交|合作关系|关系.{0,6}深|试探/],
 ['招聘机会',/招聘|岗位|行业偏好|接触过的行业|求职|跳槽|投递|待遇|薪资/],
 ['项目经历',/简历|项目经历|案例卡|代码.{0,5}写|作品集|面试/],
 ['插件试用',/卸载|安装|启用|插件入口|两款插件|空白板|插件怎么|把入口|启用状态/],
 ['会话画布',/画布|连线|追问|主线|岔路|走偏|思维图|思维导图|话题|缩略图|全景/],
 ['界面设计',/配色|字号|字体|交互|界面|布局|排版|样式|视觉/],
 ['构建与发布',/发布|上架|仓库|github|打包|部署/i]
]
const atlasShort=(str,n=10)=>{
 const a=Array.from(str.trim().replace(/\s+/g,' '))
 return a.length>n?a.slice(0,n-1).join('')+'…':a.join('')
}
function atlasModel(rows,nodes,cache){
 const grouped=rows.map(()=>[])
 for(const n of nodes)grouped[n.turn].push(n)
 const topicMap=new Map(),words=new Map(),goals=[],parts=[]
 const ignored=/^(?:技术|补充|几个|给我|看了|我看|说清楚|设置|情况|找不到|当前|说明|东西|功能|给出|先别|帮忙|只有|类型|想看|可以|目前|需要|现在|之前|关于|这个|的话|什么|出来|还是|进行|一下|帮忙|感觉|是否|问题|解决|相关|东西|目前|当前|状态|看看|那里|第一|第二|觉得|能否|不想|不要|哪个|一轮|试试|继续|告诉|情况|一个|一些|已经|应该|这边|希望|希望能|使用|通过|比如|这样|想要|用户|新的|时候|不是|不同|直接|原来|修改|还有|解释|打开|能够|主要|上面|需要|请问|理解|最后|就是|然后|这些|实际|怎么|能不能|回答|内容|简单|这里|详细|注意|重新|根据|非常|想法|why)$/i
 const clean=q=>q.replace(/https?:\/\/(?:www\.)?github\.com\/[^/\s]+\/([\w.-]+)[^\s]*/gi,'$1').replace(/https?:\/\/[^\s]+/g,' 网页 ').replace(/[\x60*#]/g,'').trim()
 const lists=rows.map(r=>nouns(clean(r.q)).filter(k=>!ignored.test(k)).slice(0,22))
 for(const list of lists)for(const word of list)words.set(word,(words.get(word)||0)+1)
 const names=new Map(),turns=rows.map(r=>[r.q,r.a])
 const connections=new Map()
 function connect(i,j,w,why){
  if(i===j||i==null||j==null)return
  const key=i<j?i+':'+j:j+':'+i
  if(!connections.has(key)||connections.get(key)[2]<w)connections.set(key,[i,j,w,why])
 }
 const byTurn=[],explicit=/^(?:我(?:想要|希望|打算|准备|需要|想|要)|希望|目标是|我的目标是|请(?:帮我)?|帮我|给我|麻烦|我要你|寻找并|查找|对比|比较|检查|安装|测试|核实|找出|先写|实现|把.{1,16}(?:改成|换成|放在|整理)|让.{1,10}(?:支持|可以))/
 for(const [t,row] of rows.entries()){
  const q=clean(row.q),ns=grouped[t],ai=ns.find(n=>n.source==='AI')
  const prev=parts[byTurn[t-1]],first=ns[0]
  const parent=nodes[first?.parent]?.turn,up=parent<t?parts[byTurn[parent]]:null
  const follow=/^(?:继续|还是不|然后呢|那呢|好的|明白|简单点|再试|说简单|再说|这句话|简单回答|确认一下|再看看|这么做|再来|可以了|已解决|再检查|不对|这个呢)/.test(q)&&q.length<28
  const task=q.match(/(?:我的目标是|我希望|我想要|我想|帮我|请你|我的目的是|需要你)([^，。？！\n；]{4,54})/)
  let subject=ai?.label||task?.[1]||title(q)||q||'第 '+(t+1)+' 轮'
  subject=subject.replace(/^(?:请问|帮我|能不能|请你|想知道|希望|给我|我想要|先看一下|我想)/,'')||subject
  const keys=lists[t].slice().sort((a,b)=>(words.get(b)-words.get(a))||b.length-a.length)
  const shared=keys.find(k=>names.has(k)),same=parts[names.get(shared)]
  const topic=atlasTopics.find(([,re])=>re.test(q))?.[0]

  const object=keys.find(k=>words.get(k)>1)||keys.filter(k=>!/^\d+$/.test(k)).slice().sort((a,b)=>b.length-a.length)[0]
  const fast=follow||/^(文件怎么|怎么打开|那怎么|文件如何|这个文件|几个步骤|再来|补充|把这个|解释一下)/.test(q)||/^(?:把入口|说简单|给一个|设置后|没有|几个|找不到|帮我看|重新|调整后|解释|试过|结果能|先别|用这个)/.test(q)||/^(?:那个|这个|这些|然后|这里|它|怎么用|具体|入口|刚才|在哪里|简单|如何打开|重新|看下|再找|调整后|试过|解释刚才|有影响吗)/.test(q)
  let category=ai?.path.at(-1)||topic||(fast&&prev?.category)||same?.category||up?.category||first?.tags[0]?.split('/').at(-1)||object||prev?.category||subject
  category=atlasShort(category,12)
  if(!ai)subject=atlasPhrase(q,row.a,subject,category)
  if(!topicMap.has(category))topicMap.set(category,topicMap.size)
  const group=topicMap.get(category)
  const previous=parts.findLast(p=>p.group===group)
  const merge=!ai&&prev&&prev.group===group&&(follow||compact(prev.q)===compact(q))
  let item=merge?prev:null
  if(item)item.ts.push(t+1)
  else{
   const phrase=subject.replace(/^(?:请问|能否|我想知道|怎么样|怎样|能不能|我想|能帮我|麻烦|这个|能给我|能不能帮我|我希望|能不能给我|帮我|现在|请|怎么|如何)/,'')
    .replace(/(?:能不能|可以|能够|一下|怎么|如何|什么样的|这个|具体的|这一次|那个|本次|当前|时候|是否|的那个|里面|一段|每一|不同的|有没有|刚才|哪些|每轮的|怎样|这里的)/g,'')
    .replace(/(在哪里|在哪儿)/g,'在哪').replace(/\s+/g,' ').trim()
   const phraseText=subject.length<=12?subject:phrase||subject
   const short=atlasShort(phraseText.replace(/\s+/g,' '),13)
   item={ts:[t+1],id:parts.length,q,category,group,keys,label:short}
   parts.push(item)
   if(previous)connect(previous.id,item.id,3,'两次提问都在讨论「'+category+'」。')
   if(prev&&prev.group!==group){
    const phrase=keys.find(k=>k.length>=2&&rows[t-1].a.toLowerCase().includes(k.toLowerCase()))
    const revisit=/^(回到|继续|再看|重新|那么|跟|与|那|再找|还有)|相比|有.{0,3}区别/.test(q)
    if(phrase||revisit)connect(prev.id,item.id,phrase?6:4,phrase?'上一轮回答中提到了「'+phrase+'」，下一轮继续询问。':'提问中有比较或回接的迹象，请核对两轮原文。')
   }
   if(same)connect(same.id,item.id,7,'两次提问都提到了「'+shared+'」。')
   for(const n of ns){
    for(const j of [n.parent,...n.refs]){
     const other=nodes[j]
     if(!other||other.turn>=t)continue
     const src=byTurn[other.turn],p=parts[src]
     const common=keys.find(k=>p.keys.includes(k))
     if(!common&&p.group!==group&&!fast&&!ai&&!/回到|之前|再说|继续|上次/.test(q)&&!n.refs.includes(j))continue
     connect(src,item.id,ai?10:common?8:5,common?'共同提到「'+common+'」。':(ai?'AI 分析':'本地推断')+' · 第 '+(t+1)+' 轮可能承接了第 '+(other.turn+1)+' 轮。')
    }
   }
  }
  // A single turn may ask about two distinct capabilities. Keep a shared source turn.
  let nextTopic
  if(!ai&&!merge){
   const second=q.split(/(?:[？?；;。\n]|以及|还有|另外|与|和)/).map(s=>s.trim()).filter(s=>s.length>2).slice(1)
   for(const phrase of second){
    const name=atlasTopics.find(([,re])=>re.test(phrase))?.[0]
    if(!name||name===category||(!/[?？；;。\n]|以及|还有|另外/.test(q)&&!/(?:功能|怎么|如何|是否|用法|在哪|需要)/.test(phrase)))continue
    if(!topicMap.has(name))topicMap.set(name,topicMap.size)
    const label=/why\b/i.test(phrase)&&/CLI/i.test(row.a)?'用 Why 要装 CLI 吗':atlasShort(title(phrase),12)
    const extra={ts:[t+1],id:parts.length,q,category:name,group:topicMap.get(name),label,keys:nouns(phrase)}
    const prior=parts.findLast(p=>p.group===extra.group)
    parts.push(extra)
    if(prior)connect(prior.id,extra.id,4,'共同讨论「'+name+'」。')
    connect(item.id,extra.id,10,'同一轮提问涉及两个不同的话题。')
    nextTopic=extra
    break
   }
  }
  for(const k of keys)names.set(k,item.id)
  byTurn[t]=nextTopic?.id??item.id
  const confirmed=classify(q)==='确认'||(/(可以用了|恢复正常|问题解决了|已经好了)/.test(q)&&!/[?？]/.test(q))
  const clear=!!task||explicit.test(q)
  const request=!/^(?:谢谢|好的|继续|嗯|可以|明白)[。！! ]*$/.test(q)&&q.length>=4&&!confirmed&&!follow
  const guess=ai?.goal||atlasIntent(subject,category)
  const anchor=goals.findLast(g=>g.group===group||g.other===group)
  if(confirmed&&anchor){anchor.result='第 '+(t+1)+' 轮反馈已解决';anchor.ts.push(t+1);continue}
  if(!request){
   if(anchor&&follow)anchor.ts.push(t+1)
   continue
  }
  const label=atlasShort(clear?task?.[1]||title(q).replace(/^(?:请|帮我)/,''):guess||subject,28)
  const old=goals.find(g=>g.name===label&&(!clear||g.state==='提问明确'))
  const goal=old||(!clear&&!ai&&anchor&&anchor.ts.length<6?anchor:null)
  if(goal){
   goal.ts.push(t+1)
   if(clear)goal.state='提问明确'
   if(goal.state==='待确认'&&/提取|还原|解决|对比|验证/.test(q))goal.name=label
  }
  else goals.push({group,other:nextTopic?.group,name:label,ts:[t+1],state:clear?'提问明确':'待确认',
   why:clear?'来自第 '+(t+1)+' 轮的直接请求。':(ai?'AI 增强':'本地分析')+'根据第 '+(t+1)+' 轮提出的候选目标，请核对你的实际意图。'})
 }
 // Keep manual corrections by matching the original question and its occurrence, not its screen index.
 const seen=new Map()
 const ids=rows.map(({q})=>{const n=seen.get(q)||0;seen.set(q,n+1);return n+':'+q})
 const lookup=new Map(ids.map((id,i)=>[id,i+1]))
 const manual=cache.edits||new Map()
 const merged=goals.map(g=>({...g,key:ids[g.ts[0]-1]}))
 for(const [key,change] of manual){
  const ts=change.ids.map(id=>lookup.get(id)).filter(Boolean)
  if(!ts.length)continue
  const idx=merged.findIndex(g=>g.key===key)
  const entry={...change,ts,key}
  if(idx<0)merged.push(entry);else merged[idx]=entry
 }
 function storeGoal(g){
  if(!g.key)g.key='user-'+(++cache.serial)
  manual.set(g.key,{...g,ids:g.ts.map(n=>ids[n-1])})
  cache.edits=manual
 }
 const items=parts.map(p=>[p.label,p.ts,p.group]),details=parts.map(p=>atlasShort(p.q,86))
 const links=Array.from(connections.values())
 const ideas=links.filter(([a,b])=>parts[a].group!==parts[b].group&&!parts[a].ts.some(t=>parts[b].ts.includes(t))).sort((a,b)=>b[2]-a[2]).slice(0,6).map(([a,b,,why])=>[a,b,'「'+parts[a].label+'」和「'+parts[b].label+'」有什么联系？',why,'对照两次提问，看看后一次讨论有没有改变前面的判断。'])
 return {items,details,turns,sets:[Array.from(topicMap.keys())],links,ideas,goals:merged,storeGoal}
}

// Keep the SVG renderer isolated from DSH styles. Only markup in this constant is static.
function SemanticBoard({rows,nodes,view,patch,cache,byTurn,jump}){
 const host=useRef(null),recent=useRef(null)
 recent.current={rows,byTurn,jump}
 const questions=JSON.stringify(rows.map(r=>r.q))
 useEffect(()=>{
  const el=host.current,root=el.shadowRoot||el.attachShadow({mode:'open'})
  const model=atlasModel(rows,nodes,cache.current)
  return mountAtlas(root,view,model,recent)
 },[view,questions,patch])
 return h('div',{ref:host,'data-tf-atlas':view,style:{display:'flex',position:'relative',minHeight:0,flex:1}})
}
function mountAtlas(root,view,model,recent){
root.innerHTML="<style>\n*{box-sizing:border-box}:host{color-scheme:light;margin:0;--paper:#fafafa;--ink:#202020;--mut:#666666;--border:#dedede;--accent:#222222;color:var(--ink);background:var(--paper);font:14px/1.6 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;overflow:hidden}button,select{background:none;border:none;color:inherit;font:inherit;padding:6px 10px;cursor:pointer}button:hover,select:hover{background:#11111109}button,svg{display:block}button:disabled{opacity:.5}header,footer,.row,nav,.lens{display:flex;align-items:center}header{height:62px;border-bottom:1px solid var(--border);padding:0 24px;gap:16px}header strong{font-size:16px;letter-spacing:2px}header select{max-width:34vw;font-weight:500}nav{height:100%;gap:18px;margin-left:auto}nav button{color:var(--mut);height:100%;padding:0 6px;border-bottom:2px solid transparent}nav button[aria-pressed=true]{border-color:currentColor;color:var(--ink);font-weight:bold}\n.div{height:18px;width:1px;background:var(--border)}.sp{flex:1}main{height:calc(100dvh - 140px);position:relative;overflow:hidden}#board{width:100%;height:100%;cursor:grab;user-select:none;touch-action:none}#board:active{cursor:grabbing}\n#board text{font-family:inherit;fill:var(--ink);pointer-events:none}#board .label{font-size:15px;text-anchor:middle;paint-order:stroke;stroke-width:4px;stroke-linejoin:round}#board [data-node],#board [data-g],#board [data-edge]{cursor:pointer;outline:none}#board [data-node] text,#board [data-g] text{pointer-events:all}\n#board [data-node]:focus-visible circle,#board [data-node]:hover circle{stroke:#fff;stroke-width:3}\n#board .title{paint-order:stroke;stroke:#fafafa;stroke-width:5px;font-size:22px;font-family:\"Songti SC\",\"SimSun\",serif;font-weight:700;letter-spacing:2px}\n#board .seq{font:italic 17px Georgia;fill:#777777}\n#board .note{font-size:12px;fill:var(--mut)}\n#board [data-edge]:hover path:last-child{stroke:var(--accent);stroke-width:2.3}\n#info{position:absolute;top:22px;left:30px;pointer-events:none}#info b{font-size:14px;font-weight:600}small,.sub{font-size:12px;color:var(--mut)}.lens{position:absolute;bottom:16px;right:24px;background:var(--paper);gap:5px}.lens button{padding:5px 9px;font-size:15px}\n#legend{position:absolute;bottom:20px;left:30px;display:flex;align-items:center;gap:18px;font-size:12px;color:var(--mut);pointer-events:none}#legend span{display:flex;align-items:center;gap:7px}i.stroke{width:27px;border-top:2px solid #222222}i.faint{border-top:1px dashed #737373}\n.toggle{font-size:13px;display:flex;align-items:center;gap:6px;white-space:nowrap}input{accent-color:#222222}footer{height:78px;border-top:1px solid var(--border);gap:14px;padding:0 28px;background:#ffffff78}footer b{font-weight:600;color:var(--accent);font-size:13px;white-space:nowrap}#question{text-align:left;font-size:16px;font-weight:550;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}#source{white-space:nowrap}.arrow{font:23px Georgia}\naside{background:#ffffff;position:absolute;top:12px;right:12px;bottom:12px;width:min(355px,94%);border:1px solid var(--border);box-shadow:0 12px 32px #1010100d;overflow:auto;padding:20px 23px;scrollbar-width:thin}h2{font-size:21px;line-height:1.5;margin:18px 0 12px}p{line-height:1.8}hr{border:0;border-bottom:1px solid var(--border);margin:19px 0}aside button{text-align:left}aside button.pick{padding:6px 0;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#adadad;font-size:13px;margin-right:14px}.turn{margin:16px 0}.turn b{display:block;margin:4px 0}.turn div{font-size:13px;color:var(--mut)}.accent{color:var(--accent)}\n@media(max-width:800px){header{height:94px;flex-wrap:wrap;gap:3px;padding:6px 14px}header select{max-width:68vw}nav{height:36px;margin-left:0;order:4;width:48%}.toggle{margin-left:auto;order:5}header .div,#legend,#source{display:none}#info{top:10px;left:14px}main{height:calc(100dvh - 166px)}footer{height:72px;gap:4px;padding:0 10px}footer b{display:none}#question{font-size:13px;white-space:normal;max-height:60px;padding:0 4px}.lens{right:8px;bottom:4px}aside{bottom:4px;top:auto;max-height:66%;width:calc(100% - 24px)}}\n[hidden]{display:none!important}#board [data-proof],#board [data-aim]{cursor:pointer}#goalActions{gap:10px;font-size:13px;white-space:nowrap}button.dark{background:#222;color:white;border-radius:5px;font-size:13px}#title{width:100%;padding:10px;font:inherit;border:1px solid #bbb;background:white}label.choice{display:flex;align-items:baseline;gap:5px;padding:6px;font-size:13px}label.choice:hover{background:#eee}#goalBar{font-size:13px}#goalBar button{text-decoration:underline;text-underline-offset:4px}input{accent-color:#222}\n@media(max-width:800px){#goalActions{order:6;font-size:12px}#goalBar small{display:none}#goalBar button{font-size:12px;padding:5px}#goalActions button{font-size:12px;padding:4px}nav{width:auto;margin-right:auto}#goalBar b{display:none}}\n\n:host{display:flex;flex-direction:column;position:relative;min-height:0;border-top:1px solid #ddd}\nmain{height:auto;min-height:0;flex:1}footer{height:54px;min-height:42px;padding:0 18px}\n#controls{position:absolute;right:18px;top:12px;z-index:1;background:var(--paper);gap:8px}\n#info{top:12px;left:18px}#goalActions{order:0}aside{z-index:3;overflow-wrap:anywhere}\n#legend{bottom:12px;left:18px}.lens{bottom:8px;right:18px}\nbutton.locate{padding:2px 4px;margin-left:10px;font-size:12px;text-decoration:underline}\n#pages{font-size:12px}#pages button{padding:3px 7px}\n#question{font-size:14px}button.pick{overflow-wrap:anywhere}\n\n:host{--paper:#fff;--accent:#356977;--border:#e5e7e8;--ink:#212427;--mut:#686e72;font-family:inherit}\nmain{display:flex;container-type:inline-size}\n#mapArea{flex:1;min-width:0;position:relative;overflow:hidden;container-type:inline-size}\naside{position:relative;inset:auto;width:clamp(310px,28%,398px);max-height:none;border:0;border-right:1px solid var(--border);box-shadow:none;padding:0 20px 22px}\naside>.row:first-child{position:sticky;top:0;background:white;padding:10px 0;border-bottom:1px solid var(--border);z-index:1}\naside h2{font-weight:600;line-height:1.55;font-size:17px;letter-spacing:0}\naside .turn{border-top:1px solid var(--border);padding-top:12px;line-height:1.75}\n.turn b{font-size:14px;font-weight:500;background:#f6f7f7;padding:8px 10px;border-radius:4px}\n.turn div{color:var(--ink);white-space:pre-wrap}\n.turn summary,button.locate{cursor:pointer;color:var(--accent);font-size:12px}\n#board .title{font-family:inherit;font-size:16px;font-weight:600;letter-spacing:0;stroke:white;stroke-width:4px}\n#board .label{font-size:14px;stroke:white;stroke-width:4px}\n#board .index{fill:#fff;text-anchor:middle;font-size:10px;font-weight:600;pointer-events:none}\n#board .ring{fill:none;stroke:var(--accent);stroke-width:1.5;opacity:0}\n#board [data-node]:is(:hover,:focus-visible) circle{stroke:var(--accent);stroke-width:1.4}\n#board .hot .ring,#board [data-node]:focus-visible .ring{opacity:1}\n#board .hot .label,#board .hot .title{fill:var(--accent);font-weight:600}\n#board [data-edge] path:last-child,#board [data-link] path:last-child{fill:none;stroke:#989fa2;stroke-width:1.1}\n#board .bridge path:last-child{stroke:#464c4e;stroke-width:1.4}\n#board .extra path:last-child{stroke-dasharray:4 5}\n#board :is([data-link],[data-edge]):is(.hot,:hover) path:last-child{stroke:var(--accent);stroke-width:2}\n#board .off{opacity:0;pointer-events:none}\n#board .dim{opacity:.19}\n#board :is([data-link],[data-edge]).dim{opacity:.085}\n#board [data-zone].dim{opacity:.31}\n#board [data-zone]{pointer-events:none}\n#board [data-proof] text,#board [data-aim] text{pointer-events:all}\n@media(prefers-reduced-motion:no-preference){\n#plane>g,#plane>[data-zone],.ring,#plane path:last-child{transition:opacity .46s cubic-bezier(.22,1,.36,1),stroke .3s,stroke-width .3s}\n}\n#head{position:absolute;top:12px;left:18px;right:18px;display:flex;align-items:center;gap:12px;justify-content:space-between;pointer-events:none}\n#head #info,#head #controls{position:static}\n#head #controls,#find{pointer-events:auto}\n#find{display:flex;align-items:center;gap:6px;padding:3px 9px;border:1px solid var(--border);border-radius:6px;background:white;color:var(--mut)}\n#find input{background:none;color:var(--ink);font:inherit;font-size:13px;border:none;width:145px;padding:4px 0;outline:none}\n#find:focus-within{border-color:var(--accent)}\n#matches{font-size:12px;white-space:nowrap}\n.lens{border:1px solid var(--border);border-radius:6px;bottom:12px;gap:1px}\n#legend{background:#ffffffdb;padding:4px 0;gap:12px}\n#legend .stroke{width:19px}\n#question{font-size:14px;font-weight:500}\n@container(max-width:900px){#info small,#info br{display:none}#info{font-size:12px}#head{gap:6px;left:10px;right:10px}#find input{width:115px}#legend{gap:9px}}\n@container(max-width:735px){#info{display:none}#legend{display:none}#head #controls{font-size:12px;gap:4px}#head #controls button{padding:4px}}\n@container(max-width:550px){#head{flex-wrap:wrap}#head #controls{margin-left:auto}#find input{width:104px}}\n@container(max-width:840px){aside{position:absolute;inset:auto 0 0;width:100%;max-height:55%;border-top:1px solid var(--border);box-shadow:0 -6px 16px #00000006}}\n\n#board .label{font-size:var(--node-size,14px)}\n#board [data-g] text{font-size:var(--group-size,16px)}\n#board.far [data-node]:not(.single,:hover,:focus-visible) .label,#board.far .index{display:none}\n#board.far [data-node] .label{font-size:var(--readable);stroke-width:8px}\n#board.far [data-node] .ring{stroke-width:3px}\n#board.far [data-node] circle:last-of-type{stroke-width:2.5px}\n#board [data-node]:focus-visible{opacity:1}\n#board .hot[data-proof] text{fill:var(--accent)}\n@container(max-width:840px){aside:not([hidden])+#mapArea{height:45%}aside{height:55%}aside:not([hidden])+#mapArea #legend{display:none}}\n</style><main><aside hidden></aside><div id=\"mapArea\"><div id=\"head\"><div id=\"info\"></div><label id=\"find\"><input type=\"search\" id=\"search\" placeholder=\"搜索当前图…\" aria-label=\"搜索当前图\"><span id=\"matches\" role=\"status\"></span></label><div class=\"row\" id=\"controls\"><div id=\"pages\" class=\"row\"><button id=\"earlier\">上一页</button><span id=\"page\"></span><button id=\"later\">下一页</button></div><label class=\"toggle\"><input type=\"checkbox\" id=\"all\">全部连线</label><div class=\"row\" id=\"goalActions\" hidden><label><input type=\"checkbox\" id=\"proven\">仅看明确目标</label><button class=\"dark\" id=\"create\">＋ 补充目标</button></div></div></div><svg id=\"board\" aria-label=\"会话聚类图\"></svg>\n<div id=\"legend\"><span>● 核心轮次</span><span>○ 分支</span><span><i class=\"stroke\"></i>主要联系</span><span><i class=\"stroke faint\"></i>其他关联</span></div><div class=\"lens\"><button id=\"minus\" aria-label=\"缩小\">−</button><small id=\"zoom\"></small><button id=\"plus\" aria-label=\"放大\">+</button><div class=\"div\"></div><button id=\"reset\" style=\"font-size:13px\">复位</button></div>\n</div></main>\n<footer id=\"topicBar\"><b>值得记录</b><small id=\"counter\"></small><button id=\"question\"></button><small id=\"source\"></small><div class=\"sp\"></div><button class=\"arrow\" id=\"prev\" aria-label=\"上一条\">‹</button><button class=\"arrow\" id=\"next\" aria-label=\"下一条\">›</button></footer><footer id=\"goalBar\" hidden><b>目标校对</b><small>修改仅在本次浏览有效</small><div class=\"sp\"></div><button id=\"unused\"></button><button id=\"restore\">恢复已排除</button></footer>\n"
 let page=0
 const limit=36
 const data=[model],relations=[model.links]
 function chunk(){
  const start=page*limit,end=start+limit
  const items=model.items.slice(start,end),keys=[...new Set(items.map(t=>t[2]))]
  data[0]={...model,sets:[keys.map(i=>model.sets[0][i])],items:items.map(([name,t,k])=>[name,t,keys.indexOf(k)]),details:model.details.slice(start,end),
   ideas:model.ideas.filter(([a,b])=>a>=start&&b>=start&&a<end&&b<end).map(([a,b,...rest])=>[a-start,b-start,...rest])}
  relations[0]=model.links.filter(([a,b])=>a>=start&&b>=start&&a<end&&b<end).map(([a,b,...rest])=>[a-start,b-start,...rest])
 }
 chunk()
const $=q=>root.querySelector(q),board=$('#board'),side=$('aside')
let s=0,m=view==='goal'?1:0,ins=0,groups,points,edges,bridges,hover=-1,active=null,cam,ratio,drag,worldW,worldH
const D=()=>data[s], dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)||.01
const pair=(a,b)=>[points[a],points[b]]
function tree(list,keys){
 const owner=new Map(keys.map(i=>[i,i])),chosen=[]
 for(const e of list.slice().sort((a,b)=>b.w-a.w)){
  const u=owner.get(e.a),v=owner.get(e.b)
  if(u===v)continue
  chosen.push(e)
  for(const [id,c] of owner)if(c===v)owner.set(id,u)
 }
 return chosen
}
function assemble(){
 points=D().items.map(([name,t,g,h],i)=>({i,name,ts:[t].flat(),g:m?h:g,w:0}))

 groups=D().sets[0].map((name,k)=>{
 const members=points.filter(n=>n.g===k)
 return {name,k,members,rounds:[...new Set(members.flatMap(p=>p.ts))].sort((a,b)=>a-b)}
 })
 edges=relations[s].map(([a,b,w,why],i)=>{
 const [p,q]=pair(a,b)
 p.w+=w;q.w+=w
 return {a,b,i,w,why,cross:p.g!==q.g}
 })
 bridges=tree(edges.filter(e=>e.cross).map(e=>({a:points[e.a].g,b:points[e.b].g,w:e.w,i:e.i})),groups.map(g=>g.k))
 bridges.forEach(e=>edges[e.i].bridge=true)
 for(const g of groups){
 const local=edges.filter(e=>!e.cross&&points[e.a].g===g.k)
 tree(local,g.members.map(p=>p.i)).forEach(e=>e.inner=true)
 g.core=g.members.reduce((a,b)=>b.w>a.w?b:a)
 for(const p of g.members){
 p.bridge=edges.some(e=>e.bridge&&(e.a===p.i||e.b===p.i))
 p.hub=p===g.core||p.bridge&&p.w>=g.core.w*.85
 p.r=p.hub?Math.min(21,Math.max(16,String(p.ts[0]).length*4+5)):Math.min(11,7+p.w*.24)
 }
 }
}
function push(a,b,f){
 const d=dist(a,b),x=(b.x-a.x)*f/d,y=(b.y-a.y)*f/d
 a.fx+=x;a.fy+=y;b.fx-=x;b.fy-=y
}
function walk(arr,t){
 for(const a of arr){const f=Math.min(1,t/(Math.hypot(a.fx,a.fy)||1));a.x+=a.fx*f;a.y+=a.fy*f;a.fx=a.fy=0}
}
// Separate communities, then relax the discussion nodes. Only true connections act as springs.
function place(){
 const portrait=board.clientWidth<board.clientHeight*.97
 const ar=portrait?.65:Math.min(2,Math.max(1.35,board.clientWidth/board.clientHeight))
 const order=groups.slice().sort((a,b)=>bridges.filter(e=>[e.a,e.b].includes(a.k)).length-bridges.filter(e=>[e.a,e.b].includes(b.k)).length)
 const start=order[0].k
 let route=[start]
 while(route.length<order.length){
 const next=bridges.find(e=>[e.a,e.b].includes(route.at(-1))&&![e.a,e.b].every(k=>route.includes(k)))||bridges.find(e=>route.includes(e.a)!==route.includes(e.b))
 route.push(next?(route.includes(next.a)?next.b:next.a):order.find(g=>!route.includes(g.k)).k)
 }
 groups.forEach(g=>{
 const j=route.indexOf(g.k),n=g.members.length
 Object.assign(g,{x:j<0?50:(j-(order.length-1)/2)*220,y:j<0?320:Math.sin(j*2.25+.4)*178,fx:0,fy:0,rx:n===1?98:137+15*n,ry:n===1?80:95+13*n})
 })
 for(let step=0;step<420;step++){
 for(const a of groups){
 a.fx-=a.x*.028/ar;a.fy-=a.y*.028*ar
 for(const b of groups)if(b.k>a.k){
 const l=dist(a,b),r=Math.hypot((a.x-b.x)/(a.rx+b.rx+55),(a.y-b.y)/(a.ry+b.ry+48))
 push(a,b,-1050/l-Math.max(0,1-r)*125)
 }
 }
 for(const {a,b,w} of bridges)push(groups[a],groups[b],(dist(groups[a],groups[b])-295)*.004*w)
 walk(groups,Math.min(10,1+(420-step)/15))
 }
 for(const g of groups)g.members.forEach((p,j)=>{
 const a=j*6.283/g.members.length+g.k*.73
 Object.assign(p,{x:g.x+Math.cos(a)*74,y:g.y+Math.sin(a)*56,fx:0,fy:0})
 })
 for(let step=0;step<350;step++){
 for(const p of points){
 const g=groups[p.g]
 p.fx+=(g.x-p.x)*.066;p.fy+=(g.y-p.y)*.106
 for(const q of g.members)if(p.i<q.i){
 const r=dist(p,q)
 push(p,q,-515/r-Math.max(0,120-r)*.55)
 }
 }
 for(const e of edges){
 const [p,q]=pair(e.a,e.b)
 push(p,q,e.cross?(e.bridge?3.6:.34):.014*e.w*(dist(p,q)-90))
 }
 walk(points,Math.min(5,.15+(350-step)/36))
 }
 spread()
}
function bounds(g){
 const left=Math.min(...g.members.map(p=>p.x-68)),right=Math.max(...g.members.map(p=>p.x+68))
 const top=Math.min(...g.members.map(p=>p.y-p.r))-79,bottom=Math.max(...g.members.map(p=>p.y+p.r))+48
 return {x:(left+right)/2,y:(top+bottom)/2,w:(right-left)/2,h:(bottom-top)/2}
}
function spread(){
 for(let i=0;i<22;i++)for(const g of groups)for(const h of groups)if(h.k>g.k){
 const a=bounds(g),b=bounds(h),x=a.w+b.w+42-Math.abs(a.x-b.x),y=a.h+b.h+27-Math.abs(a.y-b.y)
 if(x>0&&y>0){
 const dx=x<y?(a.x>b.x?1:-1)*x*.51:0,dy=x>=y?(a.y>b.y?1:-1)*y*.51:0
 for(const p of g.members){p.x+=dx;p.y+=dy}
 for(const p of h.members){p.x-=dx;p.y-=dy}
 }
 }
}
function fit(){
 const bs=groups.map(bounds),l=Math.min(...bs.map(b=>b.x-b.w)),r=Math.max(...bs.map(b=>b.x+b.w)),t=Math.min(...bs.map(b=>b.y-b.h)),b=Math.max(...bs.map(b=>b.y+b.h))
 worldW=board.clientWidth;worldH=board.clientHeight
 ratio=Math.max(.1,Math.min(1.24,(worldW-106)/(r-l),(worldH-154)/(b-t)))
 cam={x:(worldW-(l+r)*ratio)/2,y:(worldH-(t+b)*ratio)/2,z:ratio}
}
function outline(g){
 const box=bounds(g),cx=box.x,cy=box.y+17
 const pts=[]
 for(let i=0;i<60;i++){
 const a=i*Math.PI/30,c=Math.cos(a),s=Math.sin(a)
 let range=-Infinity
 for(const n of g.members){
 const x=n.x-cx,y=n.y+5-cy
 const h=Math.hypot(c*78,s*65)
 const value=x*c+y*s+h
 if(value>range){range=value;pts[i]=[n.x+78*78*c/h,n.y+5+65*65*s/h]}
 }
 }
 for(let k=0;k<18;k++){
 const last=pts.slice()
 for(let i=0;i<60;i++)pts[i]=[0,1].map(j=>(last[(i+59)%60][j]+last[i][j]+last[(i+1)%60][j])/3)
 }
 return 'M'+pts.join('L')+' Z'
}

function captions(){
 const taken=points.map(p=>[p.x,p.y,p.r+5,p.r+5])
 function score(x,y,w,h){
 let value=0
 for(const [cx,cy,rx,ry] of taken)if(Math.abs(cx-x)<rx+w&&Math.abs(cy-y)<ry+h)value+=1000
 for(const e of edges)if(e.bridge||e.inner){
 const [a,b]=pair(e.a,e.b)
 for(let i=0;i<=50;i++){
 if(Math.abs(a.x+(b.x-a.x)*i/50-x)<w+3&&Math.abs(a.y+(b.y-a.y)*i/50-y)<h+4){value+=e.bridge?60:12;break}
 }
 }
 return value
 }
 for(const g of groups){
 const b=bounds(g),y=b.y-b.h+22,tw=Array.from(g.name).reduce((n,c)=>n+(c.charCodeAt(0)>255?12:7),4)
 g.tx=[0,-30,30,-55,55,-76,76].map(dx=>[b.x+dx,score(b.x+dx,y-8,tw,14)+Math.abs(dx)*.1]).sort((a,b)=>a[1]-b[1])[0][0]
 taken.push([g.tx,y-8,tw,14])
 }
 for(const p of points){
 const w=Array.from(p.name).reduce((n,c)=>n+(c.charCodeAt(0)>255?7.5:4.6),3),y=p.r+23
 p.ly=[y,-y+9].sort((a,b)=>score(p.x,p.y+a-5,w,10)-score(p.x,p.y+b-5,w,10))[0]
 taken.push([p.x,p.y+p.ly-5,w,10])
 }
}
const library=[model.goals]
const goals=()=>library[s], visibleGoals=()=>goals().map((g,i)=>({...g,i})).filter(g=>!g.hidden&&(!$('#proven').checked||g.state!=='待确认'))
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let graphGoals=[],proof=[],goalHeight=0
function switchLens(){
 $('#goalActions').hidden=!m;$('.toggle').hidden=!!m;$('#topicBar').hidden=!!m;$('#goalBar').hidden=!m
 $('#legend').innerHTML=m?'<span>● 提问依据</span><span><i class="stroke"></i>明确目标</span><span><i class="stroke faint"></i>推测目标</span>':topicLegend
}
const topicLegend=$('#legend').innerHTML
function placeGoals(){
 graphGoals=visibleGoals()
 const seen=new Set(graphGoals.flatMap(g=>g.ts))
 proof=[...seen].sort((a,b)=>a-b).map(n=>({n,targets:graphGoals.filter(g=>g.ts.includes(n))}))
 const total=graphGoals.length
 goalHeight=Math.max(460,proof.length*48,total*133)
 const dx=[28,-30,10,-12]
 graphGoals.forEach((g,i)=>{g.x=564+dx[i%4];g.y=goalHeight*(i+.5)/total})
 proof.forEach((p,i)=>{p.x=270+Math.sin(i*.92)*23;p.y=(i+.5)*goalHeight/proof.length})
 worldW=board.clientWidth;worldH=board.clientHeight
 ratio=Math.max(.15,Math.min(1.2,(worldW-62)/950,(worldH-122)/goalHeight))
 cam={x:(worldW-950*ratio)/2,y:(worldH-goalHeight*ratio)/2,z:ratio}
 $('#info').innerHTML='<b>想达成什么　/　'+graphGoals.length+' 项</b><br><small>由左侧提问查看依据，点右侧目标确认或修正</small>'
 const unused=D().turns.map((_,i)=>i+1).filter(n=>!seen.has(n))
 $('#unused').textContent=unused.length?'未归入目标的提问　'+unused.length+' 轮':'查看全部提问'
 $('#unused').onclick=()=>evidencePanel(unused.length?unused:D().turns.map((_,i)=>i+1))
 $('#restore').disabled=!goals().some(g=>g.hidden)
 goalDraw()
}
function cleanLabel(q){return atlasShort(title(q)||q,14)}
function goalDraw(){
 let l='',tags=''

 for(const p of proof){

 const label=cleanLabel(D().turns[p.n-1][0])
 for(const g of p.targets){


 const tentative=g.state==='待确认'
 const path='M'+p.x+' '+p.y+' C'+(p.x+135)+' '+p.y+' '+(g.x-155)+' '+g.y+' '+(g.x-26)+' '+g.y
 l+='<g data-aim="'+g.i+'" data-link="'+p.n+'" style="cursor:pointer"><path d="'+path+'" fill="none" stroke="transparent" stroke-width="10"/><path d="'+path+'" fill="none" '+(tentative?'stroke-dasharray="5 5"':'')+'/></g>'
 }
 tags+='<g role="button" tabindex="0" data-proof="'+p.n+'" transform="translate('+p.x+' '+p.y+')"><title>'+esc(label)+'</title><rect x="-258" y="-21" width="270" height="42" fill="transparent"/><text x="-245" y="5" class="note">'+String(p.n).padStart(2,'0')+'</text><text text-anchor="end" x="-24" y="5" style="font-size:14px">'+esc(label)+'</text><circle r="'+(p.targets.length>1?7:4.5)+'" fill="#262626"/></g>'
 }
 for(const g of graphGoals){
 const guess=g.state==='待确认'
 const long=Array.from(g.name),splitAt=long.length<=16?16:14,name1=long.slice(0,splitAt).join(''),name2=long.slice(splitAt).join('')
 tags+='<g role="button" tabindex="0" data-aim="'+g.i+'" transform="translate('+g.x+' '+g.y+')"><rect x="-30" y="-48" width="384" height="104" fill="transparent"/><path d="M-34 -4 L-26 0 L-34 4" fill="none" stroke="#666"/><circle r="19" fill="'+(guess?'white':'#222')+'" stroke="#222" stroke-width="1.6" '+(guess?'stroke-dasharray="4 4"':'')+'/>'+ (guess?'<text y="6" text-anchor="middle" style="font-size:18px">?</text>':'<circle r="6" fill="#fff"/>')+'<text x="38" y="-14" class="note">'+g.state+'　·　'+g.ts.length+' 轮依据'+(g.result?'　/　'+g.result:'')+'</text><text x="38" y="16" class="title" style="font-size:20px;letter-spacing:.2px">'+esc(name1)+(name2?'<tspan x="38" dy="25">'+esc(name2)+'</tspan>':'')+'</text></g>'
 }
 board.innerHTML='<g id="plane">'+l+tags+(!graphGoals.length?'<text x="475" y="200" text-anchor="middle">暂无目标，可自行填写或恢复已排除的目标</text>':'')+'</g>'
 transform();paint()
}
function records(ts){
 return ts.map(n=>{
  const row=recent.current.rows[n-1]
  if(!row)return ''
  const answer=String(row.full||row.a||'')
  return '<div class="turn"><small>第 '+n+' 轮 · 我</small><button class="locate" data-jump="'+n+'">定位原文 ↗</button><b>'+esc(row.q)+'</b>'+(answer?'<small>AI 回答</small><div>'+esc(answer.slice(0,260))+'</div>'+(answer.length>260?'<details><summary>展开余下回答</summary><div>'+esc(answer.slice(260))+'</div></details>':''):'')+'</div>'
 }).join('')
}
function drawer(name,body,left){
 side.innerHTML='<div class="row"><small>'+name+'</small><div class="sp"></div><button id="close" aria-label="关闭">✕</button></div>'+body
 side.hidden=false;side.scrollTop=0
 stopHover();paint()
}
function evidencePanel(ts){
 active=ts.length===1?{turn:ts[0]}:null
 const links=ts.length===1?graphGoals.filter(g=>g.ts.includes(ts[0])).map(g=>'<button class="pick" data-show="'+g.i+'">'+esc(g.name)+' ↗</button>').join(''):''
 drawer('会话依据 · '+ts.length+' 轮',records(ts)+links,false)
}
function aimPanel(i){
 const g=goals()[i];active={aim:i}
 drawer('目标　/　'+g.state,'<h2>'+esc(g.name)+'</h2><p>'+esc(g.why)+'</p>'+(g.result?'<b>'+g.result+'</b>':'')+'<div class="row">'+(g.state==='待确认'?'<button class="dark" data-yes="'+i+'">这是我的目标</button>':'')+'<button data-edit="'+i+'">修改</button><button data-hide="'+i+'">排除</button></div><hr><small>依据来自用户提问 · '+g.ts.length+' 轮</small>'+records(g.ts),true)
}
function editor(i){
 const g=goals()[i];active=null
 drawer('由你定义目标','<form><h2>'+(g?'修改目标':'补充目标')+'</h2><input id="title" maxlength="28" required placeholder="我想达成…" value="'+esc(g?.name||'')+'"><p>选择能支持这个目标的提问</p>'+D().turns.map(([q],j)=>'<label class="choice"><input type="checkbox" value="'+(j+1)+'" '+(g?.ts.includes(j+1)?'checked':'')+'>'+ (j+1)+'　'+esc(atlasShort(q,100))+'</label>').join('')+'<p id="warn"></p><button class="dark">保存目标</button></form>',false)
 side.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('#title').value.trim(),ts=[...side.querySelectorAll('input:checked')].map(el=>+el.value)
 if(!name||!ts.length){$('#warn').textContent='请填写目标并至少选择一轮提问。';return}
 goals()[i]={key:g?.key,name,ts,state:'我填写的',why:'你指定了这个目标和对应提问。'};model.storeGoal(goals()[i])
 update()
 }
}
$('#create').onclick=()=>editor(goals().length)
$('#restore').onclick=()=>{goals().forEach(g=>{if(g.hidden){g.hidden=false;model.storeGoal(g)}});update()}
$('#proven').onchange=()=>update()
function act(b){
 const t=b.dataset
 if(t.show!=null)aimPanel(+t.show)
 if(t.yes!=null){goals()[+t.yes].state='我已确认';model.storeGoal(goals()[+t.yes]);update()}
 if(t.hide!=null){goals()[+t.hide].hidden=true;model.storeGoal(goals()[+t.hide]);update()}
 if(t.edit!=null)editor(+t.edit)
}

// Keep node identity during focus changes. Geometry changes only on layout or drag.
function arc(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,bend=Math.min(.135,38/(Math.hypot(dx,dy)||1))
 return 'M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2-dy*bend)+' '+((a.y+b.y)/2+dx*bend)+' '+b.x+' '+b.y
}
function render(){
 if(m)return goalDraw()
 captions()
 let zones='',lines='',dots='',labels=''
 for(const g of groups){
  const b=bounds(g)
  zones+='<path data-zone="'+g.k+'" fill="#f5f6f6" stroke="#e6e8e8" d="'+outline(g)+'"/>'
  labels+='<g data-g="'+g.k+'" tabindex="0" role="button" transform="translate('+g.tx+' '+(b.y-b.h+22)+')"><text text-anchor="middle" class="title">'+esc(g.name)+'</text></g>'
 }
 for(const e of edges){
  const path=arc(...pair(e.a,e.b))
  lines+='<g data-edge="'+e.i+'" class="'+(e.bridge?'bridge':e.inner?'':'extra')+'"><title>'+esc(e.why)+'</title><path d="'+path+'" fill="none" stroke="transparent" stroke-width="13"/><path d="'+path+'"/></g>'
 }
 for(const p of points){
  const n=String(p.ts[0]).padStart(2,'0')
  dots+='<g role="button" tabindex="0" aria-label="'+esc(p.name)+'" data-node="'+p.i+'" transform="translate('+p.x+' '+p.y+')">'+
   '<title>'+esc(D().details?.[p.i]||p.name)+' · 第 '+p.ts.join('、')+' 轮</title><rect x="-22" y="-23" width="44" height="46" fill="transparent"/>'+
   '<circle class="ring" r="'+(p.r+4)+'"/><circle r="'+p.r+'" fill="'+(p.hub?'#242729':'white')+'" stroke="#353a3c" stroke-width="1.3"/>'+
   '<text class="label" y="'+p.ly+'" font-weight="'+(p.hub?600:400)+'">'+esc(p.name)+'</text>'+
   (p.hub?'<text class="index" y="3.5">'+n+'</text>':'')+'</g>'
 }
 board.innerHTML='<g id="plane">'+zones+lines+dots+labels+'</g>'
 transform();paint()
}
const search=$('#search')
let aimHover=null,focusTimer,pendingFocus
function stopHover(){
 clearTimeout(focusTimer);pendingFocus=null;hover=-1;aimHover=null
}
function requestFocus(n,aim){
 const key=n+':'+aim
 if(key===pendingFocus)return
 pendingFocus=key
 clearTimeout(focusTimer)
 if(n===hover&&aim===aimHover)return
 const delay=n<0&&aim==null?145:hover>=0||aimHover!=null?20:75
 focusTimer=setTimeout(()=>{hover=n;aimHover=aim;paint()},delay)
}
function paint(){
 const q=search.value.trim().toLowerCase()
 const found=t=>String(t).toLowerCase().includes(q)
 const mark=(el,on,dim)=>{
  el.classList.toggle('hot',!!on);el.classList.toggle('dim',!!dim)
 }
 let count=0
 if(m){
  const goal=aimHover??(hover<0&&!q?active?.aim:null)
  const turn=hover>=0?hover:aimHover==null&&!q?active?.turn:null
  const turns=new Set(),aims=new Set()
  const filtering=turn!=null||goal!=null||!!q
  for(const p of proof){
   const rowHit=turn!=null?p.n===turn:goal==null&&q&&found(D().turns[p.n-1][0])
   if(rowHit)turns.add(p.n)
   for(const g of p.targets){
    if(rowHit||goal===g.i||(goal==null&&turn==null&&q&&found(g.name))){
     aims.add(g.i);turns.add(p.n)
    }
   }
  }
  count=turns.size+aims.size
  for(const el of board.querySelectorAll('[data-proof],[data-aim]')){
   const d=el.dataset
   const on=d.link!=null?turns.has(+d.link)&&aims.has(+d.aim):d.aim!=null?aims.has(+d.aim):turns.has(+d.proof)
   mark(el,on,filtering&&!on)
  }
 }else{
  const matches=q?points.filter(p=>found(p.name)||found(groups[p.g].name)||p.ts.some(n=>found(D().turns[n-1][0]))).map(p=>p.i):[]
  count=matches.length
  const ids=new Set(hover>=0?[hover]:q?matches:active?.ids||matches)
  const adjacent=new Set(ids),filtering=!!ids.size
  for(const el of board.querySelectorAll('[data-edge]')){
   const e=edges[+el.dataset.edge],direct=ids.has(e.a)||ids.has(e.b)
   if(direct){adjacent.add(e.a);adjacent.add(e.b)}
   const hide=!e.bridge&&!e.inner&&!direct&&!$('#all').checked
   el.classList.toggle('off',hide);mark(el,direct,!hide&&filtering&&!direct)
  }
  const litGroups=new Set([...adjacent].map(i=>points[i].g))
  for(const el of board.querySelectorAll('[data-node]')){
   const i=+el.dataset.node
   mark(el,ids.has(i),filtering&&!adjacent.has(i))
   el.classList.toggle('single',ids.size===1&&ids.has(i))
  }
  for(const el of board.querySelectorAll('[data-zone],[data-g]')){
   const on=litGroups.has(+(el.dataset.zone??el.dataset.g))
   mark(el,on,filtering&&!on)
  }
 }
 $('#matches').textContent=q?(count?count+' 项':'无匹配'):''
}
search.oninput=()=>{stopHover();paint()}































function transform(){
 if(!m){
  board.classList.toggle('far',cam.z<.66)
  board.style.setProperty('--group-size',Math.max(16,Math.min(43,13/cam.z))+'px')
  board.style.setProperty('--node-size',Math.max(14,Math.min(17,11/cam.z))+'px')
  board.style.setProperty('--readable',Math.min(56,13/cam.z)+'px')
 }
 $('#plane').setAttribute('transform','translate('+cam.x+' '+cam.y+') scale('+cam.z+')')
 $('#zoom').textContent=Math.round(cam.z/ratio*100)+'%'
}
function zoom(f,x=worldW/2,y=worldH/2){
 const z=Math.max(.4*ratio,Math.min(Math.max(2.5,3*ratio),cam.z*f))
 cam={x:x+(cam.x-x)*z/cam.z,y:y+(cam.y-y)*z/cam.z,z};transform()
}
function bar(){
 $('#topicBar').hidden=!D().ideas.length
 if(!D().ideas.length)return
 $('#counter').textContent=(ins+1)+' / '+D().ideas.length
 $('#question').textContent=D().ideas[ins][2]+'  ↗'
 $('#source').textContent='第 '+D().ideas[ins].slice(0,2).map(i=>points[i].ts[0]).sort((a,b)=>a-b).join('、')+' 轮'
}
function show(type,i){
 const g=groups[i],p=points[i],e=edges[i],tip=D().ideas[i]
 let title,ids,kicker,desc='',actions=''
 const pick=(t,n,label)=>'<button class="pick" data-action="'+t+'" data-id="'+n+'">'+esc(label)+'</button>'
 if(type==='idea'){
 title=tip[2];ids=tip.slice(0,2);kicker='值得记录 · '+(i+1)+' / '+D().ideas.length
 desc='<p>'+esc(tip[3])+'</p><b class="accent">可以试试</b><p>'+esc(tip[4])+'</p>'
 }else if(type==='node'){
 title=D().details?.[i]||p.name;ids=[i];kicker=groups[p.g].name+'　/　讨论'
 for(const l of edges.filter(l=>[l.a,l.b].includes(i)).sort((a,b)=>b.w-a.w)){
 const other=points[l.a===i?l.b:l.a]
 actions+=pick('edge',l.i,(l.bridge?'↗ ':'')+other.name)
 }
 }else if(type==='group'){
 title=g.name;ids=g.members.map(n=>n.i);kicker=(m?'目标':'话题')+'　/　'+g.rounds.length+' 轮'
 }else{
 title=points[e.a].name+' × '+points[e.b].name;ids=[e.a,e.b]
 kicker=e.bridge?'关键联系':e.cross?'跨组关联':'组内关联';desc='<p>'+esc(e.why)+'</p>'
 }
 if(type!=='node')actions=ids.map(n=>pick('node',n,points[n].name)).join('')
 const ts=[...new Set(ids.flatMap(id=>points[id].ts))].sort((a,b)=>a-b)
 active={type,i,ids};stopHover()
 side.innerHTML='<div class="row"><small>'+esc(kicker)+'</small><div class="sp"></div><button id="close" aria-label="关闭">✕</button></div><h2>'+esc(title)+'</h2>'+desc+actions+'<hr><small>对话原文　/　'+ts.length+' 轮</small>'+records(ts)
 side.hidden=false;side.scrollTop=0
 paint()


}
function closeSide(){side.hidden=true;active=null;stopHover();paint()}
function update(){
 active=null;side.hidden=true;stopHover()
 switchLens()

 if(m)return placeGoals()
 assemble();place();fit();render();bar()
 $('#info').innerHTML='<b>'+D().turns.length+' 轮　/　'+D().sets[0].length+' 个'+(m?'目标':'话题')+'</b><br><small>'+bridges.length+' 条关键联系　·　点击连线查看依据</small>'

}
$('#all').onchange=paint
$('#reset').onclick=()=>{search.value='';update()}
$('#plus').onclick=()=>zoom(1.2)
$('#minus').onclick=()=>zoom(.83)
$('#question').onclick=()=>show('idea',ins)
for(const [key,dir] of [['prev',-1],['next',1]])$('#'+key).onclick=()=>{ins=(D().ideas.length+ins+dir)%D().ideas.length;bar();show('idea',ins)}
side.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.jump){const {byTurn,jump}=recent.current;jump(byTurn[+b.dataset.jump-1],true)}else if(b.id==='close')closeSide();else if(m)act(b);else show(b.dataset.action,+b.dataset.id)}
function target(e){return e.target.closest('[data-node],[data-edge],[data-g],[data-aim],[data-proof]')?.dataset||{}}
function click(t){if(t.aim!=null)return aimPanel(+t.aim);if(t.proof!=null)return evidencePanel([+t.proof]);if(t.node!=null)show('node',+t.node);else if(t.g!=null)show('group',+t.g);else if(t.edge!=null)show('edge',+t.edge);else closeSide()}
board.onpointerdown=e=>{
 if(e.button)return
 const t=target(e),p=m?null:points[t.node]
 pendingFocus=null;clearTimeout(focusTimer)
 drag={t,x:e.clientX,y:e.clientY,p:p&&{...p},cam:{...cam}}
 board.setPointerCapture(e.pointerId)
}
board.onpointermove=e=>{
 if(!drag){
 const t=target(e)
 requestFocus(Number((m?t.proof:t.node)??-1),m&&t.aim!=null?+t.aim:null)

 return
 }
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 if(drag.p){
 const n=points[drag.t.node]
 n.x=drag.p.x+dx/cam.z;n.y=drag.p.y+dy/cam.z;render()
 }else{cam.x=drag.cam.x+dx;cam.y=drag.cam.y+dy;transform()}
}
board.onpointerup=()=>{const prev=drag;drag=null;if(prev&&!prev.moved)click(prev.t)}
board.onpointercancel=()=>drag=null
board.onpointerleave=()=>{if(!drag)requestFocus(-1,null)}
board.onwheel=e=>{e.preventDefault();const r=board.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0014),e.clientX-r.left,e.clientY-r.top)}
board.onkeydown=e=>{if(e.key==='Enter')click(target(e))}

 const pages=Math.ceil(model.items.length/limit)
 $('#pages').hidden=!!m||pages<2
 function turnPage(delta){
  search.value='';  page=Math.max(0,Math.min(pages-1,page+delta));ins=0;chunk()
  $('#page').textContent=(page+1)+' / '+pages
  $('#earlier').disabled=page===0;$('#later').disabled=page===pages-1
  update()
 }
 $('#earlier').onclick=()=>turnPage(-1)
 $('#later').onclick=()=>turnPage(1)
 const onKey=e=>{
  if(e.key==='Escape'&&root.activeElement===search&&search.value){e.preventDefault();e.stopImmediatePropagation();search.value='';search.oninput();return}
  if(e.key==='Escape'&&!side.hidden&&!e.isComposing){e.stopImmediatePropagation();closeSide()}
 }
 window.addEventListener('keydown',onKey,true)
 let frame
 const resize=new ResizeObserver(()=>{
  if(board.clientWidth===worldW&&board.clientHeight===worldH)return
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{if(m)placeGoals();else{fit();render()}})
 })
 turnPage(0)
 resize.observe(board)
 return ()=>{stopHover();window.removeEventListener('keydown',onKey,true);resize.disconnect();cancelAnimationFrame(frame);root.replaceChildren()}
}

// Time panorama. Store only turn membership, never copies of conversation text.
const tfOrder=(a,b)=>a[0]-b[0]
function tfRange(ts){
 const runs=[]
 for(const t of ts){
  if(runs.length&&runs.at(-1)[1]===t)runs.at(-1)[1]++
  else runs.push([t+1,t+1])
 }
 return runs.map(([a,b])=>a===b?a:a+'–'+b).join('、')
}
function tfExtract(text,limit=42){
 const clean=text.replace(/^\s*(?:#+|[-*>])+\s*/gm,'').replace(/[*_]/g,'').trim()
 const line=clean.match(/(?:结论|总结|建议|最终结果)[：:]\s*([^\n。]+)/)?.[1]||
  clean.split(/[\n。！？]/).find(l=>l.trim().length>=6)||clean
 return line.length>limit?line.slice(0,limit)+'…':line
}
function tfGroups(rows,g){
 const {units}=discussions(rows,g),groups=[]
 for(const u of units){
  const ts=u.turns.map(t=>t.turn),prev=groups.at(-1),q=rows[ts[0]].q
  const n=g[u.first],before=prev&&g[prev.end]
  const prevText=before?rows[before.turn].q+" "+rows[before.turn].a.slice(0,360):""
  const overlap=[...terms(q)].filter(([w])=>!/^(@|这个|可以|一个|如何|需要|为什么|想要|还有|能够|是不是)/.test(w)&&prevText.toLowerCase().includes(w)).length
  const follow=/^(那|这种|这样|它|这|能否|还有|能不能|再|是否|有没有|在哪|如果|我说|具体|还是|帮我|说清|把|卸载|打开|等下|对了|试了|继续|简单|跟|和|用|与|然后|比如|可不可以|能看|换成|补充|不希望|只有|说简单|再次|解释刚|结果能|试过|找不到|设置后|调整后|核实|重新插|几个步骤|给一个|文件怎么|卸载后)/.test(q)&&q.length<54
  const related=before&&(n.tags.some(tag=>before.tags.includes(tag))||
    nouns(q).some(k=>k.length>=2&&rows[before.turn].q.includes(k)))
  if(prev&&prev.ts.length+ts.length<=5&&!/^(另外|回到|换个|新问题|另一个)/.test(q)&&
   (related||overlap>=2||follow&&prev.ts.length<4||(/^(那|这个|具体|简单点|简单回答|也就是|怎么打开|还是|再试|然后呢)/.test(q)&&q.length<45))){
   prev.ts.push(...ts)
   if((related||overlap>=2)&&prev.as.at(-1).length+ts.length<=4)prev.as.at(-1).push(...ts)
   else prev.as.push(ts.slice())
   prev.end=u.first
  }else groups.push({ts:ts.slice(),as:[ts.slice()],end:u.first})
 }
 return groups.map(({ts,as})=>({ts,as}))
}
function tfPortion(group,ts){
 const as=group.as.map(a=>a.filter(t=>ts.includes(t))).filter(a=>a.length)
 return {ts,as}
}
function tfEdit(groups,i,j,turn,answer,target){
 const src=groups[i],dest=groups[j]
 if(answer!=null){
  if(i!==j||target==null||target===answer)return
  const as=src.as.filter(a=>a!==answer&&a!==target)
  as.push([...answer,...target].sort((a,b)=>a-b))
  return groups.map(group=>group===src?{...src,as:as.sort(tfOrder)}:group)
 }
 if(i===j||(!dest&&(turn==null||src.ts.length===1)))return
 const part=turn==null?src.ts:[turn],left=src.ts.filter(t=>!part.includes(t))
 const result=groups.filter(group=>group!==src&&group!==dest)
 if(left.length)result.push(tfPortion(src,left))
 const ts=[...part,...(dest?.ts||[])].sort((a,b)=>a-b)
 result.push({ts,as:[ts]})
 return result.sort((a,b)=>a.ts[0]-b.ts[0])
}
const tfBoardCss='.tf2 .tf-time button{display:block;width:100%;border-radius:0;padding:0 14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tf2 .tf-time .tf-h{height:82px;cursor:grab;white-space:normal}.tf-time .tf-h strong{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:20px;font-size:14px;overflow-wrap:anywhere}.tf-time small{display:block;opacity:.72;font-size:12px;margin-bottom:4px}.tf-time .tf-h i,.tf-time .tf-line i{float:right;font-style:normal;opacity:.75}.tf-time .tf-box{position:absolute;overflow:hidden;border-radius:12px;box-shadow:0 1px 4px #00000009,inset 0 0 0 1px #8885}.tf2 .tf-time .tf-line{height:42px;border-top:1px solid #8885;font-size:13px}.tf-time .tf-line span{display:inline-block;min-width:50px;opacity:.72;font-size:12px}.tf-time .tf-box[data-hit]{outline:2px solid currentColor;outline-offset:3px}.tf-time .tf-box[data-hit][data-mine]{outline-color:#888}.tf2 .tf-time button:hover{background:#8882}.tf-time .tf-line[data-turn]{cursor:grab}.tf-time .tf-line[data-match]{background:#8883}'
function TimeBoard({rows,g,byTurn,active,jump,cache}){
 const ref=useRef(null),drag=useRef(null),hint=useRef(null),block=useRef(false)
 const [reading,read]=useState(null),[msg,tell]=useState('')
 const [revision,refresh]=useState(0)
 const auto=useMemo(()=>tfGroups(rows,g),[rows,g])
 const mem=cache.current
 const groups=useMemo(()=>{
  if(!mem.custom)return auto
  const last=mem.custom.reduce((sum,x)=>sum+x.ts.length,0)
  if(last>rows.length||mem.keys.some((q,i)=>rows[i]?.q!==q))return auto
  return mem.custom.concat(auto.filter(x=>x.ts.at(-1)>=last).map(x=>tfPortion(x,x.ts.filter(t=>t>=last))))
 },[auto,revision])
 const [open,setOpen]=useState(()=>{
  const selected=groups.find(x=>x.ts.includes(g[active]?.turn))||groups[0]
  return new Set(selected.ts)
 })
 const [closed,close]=useState(new Set())
 const isOpen=x=>open.has(x.ts[0])
 const visible=a=>isOpen(groups[owner[a[0]]])!==closed.has(a.join())
 const [focus,setFocus]=useState(()=>g[active].turn)
 useEffect(()=>{
  if(mem.custom&&groups===auto){
   mem.custom=null;mem.undo=[];mem.redo=[];read(null);setOpen(new Set());close(new Set())
   tell('会话历史已变化，已按当前轮次重新分组')
  }
 },[groups,auto])
 function commit(next,ts,reason,history=false){
  if(!next)return
  if(!history){mem.undo.push(groups);if(mem.undo.length>40)mem.undo.shift();mem.redo=[]}
  mem.custom=next;mem.keys=rows.map(r=>r.q)
  setOpen(new Set(ts));close(new Set());read(null);tell(reason);refresh(n=>n+1)
 }
 function restore(redo){
  const from=redo?mem.redo:mem.undo,to=redo?mem.undo:mem.redo
  if(!from.length)return
  to.push(groups)
  const prev=from.pop(),len=prev.reduce((s,x)=>s+x.ts.length,0)
  commit(prev.concat(groups.filter(x=>x.ts.at(-1)>=len).map(x=>tfPortion(x,x.ts.filter(t=>t>=len)))),[...open],redo?'已重做':'已撤销',true)
 }
 const owner=[],positions=[]
 let height=24
 groups.forEach((x,i)=>{
  x.ts.forEach(t=>owner[t]=i)
  const y=height
  let ay=y
  const answers=x.as.map(a=>{
   const top=ay
   ay+=82+12+(visible(a)?42*(a.length+(a.length>1||x.as.length>1?1:0)):0)
   return top
  })
  positions.push({y,answers})
  height=Math.max(ay-12,y+82+(isOpen(x)?42*x.ts.length:0))+32
 })
 const board=useCanvas(true,ref,'timeline',{out:[{key:'time'}]},[{x:0,y:0}],0,{width:950,height,top:positions[owner[focus]??0].y})
 const {camera}=board
 const [anchor,moveTo]=useState(null)
 useEffect(()=>{if(anchor!=null){board.center();moveTo(null)}},[anchor])
 useEffect(()=>{
  const key=e=>{
   if(e.key==='Escape'&&reading!=null){e.stopImmediatePropagation();read(null)}
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&ref.current?.closest('section')?.contains(e.target)){
    e.preventDefault();e.stopPropagation();restore(e.shiftKey)
   }
  }
  document.addEventListener('keydown',key,true)
  return ()=>document.removeEventListener('keydown',key,true)
 })
 function start(e,i,answer,turn){
  if(e.button||board.hand||drag.current)return
  e.stopPropagation();block.current=false
  drag.current={i,answer,turn,x:e.clientX,y:e.clientY,id:e.pointerId}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
  d.moved=true;block.current=true
  d.hit?.removeAttribute('data-hit')
  const el=document.elementFromPoint(e.clientX,e.clientY),inside=ref.current.contains(el)
  const box=inside&&el?.closest('[data-group]')
  d.j=box?+box.dataset.group:-1
  d.onto=box?groups[d.j].as[+box.dataset.ai]:null
  const good=d.answer?d.i===d.j&&d.onto&&d.onto!==d.answer:box&&d.i!==d.j&&box.hasAttribute('data-mine')
  d.split=inside&&!box&&d.turn!=null&&groups[d.i].ts.length>1
  d.hit=good?box:null
  d.hit?.setAttribute('data-hit','')
  Object.assign(hint.current.style,{display:'block',left:Math.min(innerWidth-218,e.clientX+15)+'px',top:e.clientY+10+'px'})
  hint.current.textContent=good?(d.answer?'松开合并回答摘要':'松开合并问答'):d.split?'松开拆出第 '+(d.turn+1)+' 轮':d.answer?'拖到同组另一张回答卡':'拖到另一张提问卡'
 }
 function end(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null;hint.current.style.display='none';d.hit?.removeAttribute('data-hit')
  if(e.type!=='pointerup'||!d.moved||!(d.hit||d.split))return
  const next=tfEdit(groups,d.i,d.j,d.turn,d.answer,d.onto)
  if(!next)return
  const t=d.turn??groups[d.i].ts[0],group=next.find(x=>x.ts.includes(t))
  commit(next,group.ts,d.split?'已拆出一轮':d.answer?'已合并回答摘要':'已合并问答')
  setFocus(t);moveTo(t)
 }

 function card(i,a,top){
  const x=groups[i],mine=!a,ts=a||x.ts,expanded=mine?isOpen(x):visible(a)
  const label=mine?'我　'+(i+1):ts.length>1?'AI · 合并摘要':'AI'
  const raw=ts.map(t=>mine?rows[t].q:rows[t].a).filter(Boolean)
  const text=[...new Set(raw.map(q=>tfExtract(q,ts.length>1?Math.max(12,Math.floor((mine?40:52)/ts.length)):52)))].join('；')||'暂无回答'
  function toggle(){
   if(block.current)return
   if(mine){
    const next=new Set(open),except=new Set(closed)
    for(const t of ts)expanded?next.delete(t):next.add(t)
    x.as.forEach(b=>except.delete(b.join()))
    setOpen(next);close(except)
   }else{
    const next=new Set(closed),key=a.join()
    if(next.has(key))next.delete(key);else next.add(key)
    close(next)
   }
  }
  const canDrag=mine||x.as.length>1
  return h('div',{key:(mine?'q':'a')+ts.join(),className:'tf-box','data-group':i,'data-mine':mine?'':undefined,'data-ai':mine?undefined:x.as.indexOf(a),
   style:{top,left:mine?78:478,width:mine?356:452,background:mine?'#292b2c':palette.bg,color:mine?'#fff':palette.fg}},
   h('button',{className:'tf-h',title:text,'aria-expanded':expanded,onClick:toggle,onPointerDown:e=>start(e,i,a),style:{cursor:canDrag?'grab':'pointer'}},
    h('small',null,h('i',null,expanded?'−':'+'),canDrag?'⠿　':'',label,'　·　第 '+tfRange(ts)+' 轮'),h('strong',null,text)),
   expanded&&ts.map(t=>h('button',{key:t,className:'tf-line','data-pair':t,'data-turn':mine&&ts.length>1?t:undefined,
    title:mine?'点击定位原文 · 拖到空白处拆分\n'+rows[t].q:'阅读完整回答',
    onPointerDown:mine&&ts.length>1?e=>start(e,i,null,t):undefined,
    onPointerEnter:()=>ref.current.querySelectorAll('[data-pair="'+t+'"]').forEach(el=>el.setAttribute('data-match','')),
    onPointerLeave:()=>ref.current?.querySelectorAll('[data-match]').forEach(el=>el.removeAttribute('data-match')),
    onClick:()=>{if(!block.current)mine?jump(byTurn[t],true):read(t)}},
    h('i',null,mine?'↗':'全文 ↗'),h('span',null,(mine?'我 ':'AI ')+(t+1)),mine?rows[t].q:tfExtract(rows[t].a,70)||'暂无回答')),
   expanded&&!mine&&(a.length>1||x.as.length>1)&&h('button',{className:'tf-line',style:{fontSize:12,color:palette.muted},onClick:()=>{
    const as=a.length>1?x.as.flatMap(b=>b===a?a.map(t=>[t]):[b]).sort(tfOrder):[x.ts.slice()]
    commit(groups.map(y=>y===x?{...x,as}:y),x.ts,a.length>1?'已分开回答摘要':'已合并本组摘要')
   }},a.length>1?'分开摘要':'合并本组摘要'))
 }
 const paths=[],cards=[],seen=new Set()
 function line(d,dashed=false){
  paths.push(h('path',{key:paths.length,d,fill:'none',stroke:'currentColor',opacity:.42,strokeWidth:1,strokeDasharray:dashed?'4 4':undefined}))
 }
 line('M52 65 V'+(positions.at(-1).y+41))
 groups.forEach((x,i)=>{
  const {y,answers}=positions[i],cy=y+41
  line('M52 '+cy+' H78 M434 '+cy+' H456 V'+(answers.at(-1)+41))
  paths.push(h('circle',{key:paths.length,cx:52,cy,r:5,fill:'currentColor'}))
  cards.push(card(i,null,y))
  x.as.forEach((a,j)=>{line('M456 '+(answers[j]+41)+' H478');cards.push(card(i,a,answers[j]))})
 })
 for(const n of g)for(const k of [n.parent,...n.refs]){
  if(k<0||!g[k])continue
  const a=owner[g[k].turn],b=owner[n.turn],key=a+':'+b
  if(a===b||seen.has(key)||(k===n.parent&&Math.abs(a-b)===1))continue
  seen.add(key)
  const lane=10+(seen.size%3)*10
  line('M52 '+(positions[a].y+41)+' H'+lane+' V'+(positions[b].y+41)+' H52',true)
 }
 const btn=(text,onClick,disabled=false)=>h('button',{className:'tf-action',onClick,disabled,style:{opacity:disabled ? .38 : 1}},text)
 const pan=board.events
 return h('div',{style:{display:'flex',flexDirection:'column',minHeight:0,flex:1,position:'relative'}},
  h('style',null,tfBoardCss),
  h('div',{className:'tf-bar',style:{flexWrap:'wrap',borderTop:'1px solid '+palette.border,fontSize:12}},
   h('span',{style:{color:palette.muted}},groups.length+' 组　'+(msg||'拖提问卡合并 · 拖出单轮拆分 · 同组回答可合并')),
   h('span',{style:{flex:1}}),btn('撤销',()=>restore(false),!mem.undo.length),btn('重做',()=>restore(true),!mem.redo.length),
   btn('全部展开',()=>{setOpen(new Set(rows.map((_,i)=>i)));close(new Set())}),
   btn('收起',()=>{setOpen(new Set());close(new Set())}),
   btn('−',()=>board.zoom(.8)),btn(Math.round(camera.z*100)+'%',()=>board.zoom(1/camera.z)),btn('+',()=>board.zoom(1.25)),
   btn('适应画布',()=>board.center(true)),btn('回到当前',()=>board.center())),
  h('div',{ref,className:'tf-time',...pan,
   onPointerDownCapture:()=>{block.current=false},onPointerDown:e=>{block.current=false;if(!e.target.closest('button')||board.hand||e.button===1)pan.onPointerDown(e)},
   onPointerMove:e=>drag.current?move(e):pan.onPointerMove(e),
   onPointerUp:e=>drag.current?end(e):pan.onPointerUp(e),
   onPointerCancel:e=>{end(e);pan.onPointerCancel(e)},onLostPointerCapture:e=>{end(e);pan.onLostPointerCapture(e)},
   onClickCapture:e=>{if(block.current&&e.detail){block.current=false;e.stopPropagation()}},
   style:{position:'relative',overflow:'hidden',flex:1,touchAction:'none',userSelect:'none',cursor:'grab',borderTop:'1px solid '+palette.border,backgroundImage:'radial-gradient(circle,#8884 1px,transparent 1px)',backgroundSize:'19px 19px',backgroundPosition:camera.x+'px '+camera.y+'px'}},
   h('div',{style:{position:'absolute',width:950,height,transformOrigin:'0 0',transform:'translate('+camera.x+'px,'+camera.y+'px) scale('+camera.z+')'}},
    h('svg',{width:950,height,style:{position:'absolute',pointerEvents:'none'}},...paths),...cards)),
  h('div',{ref:hint,style:{position:'fixed',display:'none',pointerEvents:'none',background:'#292b2c',color:'white',borderRadius:8,padding:'7px 12px'}}),
  reading!=null&&rows[reading]&&h('aside',{'data-tf-reader':'',style:{position:'absolute',right:0,top:0,bottom:0,width:'min(520px,95%)',background:palette.bg,boxShadow:'-6px 0 24px #0001',borderLeft:'1px solid '+palette.border,display:'flex',flexDirection:'column'}},
   h('div',{className:'tf-bar'},h('strong',{style:{flex:1}},'第 '+(reading+1)+' 轮'),btn('上一轮',()=>read(reading-1),!reading),btn('下一轮',()=>read(reading+1),reading>=rows.length-1),btn('定位原文',()=>jump(byTurn[reading],true)),btn('×',()=>read(null))),
   h('div',{key:reading,style:{overflow:'auto',overscrollBehavior:'contain',padding:'8px 22px 28px',lineHeight:1.85,whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:14}},
    h('strong',null,rows[reading].q),h('hr',{style:{border:0,borderTop:'1px solid '+palette.border,margin:'18px 0'}}),rows[reading].full||'暂无回答')))
}

// Personal excerpts: anchor DOM ranges without modifying DSH's message tree.
// Occurrences remain independent even when their highlighted ranges coincide.
const excerptHost='[data-slot="main.conversation"],[data-slot="conversation.view"],[data-slot="conversation"]'
const excerptBlock='[data-chat-flow-kind]'
function excerptPoint(node){
 const element=node?.nodeType===1?node:node?.parentElement
 const block=element?.closest(excerptBlock)
 if(!block?.closest(excerptHost)||element.closest('button,textarea,input,[contenteditable=true],.tf2'))return null
 return block
}
function excerptKey(el){
 return el.dataset.chatFlowKey||el.dataset.chatNodeKey||el.dataset.chatAnchorKey||''
}
function captureExcerpt(){
 const selection=window.getSelection()
 if(!selection?.rangeCount||selection.isCollapsed)return
 const r=selection.getRangeAt(0)
 const el=excerptPoint(r.startContainer)
 if(!el||el!==excerptPoint(r.endContainer)||!excerptKey(el))return
 const text=r.toString()
 if(!text.trim())return
 const prefix=document.createRange()
 prefix.selectNodeContents(el);prefix.setEnd(r.startContainer,r.startOffset)
 const offset=prefix.toString().length
 const rects=Array.from(r.getClientRects()).filter(x=>x.width&&x.height)
 const rect=rects[0]
 if(!rect||rect.bottom<0||rect.top>innerHeight)return
 const turn=Number(el.dataset.chatTurn)||0
 return {key:excerptKey(el),turn,offset,text,quote:selection.toString().trim()||text.trim(),
  role:['user','steering'].includes(el.dataset.chatFlowKind)?'我':'AI',
  x:Math.min(innerWidth-180,Math.max(6,rect.left+rect.width/2-80)),
  y:rect.top>54?rect.top-46:Math.min(innerHeight-42,rects.at(-1).bottom+6)}
}
function excerptRange(el,item){
 if(!el)return
 const content=el.textContent
 let start=item.offset
 if(!content.startsWith(item.text,start)){
  start=content.indexOf(item.text)
  if(start<0||start!==content.lastIndexOf(item.text))return
 }
 const end=start+item.text.length,walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 let offset=0,r
 for(let node=walk.nextNode();node;node=walk.nextNode()){
  const next=offset+node.length
  if(!r&&start<next){
   r=document.createRange()
   r.setStart(node,start-offset)
  }
  if(r&&end<=next){r.setEnd(node,end-offset);return r}
  offset=next
 }
}
function useExcerpts(id,mode,setMode){
 const key='thoughtflow:excerpts:v1:'+id
 const [items,setItems]=useState(()=>{
  try{
   const stored=JSON.parse(localStorage.getItem(key)||'[]')
   return Array.isArray(stored)?stored.filter(x=>x&&typeof x.text==='string'&&x.text&&typeof x.quote==='string'&&typeof x.key==='string'&&typeof x.note==='string'&&Number.isInteger(x.turn)&&Number.isInteger(x.offset)):[]
  }catch{return []}
 })
 const [selection,setSelection]=useState(null),[draft,edit]=useState(null)
 const [hint,message]=useState(''),[removed,undo]=useState(null)
 const [target,choose]=useState(null),timer=useRef(null),panel=useRef(null)
 const closeDraft=()=>{edit(null);choose(null)}
 const say=t=>{clearTimeout(timer.current);message(t);timer.current=setTimeout(()=>message(''),3400)}
 function persist(next){
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{say('本地保存失败，请检查可用空间或浏览器权限');return false}
  setItems(next);return true
 }
 const ordered=items.slice().sort((a,b)=>a.turn-b.turn||(a.role===b.role?a.offset-b.offset:a.role==='我'?-1:1))
 useEffect(()=>{
  let frame=0,down=false
  const update=()=>{
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>{if(!down)setSelection(mode===2?null:captureExcerpt()||null)})
  }
  const press=e=>{
   if(e.target.closest?.('[data-tf-selection]'))return
   down=true;setSelection(null)
  }
  const release=()=>{down=false;update()}
  const hide=()=>setSelection(null)
  document.addEventListener('selectionchange',update)
  document.addEventListener('pointerdown',press,true)
  document.addEventListener('pointerup',release,true)
  document.addEventListener('pointercancel',release,true)
  document.addEventListener('scroll',hide,true)
  window.addEventListener('resize',hide)
  return ()=>{
   cancelAnimationFrame(frame)
   document.removeEventListener('selectionchange',update)
   document.removeEventListener('pointerdown',press,true)
   document.removeEventListener('pointerup',release,true)
   document.removeEventListener('pointercancel',release,true)
   document.removeEventListener('scroll',hide,true)
   window.removeEventListener('resize',hide)
  }
 },[mode])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 useEffect(()=>{
  if(!CSS.highlights||typeof Highlight==='undefined'||!items.length)return
  let frame=0
  const byKey=new Map()
  for(const item of items){
   if(!byKey.has(item.key))byKey.set(item.key,[])
   byKey.get(item.key).push(item)
  }
  const refresh=()=>{
   frame=0
   const light=new Highlight(),strong=new Highlight()
   for(const block of document.querySelectorAll(excerptBlock)){
    if(!block.closest(excerptHost))continue
    for(const item of byKey.get(excerptKey(block))||[]){
     const range=excerptRange(block,item)
     if(range)(target===item.id?strong:light).add(range)
    }
   }
   CSS.highlights.set('tf-excerpt',light);CSS.highlights.set('tf-selected',strong)
  }
  refresh()
  const watcher=new MutationObserver(records=>{
   if(!frame&&records.some(r=>!(r.target.parentElement?.closest('.tf2')||r.target.closest?.('.tf2'))))frame=requestAnimationFrame(refresh)
  })
  watcher.observe(document.body,{subtree:true,childList:true,characterData:true})
  return ()=>{watcher.disconnect();cancelAnimationFrame(frame);CSS.highlights.delete('tf-excerpt');CSS.highlights.delete('tf-selected')}
 },[items,target])
 useEffect(()=>{
  if(mode!==3)return
  const el=panel.current?.querySelector('[data-editing], [data-recent]')
  if(el)el.scrollIntoView({block:'nearest'})
 },[mode,draft?.id,items])
 function add(withNote){
  const {x,y,...picked}=selection
  const item={...picked,id:crypto.randomUUID(),note:''}
  if(withNote&&draft){say('请先保存或取消上一条想法');setMode(3);return}
  if(!withNote&&!persist([...items,item]))return
  window.getSelection()?.removeAllRanges();setSelection(null);undo(null)
  if(withNote){edit(item);choose(null);setMode(3)}
  else{choose(item.id);say('已加入摘录')}
 }
 function locate(item){
  const el=Array.from(document.querySelectorAll(excerptBlock)).find(n=>n.closest(excerptHost)&&excerptKey(n)===item.key)
  const r=excerptRange(el,item)
  if(!r){say('未找到这段原文，请先加载对应消息');return}
  choose(item.id)
  const host=scrollHost(el)
  if(host){
   const box=host.getBoundingClientRect(),where=r.getBoundingClientRect()
   host.scrollBy({top:where.top-box.top-host.clientHeight*.35,behavior:'smooth'})
  }else el.scrollIntoView({block:'center'})
 }
 const btn=(name,handler,props={})=>h('button',{type:'button',className:'tf-action',onClick:handler,...props},name)
 function card(item,editing=false){
  const existing=items.some(x=>x.id===item.id)
  return h('article',{key:item.id,'data-tf-excerpt':'','data-editing':editing?'':undefined,'data-recent':!editing&&target===item.id?'':undefined,
   style:{borderBottom:'1px solid '+palette.border,padding:'12px 3px',overflowWrap:'anywhere'}},
   h('div',{style:{color:palette.muted,fontSize:12,display:'flex',alignItems:'center',gap:8}},
    (item.turn?'第 '+item.turn+' 轮 · ':'')+item.role,
    h('span',{style:{flex:1}}),
    !editing&&btn('×',()=>{if(persist(items.filter(x=>x.id!==item.id))){undo(item);choose(null)}},{'aria-label':'移除摘录',title:'移除这条摘录及想法'})),
   h('div',{style:{fontSize:14,lineHeight:1.65,whiteSpace:'pre-wrap',userSelect:'text',marginBottom:6}},item.quote),
   editing?h('div',null,
    h('textarea',{'aria-label':'我的想法',placeholder:'写下你的想法…',autoFocus:true,rows:4,value:item.note,
     style:{width:'100%',resize:'vertical',font:'inherit',color:palette.fg,background:palette.bg,border:'1px solid '+palette.border,borderRadius:6,padding:8},
     onChange:e=>edit({...item,note:e.target.value})}),
    h('div',{style:{display:'flex',justifyContent:'flex-end',gap:6}},btn('取消',closeDraft),btn('保存',()=>{
     const updated={...item,note:item.note.trim()}
     if(persist(existing?items.map(x=>x.id===item.id?updated:x):[...items,updated])){
      edit(null);choose(item.id);say('已保存')
     }
    },{style:{background:palette.fg,color:palette.bg}}))):
   h('div',null,item.note&&h('div',{style:{borderLeft:'2px solid '+palette.border,padding:'4px 9px',marginBlock:8,whiteSpace:'pre-wrap',background:palette.hover}},item.note),
    h('div',{style:{display:'flex',justifyContent:'space-between',fontSize:12,color:palette.muted}},
     btn(item.note?'编辑想法':'写想法',()=>{if(draft){say('请先保存或取消正在编辑的想法');return}choose(null);edit(item)}),
     btn('回到原文 ↗',()=>locate(item)))))
 }
 const toolbar=selection&&mode!==2&&h('div',{className:'tf2','data-tf-selection':'',style:{zIndex:10000,top:selection.y,left:selection.x,
  display:'flex',padding:3,gap:4,background:palette.bg,border:'1px solid '+palette.border,borderRadius:8,boxShadow:'0 3px 14px #0002'},
  onMouseDown:e=>e.preventDefault()},btn('划线',()=>add(false)),btn('写想法',()=>add(true)))
 const overlay=h('div',{style:{display:'contents'}},h('style',null,css+'::highlight(tf-excerpt){background-color:rgba(239,194,46,.35)}::highlight(tf-selected){background-color:rgba(239,184,18,.62)}'),
  toolbar,hint&&h('div',{className:'tf2',role:'status',style:{left:'50%',bottom:64,transform:'translateX(-50%)',background:palette.fg,color:palette.bg,borderRadius:7,padding:'7px 14px',zIndex:10001,pointerEvents:'none'}},hint))
 function sidebar(style,ref){
  return h('section',{className:'tf2',ref,'aria-label':'会话摘录',style:{...style,...excerptStyle()}},
   h('div',{className:'tf-bar',style:{borderBottom:'1px solid '+palette.border}},
    btn('地图',()=>setMode(1)),h('strong',null,'摘录 '+items.length),h('span',{style:{flex:1}}),btn('×',()=>setMode(0),{'aria-label':'收起摘录'})),
   h('div',{ref:panel,style:{flex:1,overflow:'auto',overscrollBehavior:'contain',padding:'0 14px 16px'}},
    draft&&card(draft,true),!items.length&&!draft&&h('div',{style:{paddingBlock:24,color:palette.muted}},'选中对话文字，点击「划线」或「写想法」。'),
    ...ordered.filter(x=>x.id!==draft?.id).map(x=>card(x))),
   h('div',{style:{borderTop:'1px solid '+palette.border,padding:'9px 14px',fontSize:12,color:palette.muted}},
    removed?h('div',null,'已移除一条摘录',btn('撤销',()=>{if(persist([...items,removed]))undo(null)})):'仅保存在本机 · 当前会话'))
 }
 return {overlay,sidebar,count:items.length,draft,open:()=>setMode(3)}
}
function excerptStyle(){
 return {display:'flex',flexDirection:'column',background:palette.bg,overflow:'hidden',borderRadius:12,boxShadow:'0 6px 30px #0001',border:'1px solid '+palette.border}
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
function Rail({box,g,rows,active,jump,pick,expand,clips,view,landing}){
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
  const onThumb=travel>0&&!!e.target.closest('[data-tf-thumb]')
  if(onThumb)hide()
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
 const trackCss=`
 .tf2 [data-tf-thumb]{position:absolute;left:0;width:14px;display:grid;justify-items:center;cursor:grab}
 .tf2 [data-tf-thumb]::before{content:"";width:3px;border-radius:5px;background:currentColor;opacity:.28;transition:width .14s ease,opacity .14s ease}
 .tf2 [data-tf-thumb]:hover::before,.tf2 [data-tf-thumb][data-drag]::before{width:7px;opacity:.55}
 .tf2 [data-tf-thumb][data-drag]{cursor:grabbing}
 .tf2 [data-drag] .tf-target{pointer-events:none}
 @media(prefers-reduced-motion:reduce){.tf2 [data-tf-thumb]::before{transition:none}}
 `
 const extra=trackCss+'.tf2 .tf-target:hover,.tf2 .tf-target[aria-current=true]{background:transparent}.tf2 .tf-target:hover{background:color-mix(in srgb,currentColor 9%,transparent)}.tf2 .tf-target{transition:background 100ms}.tf2 .tf-tip{animation:tfRise .14s ease-out}.tf2 .tf-tip button{width:100%;padding:5px 6px;font-size:12px}@keyframes tfRise{from{opacity:0;transform:translateX(4px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.tf2 .tf-tip{animation:none}}'
 return h('div',{className:'tf2',style:{right:box.right+28,height,top:box.top+26+(box.height-26-height)/2,width:56}},
  h('style',null,css+extra),
  h('button',{'aria-label':'查看摘录',title:'摘录 · '+clips.count,style:{position:'absolute',right:26,top:-26,width:23,height:23,display:'grid',placeItems:'center'},onClick:clips.open},
   h('svg',{width:16,height:16,viewBox:'0 0 18 18'},h('path',{d:'M4 3Q4 2 5 2H13Q14 2 14 3V16L9 12.5 4 16Z',stroke:'currentColor',strokeWidth:1.25,fill:clips.count?'currentColor':'none'}))),
  h('button',{'aria-label':'展开思维图',title:'展开思维图',style:{position:'absolute',right:0,top:-26,width:23,height:23,display:'grid',placeItems:'center',opacity:.75},onClick:expand},
   h('svg',{width:16,height:16,viewBox:'0 0 16 16'},h('rect',{x:1.5,y:2.5,width:13,height:11,rx:2,stroke:'currentColor',fill:'none'}),h('path',{d:'M10 3v10',stroke:'currentColor'}))),
  h('div',{ref:rail,'data-tf-rail':'','data-drag':grabbing?'':undefined,style:{position:'relative',height,touchAction:'none',userSelect:'none',cursor:grabbing?'grabbing':'default'},onPointerDown:pointerDown,onPointerMove:pointerMove,onPointerUp:finish,onPointerCancel:finish,onLostPointerCapture:finish,onPointerLeave:leave},
   travel>0&&h('div',{'data-tf-thumb':'','data-drag':grabbing?'':undefined,style:{top,height:thumb}}),
   h('svg',{width:42,height,viewBox:'0 0 42 '+height,style:{marginLeft:14,pointerEvents:'none'}},
    h('g',{style:{pointerEvents:'none'}},units.length>1&&h('path',{'data-spine':'',d:'M9 '+xy[0].y+'V'+end,stroke:'light-dark(#818181,#bababa)',strokeWidth:1.15,strokeLinecap:'round'}),
     ...edges,...units.map((u,i)=>h('circle',{key:i,cx:xy[i].x,cy:xy[i].y,r:i===focus?4:Math.min(xy[i].x===9?2.55:2.15,gap*.43),fill:i===focus?ink:xy[i].x===9?'light-dark(#494949,#ccc)':paper,stroke:i===focus?paper:'#808080',strokeWidth:i===focus?1.25:xy[i].x===9?0:.9,style:{opacity:hot<0||hot===i?1:.38,transition:'opacity .12s ease, r .12s ease'}})))),
   ...units.map((u,i)=>h('button',{key:i,className:'tf-target','data-unit':i,'aria-label':'定位第 '+(u.turn+1)+' 轮','aria-current':current===i,
    style:{position:'absolute',left:14,right:0,top:i?(xy[i-1].y+xy[i].y)/2:0,height:units.length===1?height:i===0||i===units.length-1?10+step/2:step,borderRadius:5,cursor:grabbing?'grabbing':'pointer'},
    onPointerEnter:()=>enter(i),onPointerLeave:leave,onFocus:()=>enter(i),onBlur:leave,onClick:e=>{if(e.detail===0){hide();jump(u.first)}}}))),
  item&&h('aside',{className:'tf-tip',onPointerEnter:()=>enter(preview),onPointerLeave:leave,style:{position:'absolute',right:59,top:Math.max(-box.top+8,Math.min(xy[preview].y-50,innerHeight-(rail.current?.getBoundingClientRect().top||0)-260)),width:Math.min(286,innerWidth-box.right-90),maxHeight:'min(245px,55vh)',overflow:'auto',overscrollBehavior:'contain',background:palette.bg,boxShadow:'0 5px 22px #0002',border:'1px solid '+palette.border,borderRadius:12,padding:12,overflowWrap:'anywhere'}},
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

