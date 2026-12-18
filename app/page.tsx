'use client';
import {useEffect,useState,useRef} from 'react';
import {createClient,Session} from '@supabase/supabase-js';
import {titles,lessons} from './levels';
import Island,{names,routes} from './island';
import {explain} from './feedback';
import {course} from './course'
type Score={stars:number,seconds:number}
type Scores=Record<number,Score>
const difficulty=['Fácil','Medio','Difícil']
function clock(seconds:number){return Math.floor(seconds/60)+' min '+seconds%60+' s'}
function Stars({count}:{count:number}){return <span className="stars" aria-label={count+' de 3 estrellas'}>{'★'.repeat(count)}<i>{'☆'.repeat(3-count)}</i></span>}
import {useSounds} from './sounds';
import Mascot from './mascot';
const worlds=['Mis primeros pasos','Tomar decisiones','Organizar información','Pensar como programador','Descubrir Pandas','Analizar datos'];
const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, ''),key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
declare global {
 interface Window { pipoClient?: ReturnType<typeof makeClient> }
}
function makeClient(endpoint:string,publicKey:string){return createClient(endpoint,publicKey)}
const db=typeof window!=='undefined'&&url&&key?(window.pipoClient??=makeClient(url,key)):null;
export default function Home(){
const sound=useSounds()
const [session,S]=useState<Session|null>(null),[email,E]=useState(''),[password,P]=useState(''),[notice,N]=useState(''),[done,D]=useState<number[]>([]),[level,L]=useState(0),[stage,T]=useState(0),[code,C]=useState(lessons[0].guided),[output,O]=useState(''),[busy,B]=useState(false),[passed,Q]=useState(false);
const editor=useRef<HTMLTextAreaElement>(null)
const [problem,report]=useState<ReturnType<typeof explain>|null>(null)
const [different,compare]=useState(false)
const [quiz,ask]=useState(false),[choice,choose]=useState('')
const [result,summary]=useState<Score|null>(null)
const [records,save]=useState<Scores>({})
const [warning,warn]=useState('')
const started=useRef(0),elapsed=useRef(0)
const lesson=course[level], task=lesson.tasks[Math.max(0,stage-1)]
const expected=stage===0?lessons[level].guidedAnswer:task.answer
const tip=stage?task.hint:lessons[level].hint
const owner=session?.user.id
const storage='pipocode:stars:v1:'+(owner||'guest')
function home(){stop();showMap(true);N('');summary(null);ask(false)}
function begin(step:number){
 T(step);ask(false);summary(null);clearFeedback();setHint(false);C('');O('');Q(false);N('')
 if(step>1)started.current=performance.now()
 window.scrollTo(0,0)
}
function award(){
 elapsed.current+=performance.now()-started.current
 const score={stars:stage,seconds:Math.max(1,Math.round(elapsed.current/1000))}
 summary(score);window.scrollTo(0,0)
 const best=records[level+1]
 if(!best||best.stars<stage||(best.stars===stage&&score.seconds<best.seconds)){
 const updated={...records,[level+1]:score}
 save(updated)
 try{localStorage.setItem(storage,JSON.stringify(updated))}catch{warn('No se pudo guardar la marca en este navegador.')}
 }
 D(old=>Array.from(new Set([...old,level+1])))
 if(owner&&db&&stage===1){
 db.from('user_progress').upsert({user_id:owner,level:level+1},{onConflict:'user_id,level',ignoreDuplicates:true})
 .then(({error})=>{if(error)warn('No se pudo sincronizar el nivel con Supabase.')})
 }
}
function clearFeedback(){report(null);compare(false)}
function locate(){
 const el=editor.current
 if(!problem?.line||!el)return
 const lines=code.split('\n')
 const start=lines.slice(0,problem.line-1).reduce((n,l)=>n+l.length+1,0)
 el.focus()
 el.setSelectionRange(start,start+lines[problem.line-1].length)
 el.scrollTop=Math.max(0,(problem.line-3)*24)
}
const [hint,setHint]=useState(false)
const [map,showMap]=useState(true),[world,setWorld]=useState(0)
const start=world*5
const next=titles.findIndex((_,i)=>!done.includes(i+1))
const current=next<0?29:next
const worker=useRef<Worker|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
const [pending,setPending]=useState(false)
const [message,setMessage]=useState('')
const [connection,setConnection]=useState('')
const [register,setRegister]=useState(false)
const dialog=useRef<HTMLDialogElement>(null)
useEffect(()=>{
 if(!db)return
 const {data}=db.auth.onAuthStateChange((_,session)=>{
   S(session)
   if(session)P('')
 })
 return ()=>data.subscription.unsubscribe()
},[])
async function showAccount(){
 setMessage('');setRegister(false);dialog.current?.showModal()
 if(!url||!key){setConnection('Esta versión se compiló sin '+[!url&&'NEXT_PUBLIC_SUPABASE_URL',!key&&'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'].filter(Boolean).join(' y ')+'. Revisa las variables de Production en Vercel y vuelve a desplegar.');return}
 setConnection('Comprobando conexión…')
 try{
   const response=await fetch(url+'/auth/v1/settings',{headers:{apikey:key},signal:AbortSignal.timeout(8000)})
   if(!response.ok){setConnection(response.status===401?'Supabase rechazó la clave pública.':'Supabase no está disponible.');return}
   const settings=await response.json()
   setConnection(!settings.external?.email?'El acceso por correo está desactivado.':settings.disable_signup?'Registro cerrado. Puedes entrar con una cuenta existente.':'Conexión con Supabase verificada.')
 }catch{setConnection('No se pudo verificar la conexión. Revisa tu red e intenta entrar.')}
}
useEffect(()=>{
 let local:Scores={}
 try{local=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{}
 save(local);D(Object.keys(local).map(Number));warn('');home()
 if(!owner||!db)return
 let active=true
 db.from('user_progress').select('level').eq('user_id',owner).then(({data,error})=>{
 if(!active)return
 if(error)warn('Solo se muestra el progreso de este navegador.')
 else D(old=>Array.from(new Set([...old,...(data||[]).map(x=>x.level)])))
 })
 return ()=>{active=false}
},[owner,storage]);
function stop(){worker.current?.terminate();worker.current=null;if(timer.current)clearTimeout(timer.current);B(false);}
useEffect(()=>()=>{worker.current?.terminate();if(timer.current)clearTimeout(timer.current)},[]);
function open(i:number){sound.play('enter');started.current=performance.now();elapsed.current=0;summary(null);ask(false);choose("");window.scrollTo(0,0);clearFeedback();setHint(false);showMap(false);setWorld(Math.floor(i/5));N("");stop();L(i);T(0);C(lessons[i].guided);O('');Q(false);}
function run(){sound.prepare();clearFeedback();setHint(false);N('');stop();B(true);Q(false);O('Preparando Python…');const w=new Worker('/python-worker.js');worker.current=w;timer.current=setTimeout(()=>{stop();O('Tiempo agotado. Revisa si hay un ciclo infinito.');},90000);w.onerror=()=>{stop();O('No se pudo cargar Python. Revisa tu conexión.');};w.onmessage=({data})=>{
 if(worker.current!==w)return
 stop()
 if(data.error){sound.play('retry');report(explain(String(data.error),code,level>=20));O('');return}
 const value=String(data.output??'')
 O(value||'(Sin salida)')
 const ok=value.trim()===expected
 if(ok&&data.literalOnly){sound.play('retry');
 N('El resultado coincide. Ahora usa el concepto del nivel en vez de escribir directamente la respuesta. '+tip)
 setHint(true)
 return
 }
 compare(!ok)
 Q(ok)
 if(!ok)sound.play('retry')
 else if(!stage)sound.play('correct')
 else {
   sound.play(level===29&&stage===3?'finish':stage===1?'one':stage===2?'two':'three')
   award()
 }
};w.postMessage({code,pandas:level>=20,checkWork:stage>0&&level>0});}

async function auth(){
 if(pending)return
 if(!db){setMessage('El acceso aún no está disponible. Vuelve a cargar la página.');return}
 setPending(true);setMessage('')
 try{
   const credentials={email:email.trim(),password}
   const {data,error}=register
    ?await db.auth.signUp({...credentials,options:{emailRedirectTo:window.location.origin+'/'}})
    :await db.auth.signInWithPassword(credentials)
   if(error){
     const errors:Record<string,string>={
       invalid_credentials:'El correo o la contraseña son incorrectos.',
       email_not_confirmed:'Confirma tu correo antes de entrar.',
       weak_password:'Prueba una contraseña más larga y variada.',
       user_already_exists:'Ya existe una cuenta. Prueba iniciar sesión.',
       signup_disabled:'El registro está desactivado.',
       email_address_invalid:'Revisa el formato del correo.'
     }
     setMessage(errors[error.code||'']||(error.status===429?'Demasiados intentos. Espera unos minutos.':error.status===0||error.name==='AuthRetryableFetchError'?'No se pudo conectar con Supabase. Revisa tu red.':'No se pudo completar la solicitud. Revisa los datos y vuelve a intentarlo.'))
     return
   }
   P('')
   if(data.session){dialog.current?.close();N('¡Bienvenido a PipoCode!')}
   else {setRegister(false);setMessage('Revisa tu correo para confirmar la cuenta antes de entrar.')}
 }catch{setMessage('No se pudo conectar con Supabase. Inténtalo nuevamente.')}
 finally{setPending(false)}
}
async function logout(){
 if(!db||pending)return
 setPending(true)
 try{
   const {error}=await db.auth.signOut({scope:'local'})
   if(error)setMessage('No se pudo cerrar la sesión. Vuelve a intentarlo.')
   else{E('');P('');dialog.current?.close()}
 }catch{setMessage('No se pudo cerrar la sesión. Revisa tu conexión.')}
 finally{setPending(false)}
}

const mood=busy?'thinking':passed?'happy':hint?'wink':problem||output?'retry':stage?'focus':'normal'
return <><header><strong><b>&lt;/&gt;</b> Pipo<span>Code</span></strong>
<button onClick={home}>Mapa</button>
<button className="audioToggle" aria-label="Efectos de sonido" aria-pressed={sound.enabled} title={sound.enabled?'Silenciar sonidos':'Activar sonidos'} onClick={sound.toggle}>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/>
<path d={sound.enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg></button>
<span className="xp">⚡ {done.length*20} XP</span>
<button onClick={showAccount}>{session?'Perfil':'Entrar'}</button></header>
<main>{warning&&<p role="alert">{warning}</p>}{map?<section>
<div className="heading"><button aria-label="Mundo anterior" disabled={!world} onClick={()=>{N('');setWorld(world-1)}}>‹</button>
<div><small>MUNDO {world+1} DE 6</small><h1>{names[world]}</h1><span>{worlds[world]} · Niveles {start+1}–{start+5}</span></div>
<button aria-label="Mundo siguiente" disabled={world===5} onClick={()=>{N('');setWorld(world+1)}}>›</button></div>
<div className="sea"><Island key={world} world={world}/>
{routes[world].map(([x,y],j)=>{const left=x/10,top=y/4.4;
const i=start+j, won=done.includes(i+1),locked=i>current&&!won
return <button key={i} className={'node '+(won?'won':locked?'locked':'active')} style={{left:left+'%',top:top+'%'}} disabled={locked} title={titles[i]} aria-label={'Nivel '+(i+1)+' '+titles[i]} onClick={()=>open(i)}>
{won?'✓':locked?<svg viewBox="0 0 24 24" width="46%"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 12V8a5 5 0 0110 0v4" fill="none" stroke="currentColor" strokeWidth="3"/></svg>:i+1}
{records[i+1]&&<Stars count={records[i+1].stars}/>}{!locked&&<em>{titles[i]}</em>}</button>})}</div>
<div className="guide"><Mascot key={world} mood={notice.includes("XP")||notice.includes("completada")?"happy":world===4?"wink":world%2?"focus":"normal"}/><div><small>{notice||'PIPO TE GUÍA'}</small>
<h2>{next<0?'¡Completaste los 30 niveles!':world>Math.floor(current/5)?'Completa primero el nivel '+(current+1):'Nivel '+(current+1)+' · '+titles[current]}</h2>
{world===4&&<p>¡Los pandas te esperan! En el nivel 21 leerás tu primer archivo CSV con Pandas. Después aprenderás a explorar columnas y filtrar filas.</p>}<progress max="30" value={done.length}/> {done.length}/30</div>
<button onClick={()=>open(current)}>{next<0?'Repasar':current?'Continuar':'Empezar'} →</button></div>
{Object.keys(records).length>0&&<details><summary>Mis mejores marcas en este navegador</summary>
{titles.map((title,i)=>records[i+1]&&<div className="record" key={i}><b>{i+1}. {title}</b><Stars count={records[i+1].stars}/>{clock(records[i+1].seconds)}</div>)}</details>}
</section>:result?<section className="lesson card score" role="status">
<Mascot mood="happy"/><small>NIVEL {level+1} · {difficulty[stage-1].toUpperCase()} SUPERADO</small>
<h1>{titles[level]}</h1><Stars count={result.stars}/>
<p><b>Tiempo de esta partida</b> · {clock(result.seconds)}</p>
<p><b>Objetivo</b> · {lesson.goal}</p>
<blockquote>{['¡Tu primera estrella! Ya puedes avanzar. ¿Probamos una variante?', '¡Dos estrellas! Ya sabes aplicar la idea de otra forma. Te queda un reto.', '¡Tres de tres! Resolviste hasta el reto más difícil. ¡Qué gran trabajo!'][stage-1]} <b>— Pipo</b></blockquote>
<p>Mejor marca local · {records[level+1]?.stars} de 3 ★ · {clock(records[level+1]?.seconds||result.seconds)}</p>
<div className="actions">
{stage<3&&<button onClick={()=>begin(stage+1)}>Ir al reto {difficulty[stage].toLowerCase()} →</button>}
<button className="leave" onClick={()=>{home();setWorld(Math.min(5,Math.floor((level+1)/5)))}}>Terminar y volver al mapa</button>
{level<29&&<button className="leave" onClick={()=>open(level+1)}>Siguiente nivel →</button>}</div>
</section>:quiz?<section className="lesson card quiz">
<small>NIVEL {level+1} · COMPRUEBA LO APRENDIDO</small>
<Mascot mood={!choice?'thinking':choice===lesson.goal?'happy':'retry'}/>
<h1>¿Para qué sirve {lesson.topic}?</h1>
{lesson.options.map(option=><button key={option} className={choice===option?choice===lesson.goal?'right':'wrong':''} disabled={choice===lesson.goal} onClick={()=>{sound.play(option===lesson.goal?'correct':'retry');choose(option)}}>{option}</button>)}
<p role="status">{choice===lesson.goal?'¡Exacto! Cada reto vale una estrella. Con la primera puedes avanzar.':choice?'Inténtalo otra vez. '+lessons[level].explain:'Elige una respuesta. Puedes intentarlo las veces que necesites.'}</p>
{choice===lesson.goal&&<button onClick={()=>begin(1)}>Empezar el reto fácil →</button>}
</section>:<section className="lesson"><button onClick={home}>← Volver al mapa</button><div className="hero"><Mascot mood={mood}/><div><small>MUNDO {Math.floor(level/5)+1} · NIVEL {level+1}</small><h1>{titles[level]}</h1><p>{busy?'Estoy revisando tu código…':hint?tip:problem?problem.title:!passed&&output?'Revisemos el resultado juntos. Puedes pedir una pista.':passed?"¡Lo lograste! Cada intento te hace mejor.":"¡Hola! Soy Pipo. Aprendamos juntos, una línea a la vez."}</p><div className="meter" role="progressbar" aria-valuenow={done.length} aria-valuemin={0} aria-valuemax={30}><i style={{width:(done.length/30*100)+"%"}}/></div></div></div><div className="card"><h2>1. Descubre</h2><p>{lessons[level].explain}</p><pre>{lessons[level].example}</pre></div><div className="card"><h2>{stage===0?'2. Practica conmigo':'Reto '+stage+' de 3 · '+difficulty[stage-1]}</h2><p>{stage===0?'Ejecuta el ejemplo. Para avanzar, la salida debe coincidir con la del código inicial.':task.prompt}</p>{stage>0&&<><Stars count={stage-1}/><p>Salida que debes conseguir</p><pre>{expected}</pre></>}{level>=20&&<Preview/>}<textarea ref={editor} aria-invalid={!!problem} aria-label="Código Python" spellCheck={false} value={code} onChange={e=>{clearFeedback();C(e.target.value);O("");N("");setHint(false);Q(false)}} disabled={busy}/><div className="actions"><button disabled={busy} onClick={run}>▶ Ejecutar Python</button><button disabled={!busy} onClick={()=>{stop();O('Ejecución detenida')}}>Detener</button><button onClick={()=>{sound.play('hint');setHint(true);N(tip)}} disabled={busy||passed}>Pista</button></div><div aria-live="polite">
{problem?<div className="feedback">
<strong>{problem.line?'Línea '+problem.line+' · ':''}{problem.title}</strong>
{problem.source&&<pre>{problem.source}</pre>}
<p>{problem.tip}</p>
{problem.example&&<><b>Ejemplo</b><pre className="example">{problem.example}</pre></>}
{!!problem.line&&<button onClick={locate}>Revisar línea {problem.line}</button>}
<details><summary>Detalle técnico de Python</summary><pre>{problem.trace}</pre></details>
</div>:different?<div className="feedback">
<strong>{output==='(Sin salida)'?'El programa terminó sin mostrar nada.':'Tu programa funciona. Revisemos el resultado.'}</strong>
<p>{output==='(Sin salida)'?'Usa print() para mostrar el resultado.':'Compara los valores, las mayúsculas y los saltos de línea.'}</p>
<b>Tu salida</b><pre>{output}</pre><b>Salida esperada</b><pre className="example">{expected}</pre>
</div>:<pre>{output||'Aquí aparecerá tu resultado.'}</pre>}
</div>{passed&&<button className="success" onClick={()=>{ask(true);choose("");window.scrollTo(0,0)}}>¡Correcto! Continuar →</button>}</div><p role="status">{notice}</p></section>}</main><dialog ref={dialog} onClose={()=>P('')} aria-labelledby="accountTitle">
<button style={{float:"right"}} onClick={()=>dialog.current?.close()}>Cerrar</button>
<h2 id="accountTitle">{session?'Mi perfil':register?'Crear cuenta':'Iniciar sesión'}</h2>
<p role="status" style={{background:"#edfafa",padding:12,borderRadius:12,overflowWrap:"anywhere"}}>{connection}</p>
{session?<><p>{session.user.email}</p><button disabled={pending} onClick={logout}>Cerrar sesión</button></>:
<form onSubmit={event=>{event.preventDefault();void auth()}}>
<p>Los niveles se sincronizan con tu cuenta. Las estrellas y los tiempos se guardan en este navegador. El progreso de invitado queda separado.</p>
<label>Correo<input required type="email" autoComplete="email" name="email" value={email} onChange={e=>E(e.target.value)}/></label>
<label>Contraseña<input required minLength={register?6:1} type="password" name="password" autoComplete={register?'new-password':'current-password'} value={password} onChange={e=>P(e.target.value)}/></label>
<div className="actions">
<button type="submit" disabled={pending||!url||!key}>{pending?'Conectando…':register?'Registrarme':'Entrar'}</button>
<button type="button" className="leave" disabled={pending} onClick={()=>{setRegister(!register);setMessage('');P('')}}>{register?'Ya tengo cuenta':'Crear cuenta'}</button>
</div></form>}
<p role="alert" style={{fontWeight:700}}>{message}</p>
</dialog></>;}

function Preview(){
 const [file,select]=useState('ventas')
 const [csv,load]=useState('')
 useEffect(()=>{
 let active=true
 load('')
 fetch('/datasets/'+file+'.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{if(active)load(t.trim())}).catch(()=>{if(active)load('No se pudo abrir el archivo')})
 return ()=>{active=false}
 },[file])
 return <details><summary>Explorar archivos CSV</summary>
 {['ventas','clima','voley'].map(f=><button key={f} aria-pressed={file===f} onClick={()=>select(f)}>{f}.csv</button>)}
 <table><tbody>{csv.split(/\r?\n/).map((line,i)=><tr key={i}>{line.split(',').map((v,j)=>i?<td key={j}>{v||'Sin dato'}</td>:<th key={j}>{v}</th>)}</tr>)}</tbody></table>
 <pre>import pandas as pd{'\n'}df = pd.read_csv('{file}.csv')</pre></details>
}

