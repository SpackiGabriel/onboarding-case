import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {dedup,prune,join,weld,resample,simplify,meshopt} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer'
import fs from 'node:fs'
import validator from 'gltf-validator'
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const d=await io.read('edition/source.glb')
await d.transform(dedup(),resample(),prune(),join({keepNamed:false}),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.23,error:.002}),meshopt({encoder:MeshoptEncoder,level:'medium'}))
const target='public/prelude.glb'
await io.write(target,d)
const root=(await io.read(target)).getRoot()
const report=await validator.validateBytes(fs.readFileSync(target))
console.log({size:fs.statSync(target).size,meshes:root.listMeshes().length,actions:root.listAnimations().length,errors:report.issues.numErrors,warnings:report.issues.numWarnings}, report.issues.messages.slice(0,2))
if(root.listAnimations().length!==33||report.issues.numErrors)process.exitCode=1
