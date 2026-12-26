import {fullCombo,multiplier} from './world.js'
import {star} from './cinema.js'

const colors=['#ff7196','#ffac53','#fff673','#6affb9','#52eaff','#a890ff','#ff8ae5']
const clamp=n=>Math.min(1,Math.max(0,n))
function rainbow(c,x,w){
 const g=c.createLinearGradient(x,0,x+w,0)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 return g
}
export function comboHud(c,p,b,W,H,label){
 const count=p.combo,full=count>=fullCombo,age=b-p.last
 const power=clamp(count/fullCombo),pulse=count?clamp(1-age*3):0
 const tint=full?'#ffe992':power>=2/3?'#ffac67':power>=1/3?'#82ffbe':'#85edff'
 c.save()
 const x=24,w=Math.min(208,W*.405)
 c.textAlign='left';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#091733'
 function write(str,x,y,size,color){
  c.font=Math.round(size)+'px Ark,monospace'
  c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
 }
 write(p.points+' 分',x,44,26+pulse*3,'#ffec96')
 c.textAlign='right'
 write('×'+multiplier(count),x+w,44,19+pulse*3,tint)
 c.fillStyle='#091730';c.strokeStyle=full?'#fff4bc':'#7996bf';c.lineWidth=1.5
 c.beginPath();c.roundRect(x,55,w,15,7);c.fill();c.stroke()
 if(count){
  c.shadowColor=tint;c.shadowBlur=6+pulse*11
  c.fillStyle=full?rainbow(c,x,w):tint
  c.beginPath();c.roundRect(x+3,58,(w-6)*power,9,4);c.fill()
  c.shadowBlur=0;c.fillStyle='#ffffff8f';c.fillRect(x+5,59,(w-10)*power,2)
  if(!full){
   c.fillStyle='#091730';for(let i=1;i<fullCombo;i++)c.fillRect(x+3+(w-6)*i/fullCombo,57,i%10?1:3,11)
  }else star(c,x+6+(w-12)*(b%2)/2,62,5,'#fff5ad')
 }
 c.textAlign='left'
 write(count?count+' 连击':'连击能量',x,94,17+pulse*2,'#ffffff')
 if(full){
  c.textAlign='right'
  write('FEVER',x+w,94,18+pulse*2,rainbow(c,x+w-63,63))
 }else if(count){
  c.textAlign='right';write(count+'/'+fullCombo,x+w,94,15,tint)
 }
 c.restore()
 if(!count||age<0||age>=.94)return
 const perfect=p.feedback==='PERFECT'
 const size=(perfect?32:27)+power*6+8*pulse
 const cx=Math.max(124,W*.3),cy=H*(b<34 ? .34 : .267)-13*age
 c.save()
 c.globalAlpha=clamp((.94-age)*5)
 c.translate(cx,cy)
 c.shadowColor=perfect?'#ffa333':'#55caff';c.shadowBlur=8+pulse*9
 label(p.feedback,0,0,size,full?rainbow(c,-90,180):perfect?'#fff39e':'#8bffff',6)
 c.shadowBlur=0
 label('+'+p.award,0,26,21,'#fff')
 c.restore()
}
export function comboBurst(c,p,b,x,y,W,H){
 const age=b-p.last
 if(!p.combo||age<0||age>=.95)return
 const power=clamp(p.combo/fullCombo),full=power===1
 c.save()
 const f=Math.sqrt(age/.95)
 c.globalAlpha=(1-f)*.85
 c.strokeStyle=full?'#ffe9b9':'#9bfaff';c.lineWidth=4*(1-f)
 c.beginPath();c.ellipse(x,y,18+f*(35+power*64),5+f*25,0,0,Math.PI*2);c.stroke()
 for(let i=0;i<5+power*16;i++){
  const a=i*2.4,r=(32+power*97)*(1-i%3*.14)*f
  star(c,x+Math.cos(a)*r,y-Math.abs(Math.sin(a))*r+age*13,3+power*3,full?colors[i%7]:'#ffdb70')
 }
 if(p.combo>=4){
  c.globalAlpha=(1-age)*power*.55
  for(let i=0;i<Math.floor(power*21);i++){
   const sx=(i*177+b*7)%W,sy=(i*71+age*115)%H
   c.strokeStyle=full?colors[i%7]:'#a9ecff';c.lineWidth=i%3+1
   c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+22*power,sy-46*power);c.stroke()
  }
 }
 c.restore()
}
const trails=new WeakMap()
export function rainbowTrail(c,p,x,y,b,H,active,[dx,dy]){
 let samples=trails.get(p)
 if(!samples||samples.H!==H||b<samples[0]?.b||b-samples[0]?.b>.3){
  samples=[];samples.H=H;trails.set(p,samples)
 }
 if(!active&&(!samples.length||!p.combo)){samples.length=0;return}
 if(active&&(!samples.length||b-samples[0].b>=.018))samples.unshift({b,y:y+dy,point:[0,0,0]})
 while(samples.length&&b-samples.at(-1).b>1.32)samples.pop()
 const length=Math.min(260,x+dx),speed=length/1.32
 if(!samples.length)return
 const path=samples.path??=[]
 path.length=samples.length
 for(let i=0;i<samples.length;i++){
  const s=samples[i]
  const age=(b-s.b)/1.32
  // Smooth the ribbon in beat time, leaving the bird's contact instant intact.
  // Once the window is complete newer points cannot affect its average.
  if(s.mean===undefined||i+11>=samples.length){
   let sum=0,weight=0
   for(let j=Math.max(0,i-11);j<=Math.min(samples.length-1,i+11);j++){
    const d=(samples[j].b-s.b)/.28
    if(Math.abs(d)>=1)continue
    const w=(1-d*d)**2
    sum+=samples[j].y*w;weight+=w
   }
   s.avg=sum/weight
   if(i>=11)s.mean=s.avg
  }
  const smooth=Math.min(1,age*6)
  const width=(.48+.52*Math.min(1,age*5))*Math.pow(1-age,1.1)
  s.point[0]=x+dx-speed*(b-s.b)
  s.point[1]=s.y+(s.avg-s.y)*smooth+age*8
  s.point[2]=width
  path[i]=s.point
 }
 c.save()
 const fade=clamp(1-(b-samples[0].b)/1.32)
 c.globalAlpha=fade
 const pulse=Math.exp(-Math.max(0,b-p.last)*4)
 const aura=c.createRadialGradient(x,y-39,5,x,y-39,75+pulse*28)
 aura.addColorStop(0,'#fffac991');aura.addColorStop(.5,'#ff86e839');aura.addColorStop(1,'#7dcfff00')
 c.fillStyle=aura;c.fillRect(x-105,y-144,210,210)
 if(path.length>1){
  const band=6.5+pulse*1.5
  const glow=c.createLinearGradient(path[0][0],0,path.at(-1)[0],0)
  glow.addColorStop(0,'#ffe9a94a');glow.addColorStop(.4,'#ff9df737');glow.addColorStop(1,'#8eeaff00')
  c.fillStyle=glow;c.beginPath()
  for(const [sx,sy,w] of path)c.lineTo(sx,sy-5*band*w)
  for(let j=path.length-1;j>=0;j--){
   const [sx,sy,w]=path[j];c.lineTo(sx,sy+5*band*w)
  }
  c.fill()
  for(let i=0;i<7;i++){
   const g=c.createLinearGradient(path[0][0],0,path.at(-1)[0],0)
   g.addColorStop(0,colors[i]+'66');g.addColorStop(.2,colors[i]+'de');g.addColorStop(.55,colors[i]+'91');g.addColorStop(1,colors[i]+'00')
   c.beginPath()
   for(const [sx,sy,w] of path)c.lineTo(sx,sy+(i-3.5)*band*w)
   for(let j=path.length-1;j>=0;j--){
    const [sx,sy,w]=path[j];c.lineTo(sx,sy+(i-2.38)*band*w)
   }
   c.closePath();c.fillStyle=g;c.fill()
  }
  for(let i=0;i<14;i++){
   const f=(i/14+b*.45)%1,[sx,sy,w]=path[Math.floor(f*path.length)]
   c.globalAlpha=w*fade
   star(c,sx,sy+Math.sin(i*15+b*4)*(14+f*21),1+w*3,colors[i%7])
  }
 }
 c.globalAlpha=path[0][2]*fade
 for(let i=0;i<5;i++){
  const a=b*1.7+i*Math.PI*.4
  star(c,x+Math.cos(a)*48,y-41+Math.sin(a)*45,2+pulse*3,colors[i])
 }
 c.restore()
}
