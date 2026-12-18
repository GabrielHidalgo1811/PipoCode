export const names=['Pradera del pudú','Cañón de las decisiones','Archipiélago de listas','Grutas de las funciones','Bosque de Pandas','Cumbre de los datos']
export const routes=[
 [[144,269],[323,148],[495,269],[660,170],[855,228]],
 [[134,152],[288,301],[509,218],[695,308],[849,133]],
 [[131,296],[289,160],[491,208],[693,138],[848,294]],
 [[147,199],[357,300],[494,128],[647,280],[854,184]],
 [[125,310],[317,217],[492,308],[638,152],[857,237]],
 [[145,302],[319,236],[533,308],[685,191],[854,124]]
]
const colors=[
 ['#229eca','#5ce1df','#abea58','#6cc54e','#905137'],
 ['#e37449','#ffa854','#ffdb83','#f5a04d','#a84333'],
 ['#1164ad','#2ee1d3','#91e95d','#47ba71','#faaf51'],
 ['#221b57','#55429d','#be9bf7','#8363d0','#49318c'],
 ['#114a4d','#25946c','#bce961','#68c353','#247547'],
 ['#418ac6','#88def9','#ffffff','#b5edfc','#5482c1']
]
function Panda(){
return <g fill="#20283e">
<ellipse rx="41" ry="10" fill="#12394240"/>
<ellipse cy="-26" rx="31" ry="32"/><ellipse cy="-22" rx="22" ry="20" fill="white"/>
<g className="peek">
<circle cx="-29" cy="-82" r="14"/><circle cx="29" cy="-82" r="14"/>
<ellipse cy="-59" rx="42" ry="35" fill="#fffdf0" stroke="#243342" strokeWidth="3"/>
{[-1,1].map(k=><g key={k} transform={'scale('+k+' 1)'}>
<ellipse cx="16" cy="-60" rx="11" ry="14" transform="rotate(-28 16 -60)"/>
<circle cx="13" cy="-64" r="3.5" fill="white"/><ellipse cx="27" cy="-46" rx="6" ry="3" fill="#ff9f92"/></g>)}
<path d="M-6 -50Q0 -54 6 -50L0 -44Z"/><path d="M-6 -42q6 6 12 0" stroke="#20283e" strokeWidth="2" fill="none"/>
</g>
<path d="M-23 -2L33 -39" stroke="#7fbb25" strokeWidth="7"/><path d="M30 -36q4 -26 27 -19q-5 18 -27 19" fill="#388f34"/>
{[-1,1].map(i=><g key={i}><circle cx={i*25} cy="-24" r="10"/><circle cx={i*16} cy="-4" r="11"/></g>)}
</g>}
function Prop({w}:{w:number}){
return <g><ellipse rx="34" ry="10" fill="#17234c32"/>
{[
<g key="pine"><path d="M0 0v-48" stroke="#84482e" strokeWidth="15"/>{[0,22,41].map((y,i)=><path key={i} transform={'translate(0 -'+y+') scale('+(1-i*.16)+')'} d="M-39 -18Q-14 -46 0 -82Q17 -43 39 -18Q0 4 -39 -18" fill={['#117f58','#19a756','#57c94a'][i]}/>)}</g>,
<g key="cactus" fill="none" strokeLinecap="round"><path d="M0 0V-85M0 -29Q-27 -29 -27 -47V-60M0 -50Q26 -50 26 -70" stroke="#22895e" strokeWidth="19"/><path d="M-4 -4V-79" stroke="#75d977" strokeWidth="5"/><circle cy="-93" r="9" fill="#ff4970"/></g>,
<g key="palm"><path d="M0 0Q-18 -45 0 -88" stroke="#98522f" strokeWidth="14" fill="none"/>{[-75,-32,17,70,125].map((a,i)=><path key={i} transform={'translate(0 -83) rotate('+a+')'} d="M0 0Q-14 -48 49 -42Q21 -34 0 0" fill={i%2?'#088f57':'#43c753'}/>)}</g>,
<g key="gem">{[-30,26,0].map(a=><g key={a} transform={'rotate('+a+') scale('+(a?.65:1)+')'}><path fill="#28defd" d="M0 0L-22 -71L0 -112L22 -71Z"/><path fill="#407ef6" d="M0 0V-112L22 -71Z"/><path fill="#cfffff" d="M-22 -71L0 -112V-71Z"/></g>)}</g>,
<g key="bamboo">{[-14,11,0].map((a,i)=><g key={a} transform={'rotate('+a+') translate(0 '+(i===2?-24:0)+')'}>
<path stroke="#196e42" strokeWidth="15" d="M0 24V-133"/><path stroke="#91ce37" strokeWidth="10" strokeDasharray="28 3" d="M-1 24V-133"/>
{[-100,-65,-30].map(y=><path key={y} transform={'translate(0 '+y+')'} d="M0 0Q-4 -30 -43 -30Q-27 -5 0 0Q10 -31 37 -23Q27 -5 0 0" fill={i===2?'#50b739':'#138047'}/>)}</g>)}</g>,
<g key="peak"><path fill="#5676b9" d="M-65 0L0 -127L65 0Z"/><path fill="#85bdeb" d="M-65 0L0 -127L12 0Z"/><path fill="white" d="M-36 -57L0 -127L36 -57L15 -67L4 -48L-13 -72Z"/></g>
][w]}</g>}
export default function Island({world:w}:{world:number}){
 const pts=routes[w], [sky,water,top,base,rock]=colors[w]
 const path=pts.reduce((d,[x,y],i)=>{
 if(!i)return 'M'+x+' '+y
 const [a,b]=pts[i-1],m=(a+x)/2
 return d+' C'+m+' '+b+' '+m+' '+y+' '+x+' '+y
 },'')
 const spots=[
 [[100,187],[188,154],[241,135],[394,317],[563,165],[735,312],[795,339],[905,184]],
 [[95,323],[194,345],[321,157],[420,188],[537,344],[602,162],[895,380],[905,270]],
 [[73,273],[244,141],[364,144],[511,370],[745,128],[907,251]],
 [[99,141],[249,187],[386,136],[496,342],[575,361],[724,140],[853,321],[904,287]],
 [[64,241],[132,195],[196,162],[260,144],[378,156],[460,123],[526,149],[750,124],[810,132],[933,211],[167,442],[276,447],[625,397],[688,380],[887,391],[960,355]],
 [[82,215],[167,190],[248,151],[446,208],[517,156],[644,352],[793,334],[913,285]]
 ][w]
 return <svg className="land" preserveAspectRatio="none" viewBox="0 0 1000 440" aria-hidden>
<defs>
{[[sky,water],[top,base]].map(([a,b],i)=><linearGradient key={i} id={'paint'+i} x2="0" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>)}
<pattern id="texture" width="83" height="57" patternUnits="userSpaceOnUse"><path d={['M9 17l5 6 4-9','M0 15q19 -11 43 1t40 0','M14 34q8 8 16 0t16 0','M7 15l6 -8 6 8 -6 8Z','M14 40q0 -16 19 -13q-6 14 -19 13','M20 18h12m-6 -6v12'][w]} stroke="#fff" strokeWidth="3" fill="none"/><circle cx="62" cy="41" r="3" fill="#193459"/></pattern>
</defs>
<rect width="100%" height="100%" fill="url(#paint0)"/>
{w===4&&Array.from({length:40},(_,i)=><circle key={i} cx={i*27} cy={i*47%75} r="68" fill={['#103f3d','#176149','#247c49'][i%3]}/>)}
{w===2?pts.map(([x,y],i)=><g key={x}>{[rock,'#fff0ae','url(#paint1)'].map((c,k)=><ellipse key={k} cx={x} cy={y+29-k*14} rx={i===2?107:121} ry="85" fill={c}/>)}</g>):
[rock,base,'url(#paint1)'].map((c,i)=><path key={i} d={path} stroke={c} strokeWidth={[215,190,212,185,252,193][w]} transform={'translate(0 '+[34,13,0][i]+')'} strokeLinecap="round" fill="none"/>)}
<rect width="100%" height="100%" fill="url(#texture)" opacity=".26"/>
{[w===2?'#75442f':'#5a412831',w===2?'#e29952':'#ffdf91','#fff7c6'].map((c,i)=><path key={i} d={path} fill="none" stroke={c} strokeWidth={[47,38,5][i]} strokeDasharray={i===2?'9 15':w===2&&i===1?'12 3':undefined} strokeLinecap={w===2?'butt':'round'}/>)}
{spots.map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+') scale('+(.62+i%4*.13)+')'}><Prop w={w}/></g>)}
{w===4&&[[207,220],[418,380],[775,328]].map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+') scale('+(i===1?.76:1)+')'}><Panda/></g>)}
{w===0&&[[263,305],[566,330],[783,125]].map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}><path d="M0 0V-55" stroke="#784630" strokeWidth="8"/><g className="mill">{[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+')'} d="M0 0L-6 -37H9L3 0" fill="white" stroke="#eb8550" strokeWidth="3"/>)}</g></g>)}
{[0,2].includes(w)&&<g className="flock" fill="none" stroke="white" strokeLinecap="round" strokeWidth="5"><path d="M12 60q12 -10 24 2q12 -12 24 -2M68 38q9 -8 18 1q9 -9 18 -1"/></g>}
{w===5&&Array.from({length:50},(_,i)=><circle key={i} className="snow" cx={i*173%1000} cy="-5" r={2+i%4} fill="white" style={{animationDelay:-i*.57+'s',animationDuration:5+i%4+'s'}}/>)}
{w===1&&[0,1,2].map(i=><path key={i} className="sand" d={'M20 '+(366+i*17)+'q80 -18 170 0'} stroke="#ffe4a7" fill="none" strokeWidth="4" strokeLinecap="round" style={{animationDelay:-i*1.1+'s'}}/>)}
{Array.from({length:23},(_,i)=><g key={i} transform={'translate('+(27+i*173%950)+' '+(40+i*67%364)+')'}><path className="glint" style={{animationDelay:-i*.31+'s'}} fill={w===4?'#fff66c':'#fff'} d="M0 -10L3 -2L9 0L2 3L0 10L-2 2L-9 0L-2 -2Z"/></g>)}
<g transform={'translate('+pts[4].join(' ')+')'}><path d="M0 0V-104" stroke="#593b35" strokeWidth="7"/><path fill="#ff4c58" d="M3 -104h62l-13 17 13 18H3Z"/><path d="M16 -86h26" stroke="white" strokeWidth="9" strokeDasharray="9 5"/></g>
</svg>}
