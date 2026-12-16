// Calendar days, expressed in UTC so device time zones never change a task's duration.
const day=86400000
export function lastFriday(now=new Date()){
 return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+2)%7)
}
export const dateAt=(base,i)=>base+day*i
const dateFormats=new Map()
export function labelDate(time,format={month:'short',day:'numeric'}){
 const key=JSON.stringify(format)
 if(!dateFormats.has(key))dateFormats.set(key,new Intl.DateTimeFormat('en-US',{...format,timeZone:'UTC'}))
 return dateFormats.get(key).format(time)
}

// Use the same task identities across snapshots. The second Monday is the baseline.
export function sampleHistory(tasks,base,states){
 const complete=tasks.filter(t=>t.status==='Done').length
 const size=Math.max(complete,tasks.length-4)
 const start=Math.max(0,complete-2)
 return Array.from({length:10},(_,i)=>{
  const length=size+[0,0,0,0,0,0,1,3,3,4][i]
  const done=[1,2,3,3,4,start,start+1,start+1,complete,complete][i]
  const rows=tasks.slice(0,length).map((t,j)=>{
   let status=states[j<Math.min(done,start+(i>5?2:0))?3:j<done+1?2:j<done+3?1:0]
   if(i===3&&j===1)status=states[2]
   if(i===9)status=t.status
   return {...t,status}
  })
  return {time:dateAt(base,i-11+(i>=5?2:0)),rows}
 })
}

export function snapshots(seed,data,p,base,events,states){
 const inProject=rows=>rows.filter(t=>t.p===p)
 const result=sampleHistory(inProject(seed),base,states)
 const live=inProject(data)
 const same=(a,b)=>a.length===b.length&&a.every(t=>b.some(u=>u.id===t.id&&u.status===t.status&&u.title===t.title))
 const relevant=events.filter(e=>e.before?.p===p||e.after.p===p)
 // Replay edits backwards from the current workspace, including moves between projects.
 let rows=live
 const edits=[]
 for(const e of [...relevant].reverse()){
  edits.unshift({time:e.time,rows,live:true})
  const change=rows.filter(t=>t.id!==e.after.id)
  if(e.before?.p===p)change.push(e.before)
  rows=change.sort((a,b)=>a.id-b.id)
 }
 if(!same(result.at(-1).rows,rows))result.push({rows,live:true,imported:true})
 return result.concat(edits)
}

// 'start' is the earliest permitted day. The scheduled day can be later
// when a predecessor finishes late. End dates are exclusive.
export function solve(plan){
 const byId=new Map(plan.map(t=>[t.id,{...t,successors:[]}]))
 const order=[],visiting=new Set()
 function visit(t){
  if(visiting.has(t.id))throw new Error('That link would create a circular dependency.')
  if(t.end!==undefined)return
  visiting.add(t.id)
  t.day=t.start
  for(const id of t.after){
   const prev=byId.get(id)
   if(!prev)throw new Error('Missing predecessor')
   visit(prev)
   prev.successors.push(t.id)
   t.day=Math.max(t.day,prev.end)
  }
  t.end=t.day+t.span
  order.push(t)
  visiting.delete(t.id)
 }
 byId.forEach(visit)
 const finish=Math.max(0,...order.map(t=>t.end))
 for(const t of order.reverse()){
  const latest=Math.min(finish,...t.successors.map(id=>byId.get(id).latest))
  t.latest=latest-t.span
  t.buffer=t.latest-t.day
 }
 return {byId,finish}
}
export function downstream(solution,id,set=new Set()){
 for(const next of solution.byId.get(id).successors){
  if(!set.has(next)){set.add(next);downstream(solution,next,set)}
 }
 return set
}
export const scenarioIds=[109,110,111,108,104,112]
const scenario=[[0,2],[3,2,[109]],[1,3],[2,3],[5,2,[110,111,108]],[7,2,[104]]]
const alpine=[
 [0,2],[2,2,[101]],[2,2,[101]],[4,1,[102,103]],
 [3,2,[102]],[0,3],[3,2,[102]],[4,2,[102]],
 [6,2,[108]],[9,2,[109]],[6,3,[106]],[11,2,[110,111]]
]
export function initialPlan(tasks,demo=false){
 const ids=new Set(tasks.map(t=>t.id))
 return tasks.map(t=>{
  const n=t.id-(t.p===0?101:t.p===1?113:121)
  const [start,span,after=[]]=demo?scenario[scenarioIds.indexOf(t.id)]:
   t.p===0&&alpine[n]?alpine[n]:n>=0&&n<(t.p===1?8:10)?
   [Math.floor(n/2)*2,2+(n%2),n<2?[]:[t.id-2]]:[0,2]
  const preset=t.plan||{start,span,after}
  return {id:t.id,start:preset.start,span:preset.span,after:preset.after.filter(id=>ids.has(id))}
 })
}
