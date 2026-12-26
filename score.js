import {fullCombo} from './world.js'
// The recording's playhead is the master clock, including after a pause.
const tracks={run:new Audio(),intro:new Audio()}
// Keep compressed recordings in memory. Playback and retries need no HTTP ranges.
export async function preloadMusic(scene){
 const track=tracks[scene]
 const response=await fetch(scene==='run'?'./starlight.mp3':'./prelude.mp3')
 if(!response.ok)throw Error('Music HTTP '+response.status)
 const blob=await response.blob()
 if(!blob.size)throw Error('Empty recording')
 track.preload='auto'
 track.src=URL.createObjectURL(blob)
}
let song=tracks.run,ctx,bus,offset=null,playing=false,frozen=0
export function unlock(){
 if(!ctx){
  ctx=new AudioContext()
  bus=ctx.createGain();bus.connect(ctx.destination)
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function quiet(on){
 for(const track of Object.values(tracks))track.muted=on
 if(ctx)bus.gain.setTargetAtTime(on?0:1,ctx.currentTime,.012)
}
export function stopMusic(){
 frozen=elapsed()
 playing=false;song.pause()
}
export function startMusic(scene,resume=false,from=0){
 unlock()
 song=tracks[scene]
 if(!resume){offset=null;song.currentTime=from}
 playing=true
 if(resume&&offset!==null){offset=performance.now()/1000-frozen;return}
 song.play().catch(e=>{
  if(e.name==='AbortError'||!playing)return
  playing=false
  document.querySelector('#audioError').hidden=false
 })
}
export function elapsed(){
 if(!playing)return frozen
 if(song.ended){
  if(offset===null)offset=performance.now()/1000-song.duration
  return performance.now()/1000-offset
 }
 return song.currentTime
}
export function cue(id,combo=0){
 if(!ctx||!id)return
 const t=ctx.currentTime
 function tone(delay,from,to,level,length,wave='sine'){
  const at=t+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.type=wave
  o.frequency.setValueAtTime(from,at)
  o.frequency.exponentialRampToValueAtTime(to,at+length*.62)
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.006)
  g.gain.linearRampToValueAtTime(level*.62,at+length*.42)
  g.gain.exponentialRampToValueAtTime(.0001,at+length)
  o.connect(g);g.connect(bus);o.start(at);o.stop(at+length+.01)
 }
 tone(0,235,id==='off'?440:940,.21,.185,'triangle')
 tone(0,175,75,.13,.085)
 if(id==='perfect'||id==='good')tone(.067,id==='perfect'?1568:1175,id==='perfect'?1568:1175,.095,.23)
 if(id==='flight'){tone(.03,262,1048,.13,.85);tone(.24,392,1568,.08,.9)}
 if(combo>=fullCombo/3)tone(.082,784,784,.047,.21)
 if(combo>=fullCombo*2/3)tone(.105,988,988,.038,.22)
 if(combo>=fullCombo)tone(.135,1175,1175,.046,.25)
 if(combo===fullCombo)tone(.21,1568,1568,.065,.35)
}
