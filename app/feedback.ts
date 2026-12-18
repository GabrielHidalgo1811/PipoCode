export function explain(trace:string, code:string, pandas=false){
  const lines=code.split('\n')
  // Pyodide adds internal frames before and sometimes after the student's code.
  const frame=Array.from(trace.matchAll(/File "<(?:exec|string|module|input)>", line (\d+)/g)).pop()
  const n=Number(frame?.[1])
  const line=n>0 && n<=lines.length?n:0
  const source=lines[line-1]?.trim()||''
  const error=Array.from(trace.matchAll(/^(\w+Error):\s*(.*)$/gm)).pop()
  const type=error?.[1], msg=error?.[2]||''
  const help=(title:string,tip:string,example='')=>({line,source,title,tip,example,trace})
  const name=msg.match(/'([^']+)'/)?.[1]||''
  if(type==='SyntaxError'){
    const arg=source.match(/^print\s+(.+)/)?.[1]
    if(arg){
      const text=/^[\p{L} ]+$/u.test(arg)&&!code.split('\n').slice(0,line-1).some(l=>l.split('=')[0].trim()===arg)
      return help('Faltan los paréntesis de print()',text?'Escribe lo que quieres mostrar entre paréntesis. Si es un mensaje, ponlo entre comillas para que Python lo lea como texto. Sin ellas buscará una variable con ese nombre.':'Coloca lo que quieres mostrar dentro de los paréntesis de print().', 'print('+(text?JSON.stringify(arg):arg)+')')
    }
    if(msg.includes("expected ':'"))return help('Faltan los dos puntos','Termina la cabecera del bloque con dos puntos. Escribe las instrucciones debajo con cuatro espacios.',source.replace(/\s*#.*/,'')+':')
    if(/unterminated string/.test(msg))return help('El texto quedó abierto','Cierra el mensaje con el mismo tipo de comilla que usaste al empezar.', 'print("Hola")')
    if(/never closed|unmatched|does not match/.test(msg))return help('Hay signos sin pareja','Revisa que cada apertura tenga su cierre, empezando por la más interna.','print(len([1, 2]))')
    return help('Python no entiende cómo está escrita esta instrucción','Revisa las comillas, los signos y los operadores de esta línea y de la anterior. Compáralos con el ejemplo de la lección.')
  }
  if(type==='IndentationError'||type==='TabError')return help('Revisa los espacios al comienzo de la línea',msg.includes('unexpected')?'Quita los espacios sobrantes y alinea la instrucción con las del mismo bloque.':'Después de los dos puntos, desplaza las instrucciones del bloque cuatro espacios. Evita mezclar espacios y tabulaciones.','for n in [1, 2]:\n    print(n)')
  if(type==='NameError'){
    if(name==='pd'&&pandas)return help('Python todavía no conoce pd','Importa Pandas al principio del programa antes de usar pd.','import pandas as pd')
    if(['prnt','pint','pritn','Print','prin'].includes(name))return help('¿Quisiste escribir print?', 'Python distingue mayúsculas y minúsculas. Escribe print en minúsculas.',source.replace(name,'print'))
    if(source==='print('+name+')')return help('Python buscó una variable llamada '+name,'Si quieres mostrar texto, usa comillas. Si es una variable, asígnale un valor antes de usarla y revisa las mayúsculas.', 'print('+JSON.stringify(name)+')')
    return help('Python no reconoce '+(name||'este nombre'),'Comprueba cómo lo escribiste y asegúrate de definirlo antes de usarlo.','precio = 500\nprint(precio)')
  }
  if(type==='KeyError')return help('No se encontró la clave '+msg,pandas?'Si buscas una columna, mira los nombres exactos en «Explorar archivos CSV». Revisa espacios y mayúsculas. Si usas .loc, comprueba las etiquetas del índice.':'Comprueba las claves del diccionario antes de consultar una de ellas.',pandas?'print(df.columns.tolist())':"producto = {'precio': 500}\nprint(producto['precio'])")
  if(type==='IndexError')return help('Esa posición no existe','La primera posición es 0. Si hay tres elementos, puedes pedir 0, 1 o 2. Comprueba también si la lista o tabla está vacía.',pandas?'print(len(df))':"print(['a', 'b'][1])")
  if(type==='ZeroDivisionError')return help('No se puede dividir por cero','Comprueba el divisor antes de calcular. Al sacar un promedio, revisa si hay datos.', 'if cantidad != 0:\n    print(total / cantidad)')
  if(type==='TypeError'&&/str/.test(msg)&&/int|float/.test(msg))return help('Estás mezclando texto y números','Para hacer una suma convierte el texto numérico con int() o float(). Para unirlo como texto, usa str().','print(int("5") + 2)')
  if(type==='TypeError')return help('Esta operación no acepta esos valores','Revisa qué tipo de dato recibe cada función y cuántos argumentos le pasas.','print(type(5))')
  if(type==='ValueError')return help('El valor no tiene el formato esperado',/int\(|float/.test(msg)?'Busca letras, espacios vacíos o decimales antes de convertir el valor a número.':'Comprueba los valores y el tamaño de los datos que entregas a la operación.')
  if(type==='FileNotFoundError')return help('No encontré ese archivo','Revisa el nombre y la extensión. Están disponibles ventas.csv, clima.csv y voley.csv en las lecciones de Pandas.',"df = pd.read_csv('ventas.csv')")
  if(type==='AttributeError')return help('Este dato no tiene esa propiedad o método','Comprueba el nombre después del punto y revisa si estás trabajando con la tabla, una columna o un solo valor.')
  if(type==='ModuleNotFoundError')return help('No se encontró esa biblioteca',pandas?'Revisa el nombre de la biblioteca que importaste.':'Pandas se carga desde el nivel 21. Para esta lección puedes usar Python básico.')
  return line?help('La ejecución se detuvo aquí','Revisa los valores que llegan a esta línea. Prueba mostrarlos con print() justo antes de la instrucción.'):help('No pude completar la ejecución','Vuelve a intentar y comprueba la conexión. Si persiste, consulta el detalle técnico.')
}
