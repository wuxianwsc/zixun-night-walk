import test from 'node:test'
import assert from 'node:assert/strict'
import {milestones,yearStarts,markers,milestoneIndex,heldEvent} from './milestones.js'
import {start,tap,sync,practiceLift,beatSeconds,notes,motion,retryFall,breakBeat,launch} from './world.js'

test('立项后每年都有台阶，事件按时间顺序至少保留四拍',()=>{
 assert.deepEqual([...yearStarts.values()],[2015,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026])
 for(let i=1;i<milestones.length;i++){
  const [at,year]=milestones[i]
  assert.ok(at===heldEvent||notes.some(n=>n.at===at))
  assert.ok(at-milestones[i-1][0]>=4)
  assert.ok(year>=milestones[i-1][1])
 }
})

test('每个年份的起点对应首个里程碑',()=>{
 assert.equal(yearStarts.get(0),2015)
 assert.equal(yearStarts.size,new Set(milestones.map(m=>m[1])).size)
 for(const [beat,year] of yearStarts){
  assert.equal(beat,milestones.find(m=>m[1]===year)[0])
  if(beat)assert.ok(notes.some(n=>n.at===beat))
 }
})

test('日期牌和居中事件同拍切换，回退时恢复前一事件',()=>{
 for(const [at,year,,date] of milestones){
  if(!date)continue
  assert.ok(!at||at===heldEvent||notes.some(n=>n.at===at))
  assert.deepEqual(markers.get(at),{year,date})
  assert.equal(milestones[milestoneIndex(at)][3],date)
  if(at)assert.ok(milestones[milestoneIndex(at-.01)][0]<at)
 }
 assert.equal(markers.get(16).date,undefined)
 assert.equal(markers.get(141).date,'06.08')
 assert.equal(markers.has(150),false)
})

test('中场使命升级后展示年末事件，最后的账号规模不继承 CLI 日期',()=>{
 assert.ok(breakBeat<heldEvent&&heldEvent<launch)
 assert.deepEqual(markers.get(heldEvent),{year:2025,date:'12.25'})
 const [at,year,line,date]=milestones.at(-1)
 assert.equal(year,2026)
 assert.match(line,/777 万\+ 跨境账号/)
 assert.equal(date,undefined)
 assert.ok(at>141&&at<notes.at(-1).at)
})

test('只按开场一次，第一颗星漏拍后掉落，不能空中补跳',()=>{
 const p=start();tap(p)
 for(let b=1;b<168;b+=.05){
  sync(p,b*beatSeconds)
  assert.equal(motion(p).lift,0)
 }
 assert.deepEqual([p.jumps,p.points,p.marks.length,p.mode],[1,0,0,'lost'])
})
test('合拍后掉落，倒数原地重试不重复计分',()=>{
 const p=start()
 sync(p,16*beatSeconds);tap(p)
 sync(p,18.3*beatSeconds);assert.equal(tap(p),'good')
 assert.equal(motion(p).lift,0)
 sync(p,19*beatSeconds);assert.ok(motion(p).lift>.9)
 sync(p,21*beatSeconds);assert.equal(tap(p),undefined)
 sync(p,22*beatSeconds);assert.equal(p.mode,'lost')
 assert.equal(retryFall(p),16*beatSeconds)
 assert.equal(tap(p),undefined)
 sync(p,20*beatSeconds);assert.equal(tap(p),'perfect')
 assert.deepEqual([p.points,p.combo,p.marks.length],[500,1,3])
})
import {set,tune} from './tuning.js'
test('提前接拍仍完成上一跳，彩虹轨迹不会突然折回地面',()=>{
 const p=start()
 sync(p,16*beatSeconds);tap(p)
 sync(p,17.8*beatSeconds)
 const prior=motion(p).height
 assert.equal(tap(p),'good')
 assert.equal(motion(p).height,prior)
 sync(p,18*beatSeconds);assert.equal(motion(p).height,0)
 sync(p,19*beatSeconds);assert.equal(motion(p).height,88)
})

test('仅最后一拍命中才能乘气球，漏拍不代跳',()=>{
 for(const offset of [0,.28,null]){
  const p=start()
  for(const n of notes.slice(0,-1)){sync(p,n.at*beatSeconds);tap(p)}
  if(offset!==null){sync(p,(166+offset)*beatSeconds);tap(p)}
  sync(p,168*beatSeconds)
  assert.equal(!!p.aboard,offset!==null)
  assert.equal(p.jumps,offset===null?122:123)
  sync(p,96);assert.equal(p.mode,offset===null?'lost':'won')
 }
})

test('实时调整判定不重置进度',()=>{
 const p=start(),before=tune.perfect
 try{
  sync(p,16.19*beatSeconds);assert.equal(tap(p),'good')
  set('perfect',.20)
  sync(p,18.19*beatSeconds);assert.equal(tap(p),'perfect')
  assert.deepEqual([p.points,p.combo],[300,2])
 }finally{set('perfect',before)}
})

test('重复点击保留连击，早按晚按均可判定，漏拍开始下落',()=>{
 const p=start()
 const at=b=>sync(p,b*beatSeconds)
 at(16);tap(p);at(16.31);tap(p)
 assert.equal(p.combo,1)
 at(17.66);assert.equal(tap(p),'good')
 at(20.34);assert.equal(tap(p),'good')
 at(22.35)
 assert.deepEqual([p.points,p.combo,p.best,p.missed],[400,0,3,3])
 assert.ok(p.fallAt>0)
})
test('整曲逐拍命中到结算',()=>{
 const p=start()
 tap(p);sync(p,beatSeconds/2)
 const height=motion(p).height
 for(const n of notes){
  sync(p,n.at*beatSeconds);tap(p)
  sync(p,p.clock+p.motion.length/2)
  assert.ok(Math.abs(motion(p).height-(n.at===128?190:height))<1e-6)
 }
 sync(p,96)
 assert.deepEqual([p.mode,p.points,p.best],['won',44500,122])
})
test('平台边缘仍站立，越界才掉落',()=>{
 const p=start()
 sync(p,16.34*beatSeconds);assert.equal(p.fallAt,undefined)
 sync(p,16.341*beatSeconds);assert.ok(p.fallAt>0)
})
test('自动飞跃不计分，提前接拍不截断飞跃，落地正常起跳',()=>{
 const p=start()
 for(const n of notes.filter(n=>n.at<128)){sync(p,n.at*beatSeconds);tap(p)}
 const points=p.points,combo=p.combo
 sync(p,128*beatSeconds);tap(p)
 sync(p,130*beatSeconds)
 assert.deepEqual([p.points,p.combo,p.motion.type],[points,combo,'flight'])
 assert.ok(motion(p).height>180)
 sync(p,131.8*beatSeconds)
 const before=motion(p).height
 assert.equal(tap(p),'good');assert.equal(motion(p).height,before)
 sync(p,132.5*beatSeconds);assert.ok(motion(p).height>87)
 assert.equal(p.combo,combo+1)
})
test('大跳后晚半拍可接上，普通平台仍按原边缘掉落',()=>{
 const p=start()
 for(const n of notes.filter(n=>n.at<128)){sync(p,n.at*beatSeconds);tap(p)}
 sync(p,132.5*beatSeconds);assert.equal(tap(p),'good')
 sync(p,133.5*beatSeconds);assert.ok(p.fallAt>0)
})
test('连击逐档加分，满能量保留时机判定，掉落后重置倍率',()=>{
 const p=start()
 for(let i=0;i<31;i++){
  sync(p,(notes[i].at+(i===30?.22:0))*beatSeconds)
  const before=p.points
  tap(p)
  assert.equal(p.points-before,i<9?200:i<19?250:i<29?300:i===29?400:200)
  assert.equal(p.feedback,i===30?'GOOD':'PERFECT')
 }
 sync(p,(notes[31].at+2)*beatSeconds)
 assert.equal(p.combo,0)
 retryFall(p);sync(p,notes[31].at*beatSeconds);tap(p)
 assert.deepEqual([p.combo,p.award,p.best],[1,200,31])
})

test('前奏从零秒开始，每拍可练跳，落地后能再次起跳且不计分',()=>{
 const p=start()
 for(let b=0;b<notes[0].at;b++){
  sync(p,b*beatSeconds)
  assert.equal(tap(p),'practice')
  sync(p,(b+.5)*beatSeconds)
  assert.ok(practiceLift(p)>.99)
  assert.equal(tap(p),undefined)
  sync(p,(b+1)*beatSeconds)
  assert.ok(practiceLift(p)<1e-10)
 }
 assert.deepEqual([p.points,p.combo,p.marks.length],[0,0,0])
 assert.equal(tap(p),'perfect')
 assert.equal(p.points,200)
})
test('最后一次练跳不阻挡第一拍提前判定，也不会重复得分',()=>{
 const p=start(),first=notes[0].at
 sync(p,(first-.4)*beatSeconds)
 assert.equal(tap(p),'practice')
 sync(p,(first-.1)*beatSeconds)
 assert.equal(tap(p),'perfect')
 sync(p,first*beatSeconds)
 assert.equal(practiceLift(p),0)
 tap(p)
 assert.deepEqual([p.points,p.perfect,p.combo],[200,1,1])
})
test('暂停时练跳冻结，重开清空跳跃状态',()=>{
 const p=start()
 tap(p)
 sync(p,.15)
 p.mode='pause'
 const h=practiceLift(p)
 sync(p,.8)
 assert.equal(tap(p),undefined)
 assert.equal(practiceLift(p),h)
 assert.equal(practiceLift(start()),0)
})
