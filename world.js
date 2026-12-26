import chart from './chart.json' with {type:'json'}
import {tune} from './tuning.js'
export const beatSeconds=60/chart.bpm
export const fullCombo=30
export const multiplier=combo=>[1,1.25,1.5,2][Math.min(3,Math.floor(combo/(fullCombo/3)))]
export const beatWindow=n=>n.at===landingBeat?Math.min(.55,tune.good+.18):tune.good
export const edgeBeat=n=>n.at+beatWindow(n)
export const {breakBeat,launch,coda:endBeat}=chart
let height=0
export const notes=chart.hits.map((at,i)=>{
 const span=(chart.hits[i+1]??endBeat)-at
 const rise=at===launch?270:at<32?24:at<64?34:at<breakBeat?40:52
 const n={at,height,rise,span}
 height+=rise
 return n
})
const flightNote=notes.find(n=>n.at===launch)
export const landingBeat=launch+flightNote.span
export function start(){
 return {scene:'run',mode:'play',clock:0,points:0,perfect:0,good:0,combo:0,best:0,marks:[],last:-10,feedback:'',press:-10,practiceAt:-1,motion:null,jumps:0}
}
function launchJump(p,type,length){
 p.motion={at:p.clock,length:beatSeconds*length,type}
 p.jumps++
}
export function motion(p){
 const m=p.clock<p.motion?.at?p.motion.previous:p.motion
 if(!m||p.scene!=='run')return {phase:1,lift:0}
 const phase=Math.max(0,Math.min(1,(p.clock-m.at)/m.length))
 const lift=4*phase*(1-phase)
 return {phase,lift,height:lift*(m.type==='flight'?190:tune.practice),age:p.clock-m.at,landing:p.clock-m.at-m.length}
}
export function retryFall(p){
 if(p.mode!=='lost')return
 p.retryBeat=notes[p.missed].at
 p.clock=(p.retryBeat-4)*beatSeconds
 p.mode='play';p.motion=null;p.fallAt=null;p.last=p.press=-10
 return p.clock
}
export function practiceLift(p){
 if(p.practiceAt<0)return 0
 const length=Math.min(beatSeconds,(notes[0].at*beatSeconds-p.practiceAt))
 const u=(p.clock-p.practiceAt)/length
 return u>0&&u<1?4*u*(1-u)*length/beatSeconds:0
}
export function tap(p){
 if(p.mode!=='play'||p.scene!=='run'||p.fallAt!=null||p.retryBeat!=null)return
 const beat=p.clock/beatSeconds
 const windowBeats=tune.good+1e-9
 if(beat<notes[0].at-windowBeats){
  if(p.clock-p.practiceAt<beatSeconds-.025)return
  p.practiceAt=p.clock
  launchJump(p,'practice',Math.min(1,notes[0].at-beat))
  return 'practice'
 }
 if(beat>notes.at(-1).at+windowBeats||(beat>=breakBeat&&beat<landingBeat-beatWindow({at:landingBeat})-1e-9))return
 const i=notes.findIndex(n=>Math.abs(n.at-beat)<=beatWindow(n)+1e-9)
 if(i>=0&&p.marks[i])return
 if(beat-p.press<.28&&i<0)return
 p.press=beat
 if(i<0){
  if(motion(p).lift>.01)return
  p.feedback='听下一拍';p.last=beat;p.combo=0
  launchJump(p,'off',.55);return 'off'
 }
 const n=notes[i],span=n.at===breakBeat-1?1:n.span
 const prev=p.motion
 launchJump(p,span===1?'short':'long',n.at+span-beat)
 if(beat<n.at&&prev&&prev.at+prev.length>p.clock){
  p.motion.previous={...prev,previous:undefined}
  p.motion.at=n.at*beatSeconds;p.motion.length=span*beatSeconds
 }
 const exact=Math.abs(notes[i].at-beat)<=tune.perfect+1e-9
 p.marks[i]=exact?'perfect':'good'
 p[exact?'perfect':'good']++
 p.best=Math.max(p.best,++p.combo)
 p.award=(exact?200:100)*multiplier(p.combo)
 p.points+=p.award
 p.feedback=exact?'PERFECT':'GOOD'
 p.last=beat
 return exact?'perfect':'good'
}
export function sync(p,seconds){
 if(p.mode!=='play')return
 if(p.scene==='run'){
  p.clock=seconds
  const beat=seconds/beatSeconds
  if(p.retryBeat!=null&&beat>=p.retryBeat-beatWindow(notes[p.missed])-1e-9)p.retryBeat=null
  if(p.fallAt==null&&notes[p.marks.length]===flightNote&&beat>=launch){
   p.marks.push('auto')
   launchJump(p,'flight',flightNote.span)
   p.motion.at=launch*beatSeconds
  }
  const i=p.marks.length
  if(p.fallAt==null&&i<notes.length&&beat>edgeBeat(notes[i])+1e-9){
   p.missed=i;p.fallAt=edgeBeat(notes[i])*beatSeconds
   p.motion=null;p.combo=0;p.last=beat;p.feedback='踩空了'
  }
  if(p.fallAt!=null){
   if(seconds-p.fallAt>=.58)p.mode='lost'
   return
  }
  if(beat>=endBeat){
   p.aboard=['perfect','good'].includes(p.marks[notes.length-1])
   p.scene='ending'
  }
 }
 if(p.scene==='ending'){
  p.clock=seconds-endBeat*beatSeconds
  if(p.clock>=15.5)p.mode='won'
 }
}
