// Positions use the same musical clock as the platforms, including retries.
export const milestones=[
 [0,2015,'紫讯技术（福建）股份有限公司成立。','05.25'],
 [16,2017,'紫鸟浏览器正式立项。'],
 [20,2017,'紫讯周年从这一年算起。'],
 [24,2018,'紫鸟超级浏览器上线，服务 4 万+ 店铺。'],
 [30,2019,'紫鸟服务的店铺超过 20 万家。'],
 [36,2020,'北京一和负一智能科技有限公司成立。','10.23'],
 [41,2021,'厦门紫讯信息科技成立。','04.21'],
 [46,2021,'香港紫讯国际成立。','05.25'],
 [51,2021,'珠海紫讯信息科技成立。','06.16'],
 [56,2021,'紫鸟服务的店铺突破 150 万家。'],
 [61,2022,'新加坡 Meta Guard 成立。','06.30'],
 [66,2022,'深圳美源企悦科技成立。','07.07'],
 [71,2022,'紫鸟服务 222 万+ 店铺。'],
 [76,2023,'六周年 · 一陆潜行，星辰大海'],
 [80,2023,'福州领克狐科技成立。','10.07'],
 [84,2023,'紫鸟服务 311 万+ 店铺。'],
 [88,2024,'七周年 · 奔赴热爱，不负7待'],
 [92,2024,'约 400 名伙伴，服务几十万用户。'],
 [96,2024,'紫鸟服务 425 万+ 店铺。'],
 [100,2025,'8周年，∞可能'],
 [104,2025,'从几个人，到 500 名伙伴。'],
 [108,2025,'用户达百万级，账号从 1 个到 600 万。'],
 [119,2025,'自研平台 DataHouse 正式推广。','12.25'],
 [132,2026,'紫讯九周年 · 刷新'],
 [141,2026,'紫讯 CLI 正式发布。','06.08'],
 [150,2026,'紫鸟支持 300+ 平台，覆盖 60+ 国家。'],
 [157,2026,'紫鸟已守护 777 万+ 跨境账号。']
]
export function milestoneIndex(beat){
 return Math.max(0,milestones.findLastIndex(([at])=>at<=beat))
}
export const yearStarts=new Map(milestones
 .filter(([,year],i)=>year!==milestones[i-1]?.[1])
 .map(([beat,year])=>[beat,year]))

// A date belongs to its event only. Annual themes have no day attached.
export const markers=new Map(milestones
 .filter(([at,,,date])=>yearStarts.has(at)||date)
 .map(([at,year,,date])=>[at,{year,date}]))

// The camera holds on the launch platform during the musical break.
export const heldEvent=119

export function yearMarker(c,{year,date},x,y){
 c.save()
 c.translate(Math.round(x),Math.round(y)+16)
 c.fillStyle='#081834eb'
 c.beginPath();c.roundRect(-38,0,76,date?54:30,6);c.fill()
 c.fillStyle='#ffdc71'
 c.fillRect(-2,-5,4,7)
 c.fillRect(-35,13,4,4);c.fillRect(31,13,4,4)
 c.font='24px Ark,monospace';c.textAlign='center'
 c.fillText(String(year),0,23,54)
 if(date){
  c.fillStyle='#83defb';c.fillRect(-26,28,52,1)
  c.fillStyle='#fff';c.font='21px Ark,monospace'
  c.fillText(date,0,48,64)
 }
 c.restore()
}
export function journey(c,b,W){
 const index=milestoneIndex(b),[at,year,line,date]=milestones[index]
 const next=milestones[index+1]?.[0]??168
 const travel=t=>t-Math.max(0,Math.min(16,t-112))
 const progress=Math.max(0,Math.min(1,(travel(b)-travel(at))/(travel(next)-travel(at))))
 const x=W/2,y=48,width=400
 const pulse=1-Math.min(1,(b-at)/1.25)
 c.save()
 c.translate(x,y)
 const glow=c.createLinearGradient(-width*.55,0,width*.55,0)
 glow.addColorStop(0,'#06163300');glow.addColorStop(.18,'#061633df')
 glow.addColorStop(.82,'#061633df');glow.addColorStop(1,'#06163300')
 c.fillStyle=glow;c.fillRect(-width*.55,-48,width*1.1,94)
 c.fillStyle='#7591b7';c.fillRect(-width/2,0,width,2)
 c.fillStyle='#ffdc71';c.fillRect(-width/2,0,width/2,2)
 const gap=width/8
 for(let i=-3;i<=4;i++){
  const dx=(i-progress)*gap
  c.fillStyle=dx<=0?'#fff2b4':'#b5eaff';c.fillRect(dx-1,-2,3,6)
 }
 c.save();c.translate(0,1);c.rotate(Math.PI/4)
 c.fillStyle='#ffdc67';c.shadowBlur=10;c.shadowColor='#ffe487'
 c.fillRect(-5,-5,10,10);c.restore()
 c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#0a1634'
 function title(str,size,cy,color){
  c.font=size+'px Ark,monospace';c.fillStyle=color
  c.strokeText(str,0,cy,width);c.fillText(str,0,cy,width)
 }
 const [month,day]=date?.split('.')??[]
 title(date?year+' 年 '+Number(month)+' 月 '+Number(day)+' 日':String(year),30+Math.round(4*pulse),-10,'#ffdf77')
 title(line,26,33,'#fff')
 c.restore()
}
