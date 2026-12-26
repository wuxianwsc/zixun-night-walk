import {bird} from './bird.js'
const clamp=x=>Math.max(0,Math.min(x,1))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const glints=new Map()
export function star(c,x,y,r,color='#74fff8'){
 if(r<.1||c.globalAlpha<.005)return
 // Rasterize each glow once instead of running two blur passes per particle.
 let tile=glints.get(color)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=tile.height=80
  const ctx=tile.getContext('2d')
  ctx.scale(2,2)
  paintStar(ctx,20,20,5,color)
  glints.set(color,tile)
 }
 c.drawImage(tile,x-r*4,y-r*4,r*8,r*8)
}
function paintStar(c,x,y,r,color){
 c.save();c.translate(x,y);c.fillStyle='white';c.shadowColor=color;c.shadowBlur=13
 c.beginPath()
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4,l=i%2?r*.24:r
  c.lineTo(l*Math.cos(a),l*Math.sin(a))
 }
 c.closePath();c.lineWidth=r*.3;c.strokeStyle=color;c.stroke();c.fill();c.restore()
}
const story=[
 ['2015 年 5 月 25 日','紫讯成立。故事从一盏灯开始。'],
 ['那时的我们','还不知道，这条路会通向哪里。'],
 ['后来','每迈出一步，前面就多一盏灯。'],
 ['从 2015 出发','跟着紫鸟，再走一次吧。']
]
export const duration=16
export function prologue(c,imgs,sprite,W,H,t,wall){
 const poster=t<0,mid=W/2,u=Math.max(t,0)
 const scene={x:poster?4750:4400-3700*ease((u-11)/5),clock:u,scene:'intro'}
 if(!poster&&u<10)scene.x=1500+3000*ease((u-3)/5)
 sky(c,scene,imgs,W,H,wall*85,wall)
 c.save()
 const shade=c.createLinearGradient(0,0,0,H*.55)
 shade.addColorStop(0,'#03101f88');shade.addColorStop(1,'#03101f00')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 const floor=H*.69,hero=W*(.34+.1*ease((u-4)/8)),step=62
 const distance=poster?0:Math.max(0,u-5.4)*176
 for(let i=-2;i<W/step+3;i++){
  const x=i*step-distance%step
  const a=poster?1:ease((hero+100+ease((u-6)/3)*W*.53-x)/100)
  c.globalAlpha=a;c.shadowBlur=14;c.shadowColor='#75fbff'
  c.fillStyle='#4cc5ff';c.fillRect(x,floor+2,step-5,7)
  c.fillStyle='#efffff';c.fillRect(x,floor,step-5,4)
 }
 c.globalAlpha=1;c.shadowBlur=0
 const hop=u>9&&u<10.5?Math.sin((u-9)*Math.PI/1.5):0
 bird(c,imgs,hero,floor-hop*56,Math.min(133,W*.22),wall,
  {phase:clamp((u-9)/1.5),lift:hop,height:hop*56},distance>0,u*2)
 c.fillStyle='#030c18';c.fillRect(0,0,W,H*.06);c.fillRect(0,H*.94,W,H*.06)
 if(poster){
  text(c,'紫讯九周年   /   刷新',mid,H*.2,21,'#fff0aa')
  pixelTitle(c,mid,H*.36,Math.min(84,W/6))
 }else{
  const [date,line]=story[Math.min(3,Math.floor(u/4))],k=u%4
  c.globalAlpha=ease(k/.42)*ease((4-k)/.5)
  text(c,date,mid,H*.21,20,'#fff1ae')
  text(c,line,mid,H*.31,Math.min(33,(W-38)/line.length))
  c.globalAlpha=ease((u-15.45)/.55)
  c.fillStyle='#fffaf2';c.fillRect(0,0,W,H)
 }
 c.restore()
}
export function pixelTitle(c,x,y,size){
 c.save()
 const s=Math.floor(size/6)*6
 c.font=s+'px Ark,monospace';c.textAlign='center';c.lineJoin='round'
 const palette=['#ff899e','#ffe173','#7ff8c7','#95ccff']
 Array.from('与星同行').forEach((letter,i)=>{
  const left=Math.round(x+(i-1.5)*s*1.13)
  c.lineWidth=s*.14;c.strokeStyle='#150e3b'
  c.strokeText(letter,left,y+s*.09);c.fillStyle='#6e419c';c.fillText(letter,left,y+s*.09)
  const g=c.createLinearGradient(0,y-s,0,y)
  g.addColorStop(0,'white');g.addColorStop(.57,palette[i]);g.addColorStop(.58,palette[i]);g.addColorStop(1,palette[i])
  c.lineWidth=s*.052;c.strokeStyle=g;c.strokeText(letter,left,y);c.fillStyle=g;c.fillText(letter,left,y)
 })
 c.restore()
}
function text(c,str,x,y,size,color='white'){
 c.save();c.textAlign='center';c.fillStyle=color;c.font=Math.round(size)+'px Ark,monospace'
 c.strokeStyle='#14112bcc';c.lineJoin='round';c.lineWidth=Math.max(2,size*.115)
 c.strokeText(str,x,y);c.fillText(str,x,y);c.restore()
}
export function sky(c,p,imgs,W,H,cam,t){
 const x=p.x,flight=p.scene==='flight',end=p.scene==='ending',u=p.clock
 const layer=(name,alpha,scale=1)=>{
  if(alpha<=0)return
  const a=imgs[name],w=Math.max(W,H*a.width/a.height)*scale,h=w*a.height/a.width
  c.globalAlpha=alpha;c.drawImage(a,(W-w)*(.5+(name==='home'?0:.07*Math.sin(cam/800))),H-h,w,h);c.globalAlpha=1
 }
 // All backgrounds are opaque. Skip every layer hidden by a full-screen one.
 if(end){
  layer('home',1,1+.055*(1-ease(u/14)))
 }else{
  if(x<1950)layer('city',1)
  if(x<3890)layer('dusk',ease((x-1050)/900))
  layer('night',ease((x-3050)/840))
  if(flight)layer('dawn',ease((u-.6)/2.8),1+.12*ease(u/5))
 }
 c.save()
 for(let i=1;i<=32;i++){
  const px=((i*137.77-t*(11+i%8)-cam*.12)%W+W)%W,py=(i*73.45-t*5+H*5)%H
  c.globalAlpha=.34+.28*Math.sin(i+t*2)
  c.fillStyle='#f0f7ff';c.fillRect(px,py,1.5,1.5)
 }
 if(flight){
  c.globalAlpha=.65*Math.sin(u*Math.PI/5)
  for(let i=0;i<110;i++){
   const a=i*2.4,k=(i*.317+u*.72)%1
   c.strokeStyle=i%2?'#fff':'#ffe180';c.lineWidth=i%3+1;c.beginPath()
   for(let l of [k,k*1.2])c.lineTo(W/2+Math.cos(a)*W*l,H*.55+Math.sin(a)*H*l)
   c.stroke()
  }
 }
 c.restore()
}
export function narrative(c,p,W,H,top){
 const {scene,clock:u,x}=p,mid=W/2,run=scene==='run',end=scene==='ending'
 c.save()
 const gr=c.createLinearGradient(0,0,0,run?185:H*.53)
 gr.addColorStop(0,'#030e1dd9');gr.addColorStop(1,'#030e1d00')
 c.fillStyle=gr;c.fillRect(0,0,W,H)
 if(run){
  if(x>2500&&x<3080)text(c,'跳起来，再按一次跳跃',mid,106+top*.32,22,'#fff3ab')
 }else{
  c.fillStyle='#030c18';const h=Math.min(42,H*.065)*ease(u/.65)
  c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h)
  const line=(str,y,size,start,stop=100,color='white')=>{
   c.globalAlpha=ease((u-start)/.8)*ease((stop-u)/.7)
   text(c,str,mid,H*y,Math.min(size,(W-40)/str.length),color)
  }
  if(scene==='question'){
   line('ChatGPT',.225,20,0,100,'#8dfff9')
   line('「这一年，你最想留下什么？」',.32,32,.5)
  }else if(scene==='flight'){
   line('「想让你看看，我们一起走过的路。」',.23,28,.15,4.8)
  }else if(end){
   line('还记得出发时的那盏灯吗？',.20,27,.3,5.3)
   line('海的另一边，也有人为小店亮起了灯。',.29,24,1.6,5.3)
   line('你看，灯火已连成星海。',.19,28,5.5,9.3)
   line('其中一盏，是你点亮的。',.29,32,6.3,9.3,'#fff1a8')
   if(u>=9.3&&u<14){
    c.save()
    c.globalAlpha=ease((u-9.3)/.55)*ease((14-u)/.55)
    const shade=c.createLinearGradient(0,0,0,H*.54)
    shade.addColorStop(0,'#03132b00');shade.addColorStop(.59,'#03132baf');shade.addColorStop(1,'#03132b00')
    c.fillStyle=shade;c.fillRect(0,0,W,H*.54)
    c.restore()
   }
   line('紫鸟已守护 777 万+ 跨境账号',.19,34,9.3,14,'#ffe588')
   line('灯光下，一位店主刷新了页面。',.30,25,10.1,14)
   line('今天的第一单，来了。',.39,27,11.1,14,'#fff4c1')
   if(u>=14){
    c.globalAlpha=ease((u-14)/.55)
    c.fillStyle='#071633e8';c.strokeStyle='#ffdc83';c.lineWidth=2
    c.beginPath();c.roundRect(mid-265,47,530,222,18);c.fill();c.stroke()
    for(const sign of [-1,1])star(c,mid+sign*210,80,7,'#ffde82')
    line('2026  ·  紫讯九周年  ·  刷新',.157,22,14)
    line(p.points+' 分',.28,56,14.1,100,'#ffe578')
    const width=Math.min(W-30,492),y=H*.353
    c.globalAlpha=ease((u-14.3)/.6)
    c.fillStyle='#344a77aa'
    c.beginPath();c.roundRect(mid-width/2,y-21,width,42,13);c.fill()
    const stats=[['完美',p.perfect,'#ffe578'],['合拍',p.good,'#90fff3'],['最高连击',p.best,'#ffcfed']]
    stats.forEach(([name,value,color],i)=>{
     const x=mid+width*[-.35,-.05,.30][i]
     text(c,name+' '+value,x,y+7,21,color,800)
     if(i<2){
      c.fillStyle='#ffffff57'
      c.fillRect(mid+width*[-.2,.1][i],y-10,1.5,20)
     }
    })
    line('晒出积分，说说今年你刷新了什么。',.455,22,14.55)
   }
  }
 }
 c.restore()
}
