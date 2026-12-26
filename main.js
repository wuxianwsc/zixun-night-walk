import {sky,narrative,prologue,duration,pixelTitle} from './cinema.js'
import {elapsed,startMusic,unlock,cue,quiet,stopMusic,preloadMusic} from './score.js'
import {start,sync,tap,practiceLift,motion,retryFall} from './world.js'
import {ascent} from './ascent.js'
import {lunar} from './lunar.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false})
const watchButton=$('#watch'),againButton=$('#again'),pauseButton=$('#pause')
const imgs={}
let runReady=false
const loadImages=(...names)=>Promise.all(names.map(i=>{
 const a=imgs[i]=new Image();a.src='./'+i+(['dusk','night','dawn','home','moon','orbit'].includes(i)?'.webp':'.png');return a.decode()
}))
let p=start(),started=false
let muted=false,wall=0
let intro=-1,fade=0
function finishIntro(){
 stopMusic()
 intro=duration
 document.body.classList.remove('opening')
 $('#watch').hidden=true
}
function watch(){
 if(intro>=0||watchButton.disabled)return
 startMusic('intro');intro=0;$('#watch').hidden=true
}
$('#watch').onclick=watch
$('#music').onclick=()=>{unlock();muted=!muted;quiet(muted);$('#music').textContent=muted?'×':'♫';$('#music').ariaLabel=muted?'开启声音':'关闭声音'}
function menu(mode){
 if(mode==='play'&&intro>=0&&intro<duration)startMusic('intro',true)
 else if(mode==='play'&&started)startMusic('run',true)
 else if(mode!=='won')stopMusic() // Let the last chord decay over the score card.
 p.mode=mode;quiet(muted||mode==='pause');$('section').hidden=mode==='play'||mode==='won'
 $('#resume').hidden=!['pause','lost'].includes(mode)
 $('#retry').hidden=intro<duration
 $('#resume').textContent=mode==='lost'?'原地重试':'继续'
 $('h1').textContent={pause:'暂停中',lost:'踩空了',won:'紫讯存档成功！'}[mode]||''
 $('p').textContent=intro<duration?'序章':p.points+' 分　最高连击 '+p.best
}
function reset(){finishIntro();p=start();started=false;menu('play')}
$('#pause').onclick=()=>menu('pause')
function resume(){
 if(p.mode!=='lost')return menu('play')
 const from=retryFall(p)
 $('section').hidden=true
 startMusic('run',false,from)
}
$('#resume').onclick=resume
$('#retry').onclick=reset
function press(k){
 unlock()
 if(p.mode==='lost'){if(['Enter','Space','ArrowUp'].includes(k))resume();return}
 if(p.mode==='pause'){if(['Escape','Enter','Space'].includes(k))menu('play');return}
 if(intro<duration){
  if(intro<0&&['Enter','Space','ArrowUp'].includes(k))watch()
  return
 }
 if(k==='Escape'){if(['play','pause'].includes(p.mode))menu(p.mode==='play'?'pause':'play');return}
 if(p.mode!=='play'){if(['Enter','Space'].includes(k))p.mode==='pause'?menu('play'):reset();return}
 if(p.scene!=='run'||!runReady)return
 if(!started){startMusic('run');started=true;cue(tap(p),p.combo);return}
 advance()
 if(p.scene==='run')cue(tap(p),p.combo)
}
onkeydown=e=>{if(['ArrowUp','KeyW','Space','Escape','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)press(e.code)}}
function autoPause(){if((started||intro>=0&&intro<duration)&&p.mode==='play')menu('pause')}
onblur=autoPause
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()})
$('#audioError').onclick=()=>{location.reload()}
$('#again').onclick=reset
canvas.onpointerdown=()=>press('Space')

function sprite(i,x,y,h,flip=1){
 const a=imgs[i],w=h*a.width/a.height
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip,1);c.drawImage(a,-w/2,-h,w,h);c.restore()
}
const ink='#351052',gold='#ffdc39'
function label(str,x,y,s,color='white',border=4){
 if(str==='与星同行')return pixelTitle(c,x,y,s)
 c.textAlign='center';c.font=Math.round(s)+'px Ark,monospace';c.lineJoin='round'
 c.lineWidth=border;c.strokeStyle=ink;c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
}
function draw(){
 const W=960,H=540,top=0
 const end=p.scene==='ending'

 if(againButton.hidden!==(p.mode!=='won'))againButton.hidden=p.mode!=='won'
 if(pauseButton.hidden!==end)pauseButton.hidden=end
 c.imageSmoothingEnabled=false
 if(intro<duration){prologue(c,imgs,sprite,W,H,intro,wall);return}
 if(!runReady){
  sky(c,{scene:'intro',x:4750,clock:0},imgs,W,H,0,wall)
  label('正在准备音乐和场景…',W/2,H/2,26)
  return
 }
 if(end&&p.aboard&&p.clock<9.3)lunar(c,imgs,p,W,H,wall)
 else if(end)sky(c,{...p,x:7550},imgs,W,H,0,wall)
 else ascent(c,imgs,sprite,label,p,W,H,started,wall)
 if(end&&p.aboard&&Math.abs(p.clock-9.3)<.65){
  c.save();c.globalAlpha=1-Math.abs(p.clock-9.3)/.65
  c.fillStyle='#fff5ce';c.fillRect(0,0,W,H);c.restore()
 }
 if(p.scene!=='run')narrative(c,p,W,H,top)
 if(fade>0){c.save();c.globalAlpha=fade;c.fillStyle='#fffaf2';c.fillRect(0,0,W,H);c.restore()}
}
let dirty=true
function resize(){
 const unit=Math.max(1,Math.round(canvas.getBoundingClientRect().width*Math.min(devicePixelRatio,2)/16))
 if(canvas.width===16*unit&&canvas.height===9*unit)return
 canvas.width=16*unit;canvas.height=9*unit
 const scale=unit/60
 c.setTransform(scale,0,0,scale,0,0)
 dirty=true
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(canvas)
onresize=resize;resize()
let last=performance.now()
function advance(){
 const before=p.motion
 sync(p,elapsed())
 if(before!==p.motion&&p.motion?.type==='flight')cue('flight')
 if(p.mode==='lost'||p.mode==='won')menu(p.mode)
}
function frame(now){
 const d=Math.min(.08,(now-last)/1000);last=now
 if(p.mode!=='pause')wall+=d
 fade=Math.max(0,fade-d*2)
 if(intro>=0&&intro<duration){
  intro=elapsed()
  if(intro>=duration){finishIntro();fade=1}
 }
 if(started&&p.mode==='play'){
  advance()
 }
 if(p.mode!=='pause'||dirty){draw();dirty=false}
 requestAnimationFrame(frame)
}
async function boot(){
 await Promise.all([loadImages('night',0),document.fonts.load('24px Ark').catch(()=>{})])
 requestAnimationFrame(frame)
 await Promise.all([loadImages('city','dusk',1,2,3),preloadMusic('intro')])
 watchButton.textContent='▶ 播放序章'
 watchButton.disabled=false
 await Promise.all([preloadMusic('run'),loadImages('earth','fullmoon','home','moon','orbit',9,11)])
 runReady=true
}
boot().catch(()=>{$('#audioError').hidden=false;watchButton.hidden=true})
globalThis.__OHMYGAME_PLAYTEST__={snapshot:()=>({...p,height:motion(p).height||0,lift:motion(p).lift,practiceLift:practiceLift(p),marks:p.marks.length,started,playhead:elapsed(),scene:intro<duration?'intro':p.scene}),reset}
