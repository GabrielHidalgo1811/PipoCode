import fs from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {spawnSync} from 'node:child_process'
function load(name,imports={}){
 const mod={}
 new Function('exports','require',ts.transpile(fs.readFileSync('app/'+name+'.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(mod,k=>imports[k])
 return mod
}
const levels=load('levels')
const {course}=load('course',{'./levels':levels})
assert.equal(course.length,30)
for(const item of course){
 assert.equal(new Set(item.options).size,3)
 assert.ok(item.options.includes(item.goal))
 assert.equal(item.tasks.length,3)
 for(const t of item.tasks)assert.ok(t.prompt&&t.answer&&t.hint)
}
const check=fs.readFileSync('public/python-worker.js','utf8').split('py.runPython(`')[1].split('`')[0]
for(const [src,expect] of [['print(10)',true],['x=10\nprint(x)',false],['print(2*5)',false],['print("a")\nprint("b")',true]]){
 const script='_student_source='+JSON.stringify(src)+'\n'+check.replace('bool(_nodes)','result=bool(_nodes)')+'\nprint(result)'
 const run=spawnSync('python',['-c',script],{encoding:'utf8'})
 assert.equal(run.stdout.trim(),expect?'True':'False',run.stderr)
}
console.log('30 preguntas, 90 retos y 4 casos de validación OK')
const page=fs.readFileSync('app/page.tsx','utf8')
const award=page.slice(page.indexOf('function award()'),page.indexOf('function clearFeedback'))
const simulate=new Function('stage','records','elapsed',`
const level=0,owner=null,started={current:0},performance={now:()=>0}
let result
const summary=x=>result=x,window={scrollTo(){}},save=()=>{},D=()=>{},localStorage={setItem(){}},storage='test'
`+ts.transpile(award,{target:ts.ScriptTarget.ES2022})+`
award();return [result,records[1]]`)
for(const stars of [1,2,3]){
 const [result]=simulate(stars,{}, {current:62000})
 assert.deepEqual(result,{stars,seconds:62})
}
const [,best]=simulate(1,{1:{stars:3,seconds:91}},{current:5000})
assert.equal(best.stars,3)
console.log('Puntuaciones y conservación de récord OK')
