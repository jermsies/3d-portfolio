function Trees({ positions, color = '#242e26', shade = '#323d30' }) {
  return positions.map(([x,y,s],i) => <g key={i} transform={'translate('+x+' '+y+') scale('+s+')'}>
    <path d="M-2 0h4v19h-4z" fill="#35372c"/>
    <path d="M0-80l-15 38 8-4-17 34 12-4-19 25 31-9 29 9-15-25 11 5-18-37 9 5z" fill={color}/>
    <path d="M0-80l-15 38 8-4-17 34 12-4-19 25 31-9z" fill={shade}/>
  </g>)
}

function Grain({ id }) {
  return <g pointerEvents="none">
    <defs><filter id={'grain-'+id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/>
    </filter></defs>
    <path d="M0 0h520v285H0z" filter={'url(#grain-'+id+')'} opacity=".105"/>
  </g>
}

function HouseArt() {
  return <>
    <defs><linearGradient id="house-sky" x2="0" y2="1"><stop stopColor="#26322e"/><stop offset="1" stopColor="#77806d"/></linearGradient></defs>
    <path d="M0 0h520v285H0z" fill="url(#house-sky)"/>
    <circle cx="402" cy="49" r="25" fill="#b5b496"/>
    <path d="M0 107l55-26 50 17 64-34 60 29 55-23 71 34 61-22 104 27v176H0z" fill="#4b574a"/>
    <Trees positions={[[5,144,1.4],[40,137,.9],[75,148,1.1],[114,137,.8],[150,143,.7],[370,140,.9],[411,139,1.2],[455,151,1.5],[503,148,1.6]]}/>
    <path d="M0 151l105-15 112 8 102-10 201 13v138H0z" fill="#303c30"/>
    <path d="M234 166l44-1 102 120H101z" fill="#555642"/>
    <path d="M145 140l88-62 91 51v53l-91 39-88-44z" fill="#615b46"/>
    <path d="M233 140l91-11v53l-91 39z" fill="#3f4233"/>
    <path d="M131 141l99-80 109 63-15 13-94-57-85 72z" fill="#373d32"/>
    <path d="M145 141l85-61 3 60z" fill="#6a604a"/>
    <path d="M275 94l9 5v-22l-9-5z" fill="#3e4134"/>
    <path d="M157 149l20 6v24l-20-7zM205 163l19 5v23l-19-6zM265 155l19-5v24l-19 6z" fill="#bb9657"/>
    <path d="M167 152v25m-10-15 20 6m38-3v22m-10-14 19 5m51-25v25m-10-12 19-5" stroke="#594832" strokeWidth="3"/>
    <path d="M183 159l17 6v35l-17-7z" fill="#282d24"/>
    <path d="M131 179l99 44 103-42-1 6-101 43-100-45z" fill="#424637"/>
    <path d="M0 245l73-26 51 6-52 60H0zM520 207l-70 20-49 58h119z" fill="#273227"/>
    <Grain id="house"/>
  </>
}

function SignalArt() {
  return <>
    <defs><linearGradient id="signal-sky" x2="0" y2="1"><stop stopColor="#282c2c"/><stop offset="1" stopColor="#77796a"/></linearGradient></defs>
    <path d="M0 0h520v285H0z" fill="url(#signal-sky)"/>
    <path d="M0 135l55-23 54 7 77-40 64 33 53-25 88 32 76-29 53 24v171H0z" fill="#51594c"/>
    <path d="M0 169l84-31 83 13 67-14 91 19 91-29 104 27v131H0z" fill="#394236"/>
    <Trees positions={[[5,182,.9],[39,177,.8],[73,181,1.1],[112,172,.7],[155,179,.7],[373,171,.8],[414,175,.9],[465,174,1.2],[505,181,1.2]]} color="#252e28" shade="#303b30"/>
    <path d="M0 192l165-14 101 6 112-10 142 12v99H0z" fill="#30382e"/>
    <path d="M231 227l23-151 13 0 25 151m-60 0 55-30-46-22 37-22-29-19 23-18-19-14m36 125-52-30 45-22-36-22 29-19-23-18" fill="none" stroke="#242c25" strokeWidth="4"/>
    <path d="M246 91h29m-26-13h24m-12 0V45m-22 46-12 19m51-19 10 19" fill="none" stroke="#252c25" strokeWidth="3"/>
    <circle cx="261" cy="44" r="8" fill="#bc6c4c" opacity=".24"/>
    <circle cx="261" cy="44" r="3" fill="#d88a62"/>
    <path d="M0 246l102-23 112 13 118-14 188 23v40H0z" fill="#272f26"/>
    <Grain id="signal"/>
  </>
}

function ValleyArt() {
  return <>
    <defs><linearGradient id="valley-sky" x2="0" y2="1"><stop stopColor="#303c3a"/><stop offset="1" stopColor="#808576"/></linearGradient></defs>
    <path d="M0 0h520v285H0z" fill="url(#valley-sky)"/>
    <path d="M0 84l57-47 46 34 62-41 72 60 56-30 61 34 67-50 99 46v195H0z" fill="#626c5e"/>
    <path d="M0 63l70 37 55-17 71 52 71-21 73 15 59-53 50 8 71-51v252H0z" fill="#424e40"/>
    <path d="M0 101l75 31 62 29 58 21-76 103H0z" fill="#303d30"/>
    <path d="M520 91l-89 35-75 48-67 19 83 92h148z" fill="#364335"/>
    <path d="M0 114l75 18-31 19zM75 132l62 29-47 3zM520 91l-89 35 40 6zM431 126l-75 48 62-17z" fill="#4c5946"/>
    <path d="M231 153c33 18 70 22 72 37 3 19-91 38-105 95h103c-5-41 61-76 47-99-15-24-65-31-117-33z" fill="#66634b"/>
    <path d="M234 154c41 20 85 27 86 41 1 21-64 41-68 90" fill="none" stroke="#858065" strokeWidth="2" opacity=".6"/>
    <Trees positions={[[15,202,1.4],[54,191,1.1],[93,183,.9],[128,174,.7],[164,169,.5],[359,173,.6],[390,181,.9],[430,184,1.1],[475,191,1.3],[515,205,1.4]]}/>
    <Grain id="valley"/>
  </>
}

export default function ProjectArt({ id }) {
  return <svg viewBox="0 0 520 285" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {id === 'nightfall' ? <HouseArt/> : id === 'signal' ? <SignalArt/> : <ValleyArt/>}
  </svg>
}
