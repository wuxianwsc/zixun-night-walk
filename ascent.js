import {star} from './cinema.js'
import {notes,beatSeconds,endBeat,breakBeat,launch,motion,landingBeat,edgeBeat,beatWindow} from './world.js'
import {bird,capeAnchor} from './bird.js'
import {balloon} from './lunar.js'
import {comboHud,comboBurst,rainbowTrail} from './combo.js'
import {fullCombo} from './world.js'
import {journey,markers,yearMarker,heldEvent} from './milestones.js'
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=n=>clamp(n)**2*(3-2*clamp(n))
const platforms=new Map()
let cachedScale=0
function platform(c,x,y,width,color){
 const scale=c.canvas.width/960
 if(scale!==cachedScale||platforms.size>32){platforms.clear();cachedScale=scale}
 const pad=32,key=color+width.toFixed(3)
 let tile=platforms.get(key)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=Math.ceil(width*scale)+2*pad
  tile.height=Math.ceil(12*scale)+2*pad
  const g=tile.getContext('2d')
  g.setTransform(scale,0,0,scale,pad,pad)
  g.shadowColor=color;g.shadowBlur=16
  g.fillStyle=color;g.beginPath();g.roundRect(0,0,width,12,6);g.fill()
  g.fillStyle='white';g.fillRect(4,0,width-8,5)
  platforms.set(key,tile)
 }
 c.drawImage(tile,x-pad/scale,y-pad/scale,tile.width/scale,tile.height/scale)
}
export function ascent(c,imgs,sprite,label,p,W,H,started,wall){
 const actual=p.clock/beatSeconds,step=Math.min(118,W*.18)
 const b=p.retryBeat??actual,fall=p.fallAt==null?0:clamp((p.clock-p.fallAt)/.58)
 const flying=b>=launch&&b<landingBeat&&(p.motion?.type==='flight'||p.motion?.previous?.type==='flight')
 const holding=b>=breakBeat&&b<launch
 const focus=W*.3,floor=H*.73,phase=b%1
 const idx=notes.findLastIndex(n=>n.at<=b),n=notes[idx]
 const u=n&&p.marks[idx]?clamp((b-n.at)/(n.at===breakBeat-1?1:n.span)):0
 const altitude=p.fallAt!=null?notes[p.missed].height:n?n.height+n.rise*u:0
 const move=motion(p),jump=move.lift
 const path=t=>t-Math.min(launch-breakBeat,Math.max(0,t-breakBeat))
 const pos=path(b)
 const scored=p.motion&&!['off','practice','flight'].includes(p.motion.type)
 const baseY=floor-clamp((p.good+p.perfect-(scored?1-move.phase:0))/36)*H*.085
 function layer(name,opacity,drop,pan=0,zoom=1){
  if(opacity<=0)return
  const a=imgs[name],w=Math.max(W*1.12,(H+Math.max(0,drop))*a.width/a.height)*zoom,h=w*a.height/a.width
  c.globalAlpha=opacity
  c.drawImage(a,(W-w)*(.5+pan),H-h+drop,w,h)
 }
 if(b<16){c.fillStyle='#061425';c.fillRect(0,0,W,H)}
 if(b<70){
  const drop=H*(-.18+.18*ease(b/16)+.16*ease((b-16)/50))
  layer('night',1,drop,.15*Math.sin(b*.06),1+.18*(1-ease(b/48)))
  for(let i=0;b<60&&i<54;i++){
   const x=((i*173-b*3)%W+W)%W
   c.globalAlpha=ease((b-i*.65)/3)*(1-ease((b-45)/15))*(.65+.25*Math.sin(wall*3+i))
   star(c,x,H+drop-14-(i*47%59),2+i%4,'#ffba57')
  }
  c.globalAlpha=1
  if(drop<0){
   const trees=c.createLinearGradient(0,H+drop-32,0,H+drop)
   trees.addColorStop(0,'#06142500');trees.addColorStop(1,'#061425')
   c.fillStyle=trees;c.fillRect(0,H+drop-32,W,33)
  }
 }
 if(b<134){
  const climb=ease((b-56)/68)
  layer('moon',ease((b-48)/22),H*.28*climb,.34-.46*climb,1+.13*climb)
  for(let i=0;i<3;i++){
   const f=(b-65-i*18)/3
   if(f<0||f>1)continue
   const x=W*(.85-.45*f),y=H*(.14+.35*f)
   c.globalAlpha=Math.sin(f*Math.PI)*.75
   const trail=c.createLinearGradient(x,y,x+118,y-52)
   trail.addColorStop(0,'#fff7cf');trail.addColorStop(1,'#90cfff00')
   c.strokeStyle=trail;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+118,y-52);c.stroke()
   star(c,x,y,6,'#ffefc1')
  }
 }
 layer('orbit',ease((b-launch)/6),H*.13*ease((b-launch)/36),.14*Math.sin(b*.045))
 c.globalAlpha=1
 const shade=c.createLinearGradient(0,0,0,H*.38)
 shade.addColorStop(0,'#02101f66');shade.addColorStop(1,'#02101f00')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 for(let i=0;i<36;i++){
  const z=(i%7+1)/8,x=((i*197-pos*step*z*.52)%W+W)%W,y=(i*127+altitude*z*.46)%H
  c.globalAlpha=.35+.22*Math.sin(wall*1.5+i)
  c.fillStyle='#f4f8ff';c.fillRect(x,y,1+z,1+z)
 }
 c.globalAlpha=1
 const ground=baseY+altitude
 if(ground<H){
  const right=focus+(edgeBeat(notes[0])-b)*step
  c.save();c.beginPath();c.rect(0,ground,Math.max(0,right),H);c.clip()
  c.fillStyle='#43205e';c.fillRect(0,ground,W,H)
  for(let x=-b*step%520;x<W;x+=520)c.drawImage(imgs.earth,x,ground,520,110)
  c.restore()
  if(b*step<focus+40)yearMarker(c,markers.get(0),focus-b*step,ground)
  for(let i=-1;i<=15;i++){
   const x=focus+(i-b)*step
   if(i%2)sprite(11,x,ground,34)
   else if(i%6===2){
    c.fillStyle='#341849';c.fillRect(x-4,ground-95,8,95)
    c.fillRect(x-11,ground-9,22,9);c.fillRect(x-13,ground-117,26,28)
    c.fillRect(x-9,ground-125,18,8);c.fillRect(x-4,ground-132,8,8)
    c.save();c.shadowColor='#ffe390';c.shadowBlur=32
    c.fillStyle='#ffeaa1';c.fillRect(x-9,ground-117,18,24);c.restore()
    c.fillStyle='#341849';c.fillRect(x-16,ground-120,32,6);c.fillRect(x-14,ground-94,28,5)
   }
  }
 }
 for(let i=Math.max(0,idx-6);i<notes.length;i++){
  const a=notes[i],dt=a.at-b,x=focus+(path(a.at)-pos)*step,y=baseY+altitude-a.height
  if(x>W+130)break
  if(x< -130)continue
  if(a.at>launch&&b<launch)break
  if(x>W*.6&&y<115)continue
  const marker=markers.get(a.at===launch&&b>=heldEvent?heldEvent:a.at)
  const color=p.marks[i]||marker?'#ffe05c':'#74faff'
  const right=focus+(path(edgeBeat(a))-pos)*step,left=x-Math.min(a.span*.34*step,70),width=right-left
  if(right>-64&&y<H+64&&y>-64){
   platform(c,left,y,width,color)
   if(marker)yearMarker(c,marker,left+width/2,y)
  }
  if((dt>0||!p.marks[i])&&a.at!==launch&&dt>=-beatWindow(a)){
   const r=dt<1.5?18:13
   sprite(9,x,y-9,r*2)
   if(dt<1.5){
    c.beginPath();c.arc(x,y-26,21+Math.max(0,dt)*23,0,Math.PI*2)
    c.strokeStyle=dt<=beatWindow(a)?'#ffed6f':'#ffffffce';c.lineWidth=3;c.stroke()
   }
  }
 }
 const aboard=['good','perfect'].includes(p.marks[notes.length-1])
 if(b>endBeat-10){
  const left=endBeat-b
  balloon(c,focus+left*step,baseY-52*clamp(left/2)+Math.sin(wall*4)*6*clamp(left),wall)
  if(b>=163&&b<166&&!aboard)label('最后一跳，登上气球！',W*.7,H*.22,Math.min(22,W*.041),'#ffed89')
 }
 const py=baseY-(move.height||0)+H*.72*fall*fall
 if(b>=launch){
  c.save()
  for(let j=0;j<p.marks.length;j++){
   const x=(j*177.45+W-pos*.92)%W,y=H*(.07+.47*(.5+.42*Math.sin(x/W*4+j*.08)+.08*Math.sin(j*13)))
   c.globalAlpha=ease((b-launch-j*.022)/3)*(.32+.19*Math.sin(b+j))*ease((y-70)/70)
   star(c,x,y,j%5===0?5:2.6,'#ffea99')
  }
  c.restore()
 }
 const px=focus
 comboBurst(c,p,b,px,baseY,W,H)
 const size=Math.min(94,Math.max(81,W*.078))
 rainbowTrail(c,p,px,py,b,H,p.combo>=fullCombo&&!holding,capeAnchor(size,wall,move))
 if(jump>.1&&p.combo<fullCombo){
  for(let i=1;i<17;i++){
   c.globalAlpha=1-i/17
   const trail=Math.max(0,move.phase-i*.018)
   star(c,px-32-i*7,baseY-24-4*trail*(1-trail)*move.height/jump+Math.sin(i*.37+b)*7,6-i*.28,'#ffe077')
  }c.globalAlpha=1
 }
 c.save()
 c.globalAlpha=fall?0:.35*(1-jump*.8)
 c.fillStyle='#05132c';c.beginPath();c.ellipse(px,baseY+3,23-jump*9,4,0,0,Math.PI*2);c.fill()
 c.restore()
 c.save()
 if(fall){c.translate(px,py);c.rotate(fall*2.3);c.translate(-px,-py)}
 bird(c,imgs,px,py,size,wall,move,started&&!holding&&!fall&&!p.retryBeat,b)
 c.restore()

 const hud=started&&!holding&&!flying&&!aboard
 if(hud&&!fall)journey(c,b,W)
 if((hud||aboard)&&b>=12)comboHud(c,p,b,W,H,label)
 if(p.retryBeat!=null){
  label('准备起跳',W/2,H*.23,22)
  label(String(Math.ceil(p.retryBeat-actual)),W/2,H*.36,48,'#ffe478')
  return
 }
 if(fall){
  if(p.mode==='play')label('踩空了',W/2,H*.26,26,'#ffed89')
  return
 }
 if(!started){
  label('与星同行',W/2,H*.29,64,'#fff4c4',8)
  label('轻触或按空格，踏出第一步',W/2,H*.41,24)
 }else{
  if(b<12)label('自由练跳 · 暂不计分',W/2,H*.24,22)
  if(b>=12&&b<16)label('倒数结束就跳，漏拍会掉落',W/2,H*.24,22)
  if(b>=16&&b<20)label('先跟着重拍，隔一拍跳一次',W/2,H*.24,22)
  if(b>=28&&b<34)label('接下来，每拍一跳',W/2,H*.22,22)
  if(holding){
   if(b<heldEvent){
    label('2025  ·  使命升级',W/2,H*.15,23,'#ffe699')
    label('用心，让全球生意更简单',W/2,H*.26,30)
    label('愿景 · 让中国智慧通往全球',W/2,H*.36,23,'#a8efff')
   }else if(b<125){
    c.save();c.translate(0,H*.14)
    journey(c,b,W)
    c.restore()
   }else{
    label('准备',W/2,H*.19,24,'#ffe699')
    label('自动飞跃，落地接拍',W/2,H*.31,30)
   }
  }
  if(!p.combo&&b-p.last<.8){
   c.save();c.globalAlpha=clamp((.8-b+p.last)*3)
   label(p.feedback,88,122-15*(b-p.last),19,'#fff5ae')
   c.restore()
  }
 }
 if(b<12||holding||aboard)return
 const rhythmY=H*.9
 if(flying)label(b<landingBeat-2?'自动飞跃':'落地接拍',W/2,rhythmY-57,20,'#ffed89')
 const active=notes.find(a=>a.at!==launch&&edgeBeat(a)>=b)
 const left=active?active.at-b:5
 const radius=20+Math.min(1,Math.max(0,left))*24
 c.fillStyle='#1c1049aa';c.beginPath();c.arc(W/2,rhythmY,45,0,7);c.fill()
 c.strokeStyle=active&&left<=beatWindow(active)?'#ffdf54':'#afffff';c.lineWidth=3
 c.beginPath();c.arc(W/2,rhythmY,radius,0,7);c.stroke()
 if(b<16||flying)label(String((flying?landingBeat:16)-Math.floor(b)),W/2,rhythmY+9,26)
 else sprite(9,W/2,rhythmY+16,32+(1-phase)*5)
}
