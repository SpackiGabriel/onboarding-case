// Preserve the same camera, Blender animation and data clock on software GPUs.
export function softwarePlayback(){
 const cache=new WeakMap()
 function track(box){
  if(cache.has(box))return cache.get(box)
  const id=Number(box.parentElement.dataset.id)
  const movie=document.createElement('video')
  movie.muted=true;movie.playsInline=true;movie.disablePictureInPicture=true
  movie.setAttribute('aria-hidden','true')
  movie.onloadeddata=()=>{box.classList.add('sampled')}
  movie.onerror=()=>{movie.hidden=true;box.classList.remove('sampled')}
  movie.src='./movement'+id+'.mp4'
  movie.preload='auto';box.append(movie)
  cache.set(box,movie)
  return movie
 }
 return {
  track,
  render(box,frame,pointer,progress,duration){
   const v=track(box)
   if(v.paused&&!v.error&&Math.abs(v.currentTime-duration*progress)>.009)v.currentTime=duration*progress
   v.dataset.frame=frame.toFixed(1)
   v.style.objectPosition=(50+pointer*30)+'% center'
  },
  resize(){}
 }
}
export function softwareGPU(){
 const gl=document.createElement('canvas').getContext('webgl2')
 if(!gl)return true
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const name=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 return /swiftshader|llvmpipe|software|softpipe/i.test(name)
}
