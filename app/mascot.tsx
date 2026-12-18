export default function Mascot({mood}:{mood:string}){
const happy=mood==='happy'
const look=mood==='thinking'?-7:mood==='focus'?6:0
return <svg viewBox="0 0 200 202" className={'pipo '+mood} role="img" aria-label="Pipo el pudú">
<ellipse cx="100" cy="190" rx="82" ry="9" fill="#12476625"/>
<g stroke="#472a29" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
<path fill="#0bb9a5" d="M33 170Q19 117 100 112T167 170L147 185H53Z"/>
{[0,1].map(i=><g key={i} transform={i?'translate(200) scale(-1 1)':''}>
<path className="ear" fill="#a45128" d="M64 50Q51 4 9 12Q-4 74 52 77"/>
<path fill="#ffae86" stroke="none" d="M48 57Q44 29 19 25Q17 57 48 57"/>
</g>)}
<path fill="#d77b37" d="M25 95C24 64 41 33 78 26L72 16L97 20L110 7L116 24Q171 30 175 94C185 169 14 169 25 95Z"/>
<path fill="#ffdfac" stroke="none" d="M29 91Q63 120 82 90Q100 71 118 90Q137 120 171 91C177 161 23 161 29 91"/>
{[61,139].map(x=><g key={x}>
<ellipse cx={x} cy="104" rx="11" ry="5" fill="#fa9074" stroke="none"/>
<path d={'M'+(x-8)+' 57q7 -6 15 -3'} fill="none"/>
{happy||(mood==='wink'&&x===61)?<path d={'M'+(x-11)+' 86q11 -19 22 0'} fill="none"/>:<g className="blink"><ellipse cx={x} cy={82+look} rx="12" ry="16" fill="#321e25"/><circle cx={x-4} cy={76+look} r="5" fill="white" stroke="none"/></g>}
</g>)}
<path d="M91 95Q100 91 109 95Q100 110 91 95" fill="#38212a"/>
{mood==='thinking'?<ellipse cx="100" cy="119" rx="6" ry="7" fill="#743331"/>:mood==='retry'?<path d="M89 119Q100 110 111 119" fill="none"/>:mood==='focus'?<path d="M93 114H107"/>:<path d="M87 111Q100 114 113 111Q101 138 87 111Z" fill="#ff767c"/>}
<path fill="#354a74" d="M42 143H158L150 185H50Z"/><path d="M39 186H161" strokeWidth="9"/>
<path d="M94 158l-7 6 7 6m12-12 7 6-7 6" stroke="#72ffda" fill="none"/>
</g></svg>}
