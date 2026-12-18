import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const notes=[],prefs=new Map()
let created=0
class Audio {
 constructor(){created++;this.currentTime=0}
 createGain(){return {context:this,connect(){},disconnect(){},gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}}
 createOscillator(){return {frequency:{},connect(g){return g},start(t){notes.push([t,this.frequency.value])},stop(){}}}
}
const mod={}
new Function('exports','require','AudioContext','localStorage',ts.transpile(fs.readFileSync('app/sounds.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(mod,()=>({useRef:current=>({current}),useState:v=>[v,()=>{}],useEffect:f=>f()}),Audio,{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)})
const s=mod.useSounds()
assert.equal(created,0)
for(const [cue,count] of Object.entries({enter:2,hint:3,retry:2,correct:3,one:4,two:5,three:6,finish:10})){
 notes.length=0
 s.play(cue)
 assert.equal(notes.length,count)
 assert.ok(notes.every(([t],i)=>!i||t>notes[i-1][0]))
}
assert.equal(created,1)
s.toggle()
notes.length=0
s.play('correct')
const next=mod.useSounds()
next.play('retry')
assert.equal(notes.length,0)
next.toggle()
assert.equal(notes.length,3)
console.log('8 sonidos, silencio, persistencia y reactivación OK')
