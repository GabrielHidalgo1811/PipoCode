import {explain} from './app/feedback.ts'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
for(const [code,line,title] of [
 ['print Hola',1,/paréntesis/],
 ['print(Hola)',1,/variable/],
 ['for i in range(3):\nprint(i)',2,/espacios/],
 ['def dividir(x):\n    return 4/x\ndividir(0)',2,/cero/],
 ['if True\n    print(1)',1,/dos puntos/],
 ['x=[1]\nprint(x[3])',2,/posición/],
 ['print("5"+2)',1,/mezclando/]
]){
 const trace=spawnSync('python',['-c',code],{encoding:'utf8'}).stderr
 const result=explain(trace,code)
 assert.equal(result.line,line)
 assert.match(result.title,title)
 if(code==='print Hola')assert.equal(result.example,'print("Hola")')
}
const p=explain('PythonError: Traceback\n  File "<exec>", line 3, in <module>\n  File "/pandas/core/frame.py", line 999\nKeyError: \'precioo\'',"import pandas as pd\ndf=pd.read_csv('ventas.csv')\nprint(df['precioo'])",true)
assert.equal(p.line,3)
assert.match(p.title,/precioo/)
assert.equal(explain('Network error','print(1)').line,0)
console.log('9 OK')
