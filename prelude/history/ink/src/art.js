import {Vector3, CatmullRomCurve3, OrthographicCamera, Group, Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export async function sculpture(canvas){
 const glb=await new GLTFLoader().loadAsync('./prelude.glb')
 const points=glb.scene.children[0].geometry.attributes.position
 const curves=[]
 for(let i=0;i<points.count;i+=63){
  const path=Array.from({length:63},(_,j)=>new Vector3().fromBufferAttribute(points,i+j))
  curves.push(new CatmullRomCurve3(path,true).getPoints(315))
 }
 const camera=new OrthographicCamera(-3.6,3.6,3.6,-3.6,.1,50),root=new Group(),matrix=new Matrix4()
 camera.position.z=10
 camera.updateMatrixWorld()
 const ctx=canvas.getContext('2d'),v=new Vector3()
 let seed=4321
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const dust=Array.from({length:20000},()=>{
  const p=curves[Math.floor(rand()*81)][Math.floor(rand()*315)],r=.025+rand()**5*.43
  return [p.x+(rand()-.5)*r,p.y+(rand()-.5)*r,p.z+(rand()-.5)*r,.001+rand()**3*.015]
 })
 return function draw(x,y,z,zoom,fast=false){
  const target=Math.min(fast?710:1600,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio*1.5)))
  if(canvas.width!==target)canvas.width=canvas.height=target
  const w=canvas.width
  root.rotation.set(x,y,z)
  root.updateMatrix()
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrix)
  const a=matrix.elements
  // Project the outermost traces to keep the moving print inside the sleeve.
  let extent=.01
  for(const i of [0,20,40,60,80])for(const p of curves[i]){
    v.copy(p).applyMatrix4(matrix)
    extent=Math.max(extent,Math.abs(v.y),Math.abs(v.x))
  }
  const k=w/2*Math.min(zoom,.785/extent)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,w,w)
  ctx.translate(w*.515,w*.51)
  ctx.scale(k,-k)
  ctx.strokeStyle='#131310'
  ctx.lineJoin='round'
  for(let i=0;i<curves.length;i++){
   ctx.beginPath()
   for(let j=0;j<curves[i].length;j+=fast?3:1){const p=curves[i][j];ctx.lineTo(p.x*a[0]+p.y*a[4]+p.z*a[8],p.x*a[1]+p.y*a[5]+p.z*a[9])}
   ctx.closePath()
   ctx.lineWidth=(.00148+.00105*Math.sin(i/80*Math.PI))*(i%8===0?1.48:1)
   ctx.stroke()
  }
  ctx.fillStyle='rgba(15,14,10,.6)'
  for(let j=0;j<dust.length;j+=fast?12:1){
   const [x,y,z,r]=dust[j]
   v.set(x,y,z).applyMatrix4(matrix)
   ctx.fillRect(v.x,v.y,r*.37,r*.37)
  }
  canvas.dataset.pose=[x,y,z,zoom].map(n=>n.toFixed(3)).join(',')
 }
}
