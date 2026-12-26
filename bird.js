import {idle} from './idle.js'
// Neck attachment and left silhouette in each original 160px-high frame.
const edges=[
 [74,85,93,96,76,130,76,152],
 [78,85,96,96,64,108,77,128,61,151],
 [62,82,80,94,61,108,69,146],
 [56,73,51,86,76,105,66,145]
]
function foldAt(f,t,m,settle){
 const k=f*7-t*10
 const lag=Math.sin(2*Math.PI*m.phase-f*1.35)*Math.sqrt(m.lift)
 const x=-14-f*(117+13*m.lift)+f*f*lag*10
 const y=-64+f*(17+lag*32+12*Math.sin(k)-10*m.lift)+settle*8
 return [x,y,12+12*Math.sin(f*2.6)+4*f*Math.sin(k+.8)-7*f**7,Math.cos(k)*.18]
}
export function capeAnchor(h,t,m){
 const [x,y]=foldAt(.68,t,m,0)
 const a=-.16*Math.sin(2*Math.PI*m.phase)
 return [(x*Math.cos(a)-y*Math.sin(a))*h/160,(x*Math.sin(a)+y*Math.cos(a))*h/160]
}
function cape(c,t,m,settle){
 const rows=[]
 for(let i=0;i<=30;i++)rows.push(foldAt(i/30,t,m,settle))
 function band(from,to,color,outline=false){
  c.beginPath()
  for(const [x,y,w,v] of rows)c.lineTo(x,y+w*(from+v))
  for(let i=rows.length-1;i>=0;i--){
   const [x,y,w,v]=rows[i]
   c.lineTo(x+13*(i/30)**9,y+w*(to+v))
  }
  c.closePath();c.fillStyle=color;c.fill()
  if(outline){c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#280838';c.stroke();c.clip()}
 }
 c.save()
 band(-1,1,'#990b52',true)
 band(-.92,.18,'#fb2470')
 band(-.86,-.65,'#ff91b5')
 band(.38,.89,'#dc155f')
 c.restore()
}
export function bird(c,imgs,x,y,h,t,m,running,b){
 const air=m.lift>.025,frame=air?(m.phase<.1?2:m.phase>.87?1:3):running?1+Math.floor(b*4)%2:0
 const img=imgs[frame],edge=edges[frame]
 const velocity=air?Math.sin(2*Math.PI*m.phase):0
 const settle=m.landing>=0&&m.landing<.12?Math.sin(Math.PI*m.landing/.12):0
 c.save();c.translate(x,y);c.scale(h/160,h/160)
 if(frame===0&&!settle){
  idle(c,img,t,cape)
  c.restore()
  return
 }
 c.rotate(-.16*velocity)
 cape(c,t,m,settle)
 c.translate(-img.width/2-24,0)
 c.save()
 const squash=settle*.09+(air?.07*Math.exp(-m.age*30):0)
 c.translate((img.width/2+24)*-squash,0)
 c.scale(1+squash,1-squash)
 c.beginPath();c.moveTo(0,-160);c.lineTo(0,-90)
 for(let j=0;j<edge.length;j+=2)c.lineTo(edge[j],edge[j+1]-160)
 c.lineTo(0,0);c.lineTo(img.width,0);c.lineTo(img.width,-160);c.clip()
 c.drawImage(img,0,-160)
 c.restore();c.restore()
 const age=air?m.age:m.landing
 if(age>=0&&age<.15){
  const f=age/.15
  c.save();c.globalAlpha=1-f;c.fillStyle=air?'#ffef98':'#bdfaff'
  for(let i=-3;i<=3;i++)if(i)c.fillRect(x+i*(5+f*10),y+(m.height||0)-Math.sin(f*3)*(18-3*Math.abs(i)),6,4)
  c.restore()
 }
}
