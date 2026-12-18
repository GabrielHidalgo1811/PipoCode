import {useEffect,useRef,useState} from 'react'

const tunes={
  enter:[392,523],
  hint:[659,880,784],
  retry:[349,294],
  correct:[523,659,784],
  one:[523,659,784,1047],
  two:[523,659,784,988,1175],
  three:[523,659,784,1047,1319,1568],
  finish:[392,523,659,784,659,784,1047,1319,1568,2093]
}
type Cue=keyof typeof tunes
const key='pipocode:sound'
export function useSounds(){
  const [enabled,setEnabled]=useState(true)
  const on=useRef(true)
  const ctx=useRef<AudioContext|null>(null)
  const channel=useRef<GainNode|null>(null)
  useEffect(()=>{
    try{on.current=localStorage.getItem(key)!=='off'}catch{}
    setEnabled(on.current)
    return ()=>{ctx.current?.close().catch(()=>{});ctx.current=null}
  },[])

  // Unlock audio during the click, before the Python worker returns.
  function prepare(){
    if(!on.current||typeof AudioContext==='undefined')return
    try{
      const audio=ctx.current??=new AudioContext()
      if(audio.state==='suspended')void audio.resume().catch(()=>{})
      return audio
    }catch{return}
  }
  function silence(){
    const previous=channel.current
    if(!previous)return
    previous.gain.setTargetAtTime(0,previous.context.currentTime,.006)
    setTimeout(()=>previous.disconnect(),60)
    channel.current=null
  }
  function play(cue:Cue){
    const audio=prepare()
    if(!audio)return
    try{
      silence()
      const bus=audio.createGain()
      channel.current=bus
      bus.connect(audio.destination)
      const notes=tunes[cue]
      const beat=cue==='retry'?.145:cue==='enter'?.07:.105
      const start=audio.currentTime+.01
      notes.forEach((frequency,index)=>{
        const time=start+index*beat
        const duration=index===notes.length-1?.34:.18
        const voice=audio.createOscillator()
        const envelope=audio.createGain()
        voice.type='sine'
        voice.frequency.value=frequency
        envelope.gain.setValueAtTime(0,time)
        envelope.gain.linearRampToValueAtTime(cue==='retry'?.055:.085,time+.012)
        envelope.gain.exponentialRampToValueAtTime(.0001,time+duration)
        voice.connect(envelope).connect(bus)
        voice.start(time)
        voice.stop(time+duration+.01)
      })
    }catch{/* El audio es opcional y nunca debe interrumpir un ejercicio. */}
  }
  function toggle(){
    on.current=!on.current
    setEnabled(on.current)
    try{localStorage.setItem(key,on.current?'on':'off')}catch{}
    if(on.current)play('correct')
    else silence()
  }
  return {enabled,toggle,play,prepare}
}
