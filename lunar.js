import {bird} from './bird.js'
import {star} from './cinema.js'

const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
function oval(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
 c.fillStyle=color;c.fill()
}
export function balloon(c,x,y,t,s=1){
 c.save();c.translate(x,y);c.scale(s,s)
 c.beginPath();c.moveTo(0,125)
 c.bezierCurveTo(-28,158,34,172,20*Math.sin(4*t),210)
 c.strokeStyle='#ffe3a6';c.lineWidth=2;c.stroke()
 c.fillStyle='#fa4368';c.fillRect(-7,121,14,9)
 c.shadowColor='#ff8e54';c.shadowBlur=18
 oval(c,0,62,57,63,'#53143d');c.shadowBlur=0
 oval(c,0,61,54,61,'#c41e56')
 oval(c,-6,55,47,54,'#ff5262')
 oval(c,-10,54,26,53,'#ff9960')
 oval(c,-13,54,18,52,'#ff4c5a')
 c.save();c.clip();oval(c,-23,22,14,9,'#fff2b2');c.restore()
 oval(c,-34,24,6,9,'#fff8d8')
 c.beginPath();c.moveTo(-54,58);c.quadraticCurveTo(0,83,54,58)
 c.lineWidth=7;c.strokeStyle='#ffdf75';c.stroke()
 star(c,0,69,16,'#ffa538')
 c.restore()
}
function moon(c,img,x,y,r){
 c.save();c.translate(x,y)
 const haze=c.createRadialGradient(0,0,r*.97,0,0,r*1.58)
 haze.addColorStop(0,'#fffcebc9')
 haze.addColorStop(.1,'#d1efff62')
 haze.addColorStop(.42,'#85c7ff24')
 haze.addColorStop(1,'#66acff00')
 c.fillStyle=haze;c.fillRect(-1.6*r,-1.6*r,3.2*r,3.2*r)
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip()
 c.imageSmoothingEnabled=true
 c.drawImage(img,66,65,1108,1108,-r,-r,2*r,2*r)
 c.strokeStyle='#fffde9cc';c.lineWidth=4;c.stroke()
 c.restore()
}
export function lunar(c,imgs,p,W,H,wall){
 const t=p.clock,fly=ease(t/5),approach=ease((t-2.7)/2.85),land=ease((t-5)/.85)
 const floor=H*(.73-.085*Math.min(1,(p.good+p.perfect)/36))
 const mx=W*.55,top=H*.645
 const distant=Math.min(W*.215,H*.265)*mix(.65,1,ease(t/2.7))
 const pullback=ease((t-6)/3)
 const r=mix(distant,Math.min(W*.68,H*.68),approach)*(1-.19*pullback)
 const x=mix(W*.30,mx,ease((t-1.8)/3.6)),y=mix(floor,H*.56,fly)+8*Math.sin(t*4)*(1-land)+land*(top-H*.56)
 c.save()
 const a=imgs.orbit,w=Math.max(W*1.12,H*1.13*a.width/a.height),h=w*a.height/a.width
 c.fillStyle='#041126';c.fillRect(0,0,W,H)
 c.globalAlpha=1-ease(t/1.75)
 c.drawImage(a,(W-w)*(.5+.14*Math.sin(168*.045)),H*1.13-h+fly*H*.75,w,h)
 c.globalAlpha=1
 for(let i=0;i<90;i++){
  const sx=(i*137.4+W-fly*85)%W,sy=(i*71.6+fly*H*1.6)%H
  if(i%8===0)star(c,sx,sy,3+Math.sin(t*4+i),'#ffeeb5')
  else{c.fillStyle='#ffffffaa';c.fillRect(sx,sy,2,2)}
 }
 if(t<5.8){
  const gather=ease((t-1.2)/4.6)
  c.globalAlpha=ease(t/.8)*(1-ease((t-5.2)/.6))
  for(let i=0;i<48;i++){
   const a=i*2.4+gather*1.5,d=(1-gather)*(185+i*11)
   star(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.56,2+i%4,'#ffd879')
  }
  c.globalAlpha=1
 }
 moon(c,imgs.fullmoon,mix(.74*W,mx,approach),mix(H*.61-distant,top,approach)+r,r)
 const away=ease((t-4.8)/1.2)
 if(away<1)balloon(c,x-away*130,y+away*H*.52,wall,1-away*.45)
 if(land===1)oval(c,x,top+3,32,5,'#52619077')
 const turn=ease((t-6.1)/.38)
 c.save();c.translate(x,y-11*Math.sin(turn*Math.PI))
 const scale=(1-.19*pullback)*(1-.08*Math.sin(Math.PI*fly))
 c.scale((turn<.5?1:-1)*(1-.35*Math.sin(turn*Math.PI))*scale,scale)
 bird(c,imgs,0,0,mix(Math.min(94,Math.max(81,W*.078)),108,fly),wall,
  {lift:0,phase:1,landing:t<1?t:t-5.85},false,0)
 c.restore()
 if(t>5.8&&t<7.2){
  const f=(t-5.8)/1.4
  for(let i=0;i<18;i++){
   const angle=i*2.4
   star(c,x+Math.cos(angle)*f*170,y-f*(150+80*Math.sin(angle))+100*f*f,6*(1-f),'#ffe883')
  }
 }
 c.restore()
}
