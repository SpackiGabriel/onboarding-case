import * as THREE from 'three'
import fragmentShader from './metal.glsl?raw'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

// The same rig, UV feed and camera samples as the editable Blender timeline.
export async function makePlayer(){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2 unavailable')
 const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.toneMapping=THREE.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.02
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.1,80)
 const [gltf,shots,routes]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./prelude.glb'),fetch('./camera.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync('./routes.png')])
 scene.add(gltf.scene)
 const mixer=new THREE.AnimationMixer(gltf.scene)
 for(const clip of gltf.animations){
  const action=mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play()
 }
 let stock
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  const kind=['','Ruled stock','Rosewood','Pilot amber'].indexOf(m.name)
  o.material=new THREE.ShaderMaterial({
   uniforms:{ink:{value:m.color},metal:{value:m.metalness},rough:{value:m.roughness},kind:{value:kind},leaf:{value:m.map},offsetY:{value:0}},
   vertexShader:`varying vec3 nrm;varying vec3 pos;varying vec2 tex;
    void main(){tex=uv;nrm=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*p;}`,
   fragmentShader,side:THREE.DoubleSide
  })
  if(kind===1)stock=o.material.uniforms
 })
 const leases=stock.leaf.value
 routes.flipY=false;routes.wrapT=leases.wrapT=THREE.RepeatWrapping
 routes.colorSpace=leases.colorSpace=THREE.SRGBColorSpace
 routes.anisotropy=leases.anisotropy=2
 const reed=gltf.scene.getObjectByName('Reed_07'),stop=gltf.scene.getObjectByName('Stop_3')
 let box,quality=1,previous=0,slow=0
 function resize(){
  if(!box)return
  const w=box.clientWidth,h=box.clientHeight
  const d=Math.min(devicePixelRatio,1.65,1080/w)*quality
  renderer.setSize(Math.max(2,Math.round(w*d)),Math.max(2,Math.round(h*d)),false)
  camera.aspect=w/h
 }
 
 function render(target,frame,pointer=0){
  if(box!==target){
   box?.classList.remove('live')
   box=target;box.append(canvas);resize();previous=0
  }
  const now=performance.now()
  if(previous&&now-previous>48)slow++
  if(slow>6&&quality>.65){quality*=.79;slow=0;resize()}
  previous=now
  const n=Math.max(0,Math.min(239,frame-1)),i=Math.floor(n)
  const [x,y,z,a,b,c,l,feed]=shots[i].map((v,j)=>THREE.MathUtils.lerp(v,shots[Math.min(239,i+1)][j],n-i))
  stock.leaf.value=frame>=154?routes:leases
  stock.offsetY.value=-feed
  mixer.setTime(n/24)
  camera.position.set(x+pointer*.68,y,z)
  camera.lookAt(x+a*9,y+b*9,z+c*9)
  camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(18/(l*camera.aspect)))*(frame<95?1.08:1.025)
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  box.classList.add('live')
  canvas.dataset.frame=frame.toFixed(1)
  canvas.dataset.pose=[camera.position.x,reed?.quaternion.x,stop?.position.z,stock.offsetY.value].map(v=>v?.toFixed(3)).join('/')
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();box?.classList.remove('live')})
 return {render,resize,renderer}
}
