const fs=require('node:fs'),lines=require('./lines.json')
const flat=lines.flat().map(x=>x/10000), bytes=Buffer.from(new Float32Array(flat).buffer)
const xyz=[0,1,2].map(i=>flat.filter((_,j)=>j%3===i))
const doc={asset:{version:'2.0',generator:'Prelude / Blender spline export'},scenes:[{nodes:[0]}],scene:0,nodes:[{name:'Trace',mesh:0}],meshes:[{primitives:[{mode:1,attributes:{POSITION:0},indices:1}]}],buffers:[{}],bufferViews:[{buffer:0,byteLength:bytes.length}],accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:flat.length/3,min:xyz.map(a=>Math.min(...a)),max:xyz.map(a=>Math.max(...a))}]}
const indices=Buffer.from(new Uint16Array(Array.from({length:flat.length/3},(_,i)=>[i,i%63===62?i-62:i+1]).flat()).buffer)
doc.buffers[0].byteLength=bytes.length+indices.length
doc.bufferViews.push({buffer:0,byteOffset:bytes.length,byteLength:indices.length})
doc.accessors.push({bufferView:1,componentType:5123,type:'SCALAR',count:indices.length/2})
let json=JSON.stringify(doc); json=json.padEnd(Math.ceil(json.length/4)*4)
const ints=(...a)=>Buffer.from(new Uint32Array(a).buffer),bin=Buffer.concat([bytes,indices])
const file=Buffer.concat([ints(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),Buffer.from(json),ints(bin.length,0x004e4942),bin])
fs.writeFileSync('public/prelude.glb',file)
require('gltf-validator').validateBytes(file).then(r=>console.log(r.issues))
