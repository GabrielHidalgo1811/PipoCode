importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
const ready=loadPyodide();
self.onmessage=async ({data})=>{try{const py=await ready;if(data.pandas){await py.loadPackage('pandas');for(const name of ['ventas.csv','clima.csv','voley.csv']){const response=await fetch('/datasets/'+name);if(!response.ok)throw Error('No se pudo cargar '+name);py.FS.writeFile(name,await response.text());}}let out=[];py.setStdout({batched:s=>out.push(s)});py.setStderr({batched:s=>out.push(s)});const scope=py.toPy({});try{await py.runPythonAsync(data.code,{globals:scope});let literalOnly=false
if(data.checkWork){
  scope.set('_student_source',data.code)
  literalOnly=py.runPython(`
import ast
_nodes = ast.parse(_student_source).body
bool(_nodes) and all(
    isinstance(n, ast.Expr) and isinstance(n.value, ast.Call)
    and isinstance(n.value.func, ast.Name) and n.value.func.id == "print"
    and all(isinstance(arg, ast.Constant) for arg in n.value.args)
    for n in _nodes
)
`,{globals:scope})
}
self.postMessage({literalOnly,output:out.join('\n')});}finally{scope.destroy();}}catch(e){self.postMessage({error:String(e)});}};