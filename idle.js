import {Armature,BaseObject,BaseFactory,DragonBones} from '@cocos/dragonbones-js'

// Pivots in the 177 x 160 standing sprite. Child offsets are relative to their parent.
const joints=[
 ['feet',null,116,160],['chest','feet',116,135],['cape','chest',99,97],
 ['farWing','chest',142,104],['nearWing','chest',99,104],['head','chest',117,96]
]
const origins=Object.fromEntries(joints.map(([key,,x,y])=>[key,{x,y}]))
const bones=joints.map(([name,parent,x,y])=>({
 name,...(parent?{parent}:{}),transform:{x:x-(origins[parent]?.x||0),y:y-(origins[parent]?.y||0)}
}))
function track(name,values){
 return {name,frame:values.map(([y,angle])=>({duration:8,tweenEasing:0,transform:{y,skX:angle,skY:angle}}))}
}
const breath={
 name:'breath',duration:64,playTimes:0,bone:[
  track('chest',[[0,0],[-1,0],[-3,-1],[-5,-1],[-5,-1],[-3,0],[-1,0],[0,0]]),
  track('head',[[0,0],[0,0],[-1,0],[-2,1],[-2,2],[-2,1],[-1,0],[0,0]]),
  track('nearWing',[[0,0],[0,1],[0,4],[0,8],[0,9],[0,7],[0,4],[0,1]]),
  track('farWing',[[0,0],[0,-1],[0,-3],[0,-6],[0,-7],[0,-6],[0,-3],[0,0]]),
  track('cape',[[0,0],[0,-2],[0,-3],[0,-1],[0,2],[0,4],[0,3],[0,1]])
 ]
}
const proxy={dbInit(){},dbClear(){},dbUpdate(){},hasDBEventListener(){return false}}
class CanvasFactory extends BaseFactory{
 _buildArmature(data){
  const arm=BaseObject.borrowObject(Armature)
  arm.init(data.armature,proxy,proxy,this._dragonBones)
  return arm
 }
}
DragonBones.yDown=true
const factory=new CanvasFactory()
const engine=factory._dragonBones=new DragonBones(proxy)
factory.addDragonBonesData(factory._dataParser.parseDragonBonesData({version:'5.5',name:'ziniao',frameRate:24,armature:[
 {name:'bird',bone:bones,slot:[],skin:[],animation:[breath]}
]}))
const rig=factory.buildArmature('bird')
rig.animation.play('breath')
engine.clock.add(rig)
let previous,parts
const masks={
 feet:'M77 160V145H93V139H140V145H153V160Z',
 farWing:'M135 99L146 97L173 125L167 137L142 134Z',
 chest:'M98 91H142L149 120L143 137L130 145H100L88 132Z',
 nearWing:'M95 96L106 100L110 109L97 136L77 138L74 122Z',
 head:'M52 0H177V103H101L79 94L52 77Z'
}
function split(img){
 const layers={}
 for(const [name,path] of Object.entries(masks)){
  const part=document.createElement('canvas')
  part.width=img.width;part.height=img.height
  const c=part.getContext('2d')
  c.clip(new Path2D(path));c.drawImage(img,0,0)
  layers[name]=part
 }
 return layers
}
export function idle(c,img,time,drawCape){
 parts??=split(img)
 engine.advanceTime(Math.max(0,Math.min(.1,time-(previous??time))))
 previous=time
 c.save();c.translate(-116,-160)
 for(const name of ['cape','farWing','feet','chest','nearWing','head']){
  const m=rig.getBone(name).globalTransformMatrix
  c.save();c.transform(m.a,m.b,m.c,m.d,m.tx,m.ty)
  if(name==='cape'){
   c.translate(14,64);drawCape(c,time,{phase:1,lift:0},0)
  }else{
   if(name==='feet'){
    c.fillStyle='#300848';c.fillRect(-21,-28,42,15)
    c.fillStyle='#673499';c.fillRect(-17,-28,34,14)
   }
   c.drawImage(parts[name],-origins[name].x,-origins[name].y)
  }
  c.restore()
 }
 c.restore()
}
