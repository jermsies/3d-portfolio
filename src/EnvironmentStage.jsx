import { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const random = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

function skyTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 480; canvas.height = 320
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 320)
  sky.addColorStop(0, '#222c2a')
  sky.addColorStop(.43, '#596359')
  sky.addColorStop(.65, '#6b7364')
  sky.addColorStop(1, '#303a33')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 480, 320)
  const halo = ctx.createRadialGradient(358, 66, 12, 358, 66, 72)
  halo.addColorStop(0, 'rgba(183,185,149,.28)')
  halo.addColorStop(1, 'rgba(183,185,149,0)')
  ctx.fillStyle = halo; ctx.fillRect(280, 0, 160, 145)
  ctx.fillStyle = '#b8b89b'
  ctx.beginPath(); ctx.arc(358, 66, 30, 0, Math.PI * 2); ctx.fill()
  ctx.save(); ctx.clip()
  for (let i = 0; i < 190; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(76,86,73,.11)' : 'rgba(231,219,173,.13)'
    ctx.fillRect(325 + random(i + 90) * 66, 35 + random(i + 500) * 63, 2 + random(i + 100) * 13, 1 + random(i + 300) * 3)
  }
  ctx.restore()
  for (let i = 0; i < 115; i++) {
    const x = random(i + 900) * 520 - 35
    const y = random(i + 1300) * 150 + 10
    const w = 15 + random(i + 1800) * 110
    ctx.fillStyle = 'rgba(37,48,44,' + (.025 + random(i + 2200) * .075) + ')'
    ctx.fillRect(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, w, 1 + random(i + 2500) * 3)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.NearestFilter
  return texture
}

function surfaceTexture(kind) {
  const canvas = document.createElement('canvas')
  canvas.width = 128; canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = kind === 'roof' ? '#a7aa98' : '#b6af98'
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 2300; i++) {
    const v = Math.floor(35 + random(i + 14) * 75)
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + Math.floor(v * .88) + ',.28)'
    ctx.fillRect(random(i + 40) * 128, random(i + 77) * 128, 1 + random(i + 31) * 5, 1)
  }
  const spacing = kind === 'roof' ? 13 : 11
  for (let y = 0; y < 128; y += spacing) {
    ctx.fillStyle = 'rgba(23,27,22,.55)'; ctx.fillRect(0, y, 128, 2)
    ctx.fillStyle = 'rgba(162,151,119,.18)'; ctx.fillRect(0, y + 2, 128, 1)
    if (kind === 'roof') {
      for (let x = (y / spacing % 2) * 12; x < 128; x += 24) {
        ctx.fillStyle = 'rgba(25,28,24,.5)'; ctx.fillRect(x, y, 2, spacing)
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.NearestFilter
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

function Box({ position, size, color, rotation, map, emissive }) {
  return <mesh position={position} rotation={rotation || [0, 0, 0]}>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} map={map || null} flatShading roughness={1} emissive={emissive || '#000000'}/>
  </mesh>
}

function Window({ position, rotation = 0, width = .78, height = .9 }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <Box position={[0,0,0]} size={[width+.2,height+.2,.13]} color="#272c25"/>
    <mesh position={[0,0,.075]}>
      <planeGeometry args={[width,height]}/>
      <meshBasicMaterial color="#c49b59" toneMapped={false}/>
    </mesh>
    <Box position={[0,0,.1]} size={[.06,height,.045]} color="#3c3729"/>
    <Box position={[0,0,.1]} size={[width,.055,.045]} color="#3c3729"/>
    <Box position={[0,-height/2-.06,.11]} size={[width+.23,.1,.22]} color="#4b4838"/>
    <Box position={[-width*.32,0,.105]} size={[.05,height,.02]} color="#786747"/>
  </group>
}

function House() {
  const wood = useMemo(() => surfaceTexture('wood'), [])
  const roof = useMemo(() => surfaceTexture('roof'), [])
  useEffect(() => () => { wood.dispose(); roof.dispose() }, [wood, roof])
  const gable = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-2, 0); shape.lineTo(2, 0); shape.lineTo(0, 1.52); shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [])
  useEffect(() => () => gable.dispose(), [gable])
  return <group>
    <mesh position={[0,.025,0]} rotation={[-Math.PI/2,0,0]} scale={[3.45,3.4,1]}>
      <circleGeometry args={[1, 12]}/><meshBasicMaterial color="#202a24" transparent opacity={.48} depthWrite={false}/>
    </mesh>
    <Box position={[0,.18,0]} size={[4.25,.36,3.9]} color="#42473b"/>
    <Box position={[0,1.45,0]} size={[4,2.25,3.65]} color="#aca493" map={wood}/>
    <mesh geometry={gable} position={[0,2.575,1.827]}><meshStandardMaterial color="#9e9580" map={wood} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={gable} position={[0,2.575,-1.827]}><meshStandardMaterial color="#77715e" map={wood} side={THREE.DoubleSide}/></mesh>
    <Box position={[-1.12,3.28,0]} size={[2.88,.17,4.22]} rotation={[0,0,.65]} color="#b1b1a0" map={roof}/>
    <Box position={[1.12,3.28,0]} size={[2.88,.17,4.22]} rotation={[0,0,-.65]} color="#a4a596" map={roof}/>
    <Box position={[0,4.02,0]} size={[.16,.13,4.3]} color="#363d35"/>
    <Box position={[1.1,3.65,-1.12]} size={[.43,1.15,.48]} color="#535344"/>
    <Box position={[1.1,4.23,-1.12]} size={[.55,.13,.6]} color="#424537"/>
    <Window position={[-1.33,1.56,1.85]} width={.68} height={.83}/>
    <Window position={[1.33,1.56,1.85]} width={.68} height={.83}/>
    <Window position={[2.02,1.55,-.55]} rotation={Math.PI/2} width={.78} height={.88}/>
    <Box position={[0,1.25,1.86]} size={[.9,1.87,.13]} color="#303027"/>
    <Box position={[0,1.25,1.94]} size={[.72,1.72,.07]} color="#675844" map={wood}/>
    <Box position={[.24,1.23,2]} size={[.08,.08,.06]} color="#b09a64"/>
    <Box position={[0,.34,2.22]} size={[4.15,.19,.9]} color="#625b49" map={wood}/>
    <Box position={[0,.19,2.72]} size={[1.55,.15,.32]} color="#555140"/>
    <Box position={[0,.08,2.99]} size={[1.72,.13,.34]} color="#474b3d"/>
    {[-1.85,1.85].map(x => <Box key={x} position={[x,1.39,2.51]} size={[.13,2.05,.13]} color="#514c3b" map={wood}/>)}
    <Box position={[0,2.48,2.25]} size={[4.4,.14,1.13]} rotation={[.13,0,0]} color="#a09b87" map={roof}/>
    <Box position={[0,3.08,1.86]} size={[.44,.43,.09]} color="#292e26"/>
    <pointLight position={[0,1.8,2.8]} color="#d7a35d" intensity={3.3} distance={5} decay={2}/>
  </group>
}

function terrainHeight(x, z) {
  const distance = Math.sqrt(x*x + z*z)
  const blend = Math.min(1, Math.max(0, (distance - 4.5) / 6))
  const path = Math.max(0, Math.min(1, (Math.abs(x) - 1.5) / 3))
  return blend * path * (.36 * Math.sin(x*.7) * Math.cos(z*.53) + .24 * Math.sin(z*.9 + x*.3))
}

function Ground() {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(64, 64, 64, 64)
    geo.rotateX(-Math.PI/2)
    const pos = geo.attributes.position
    const colors = []
    const base = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      pos.setY(i, terrainHeight(x,z))
      const shade = random(i + 8)
      base.setHSL(.22 + shade*.025, .13 + shade*.06, .19 + shade*.065)
      colors.push(base.r, base.g, base.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [])
  const road = useMemo(() => {
    const vertices = [], indices = [], colors = []
    const c = new THREE.Color()
    for (let i = 0; i <= 28; i++) {
      const z = 2.85 + i * .64
      const center = Math.sin(i*.17) * Math.min(2.6, i*.13)
      const width = .93 + i*.025
      for (let j = 0; j < 3; j++) {
        const x = center + (j-1) * (width + random(i*7+j)*.18)
        vertices.push(x, terrainHeight(x,z)+.035, z)
        c.setHSL(.13, .12, .25 + random(i*9+j)*.045)
        colors.push(c.r,c.g,c.b)
      }
      if (i < 28) for (let j=0;j<2;j++) {
        const a = i*3+j; indices.push(a,a+3,a+1,a+1,a+3,a+4)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    return geo
  }, [])
  useEffect(() => () => { geometry.dispose(); road.dispose() }, [geometry, road])
  return <>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors flatShading roughness={1}/></mesh>
    <mesh geometry={road}><meshStandardMaterial vertexColors flatShading roughness={1} side={THREE.DoubleSide}/></mesh>
  </>
}

function Forest() {
  const trees = useMemo(() => {
    const list = []
    for (let i=0;i<145;i++) {
      const x = (random(i*3+11)-.5)*49
      const z = (random(i*3+12)-.75)*43
      if ((Math.abs(x)<4.8 && z>-4.5 && z<9) || (z>0 && Math.abs(x-z*.5)<3) || (x>2 && z>2)) continue
      const h = 2.5+random(i*3+13)*4.5
      list.push([x,terrainHeight(x,z),z,h,random(i+200)])
    }
    return list
  }, [])
  const trunks = useRef(), crowns = useRef()
  useEffect(() => {
    const dummy = new THREE.Object3D()
    const tint = new THREE.Color()
    trees.forEach(([x,y,z,h,r], i) => {
      dummy.position.set(x,y+h*.26,z)
      dummy.scale.set(h*.034,h*.52,h*.034)
      dummy.rotation.set(0,r*6,0); dummy.updateMatrix()
      trunks.current.setMatrixAt(i,dummy.matrix)
      for (let k=0;k<3;k++) {
        const s = 1-k*.2
        dummy.position.set(x,y+h*(.46+k*.17),z)
        dummy.scale.set(h*.26*s,h*.48,h*.26*s)
        dummy.rotation.set(0,r*6+k*.5,0); dummy.updateMatrix()
        crowns.current.setMatrixAt(i*3+k,dummy.matrix)
        tint.setHSL(.24+r*.035,.16+r*.05,.13+r*.045+k*.008)
        crowns.current.setColorAt(i*3+k,tint)
      }
    })
    trunks.current.instanceMatrix.needsUpdate = true
    crowns.current.instanceMatrix.needsUpdate = true
    if (crowns.current.instanceColor) crowns.current.instanceColor.needsUpdate = true
  }, [trees])
  return <>
    <instancedMesh ref={trunks} args={[undefined,undefined,trees.length]}>
      <cylinderGeometry args={[.75,1,1,5]}/><meshStandardMaterial color="#423e32" flatShading/>
    </instancedMesh>
    <instancedMesh ref={crowns} args={[undefined,undefined,trees.length*3]}>
      <coneGeometry args={[1,1,5]}/><meshStandardMaterial color="#ffffff" flatShading/>
    </instancedMesh>
  </>
}

function Branch({ from, to, radius }) {
  const [a,b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)]
  const direction = b.clone().sub(a)
  const center = a.clone().add(b).multiplyScalar(.5)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize())
  return <mesh position={center} quaternion={quaternion}>
    <cylinderGeometry args={[radius*.62,radius,direction.length(),5]}/>
    <meshStandardMaterial color="#282e26" flatShading/>
  </mesh>
}

function DeadTree({ position, rotation = 0 }) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Branch from={[0,0,0]} to={[.22,2.8,0]} radius={.22}/>
    <Branch from={[.22,2.8,0]} to={[-.16,5.4,.05]} radius={.15}/>
    <Branch from={[-.16,5.4,.05]} to={[.15,6.8,0]} radius={.08}/>
    <Branch from={[.14,2.5,0]} to={[-1.2,3.65,.1]} radius={.13}/>
    <Branch from={[-1.2,3.65,.1]} to={[-1.9,4.45,.2]} radius={.07}/>
    <Branch from={[-1.2,3.65,.1]} to={[-1.1,4.6,-.1]} radius={.05}/>
    <Branch from={[0,4.1,0]} to={[1.1,5.0,.1]} radius={.1}/>
    <Branch from={[1.1,5,.1]} to={[1.65,5.7,.2]} radius={.055}/>
  </group>
}

function Ridge() {
  return <group>
    {Array.from({length: 19}, (_,i) => <mesh key={i}
      position={[-35+i*4, -.8+random(i+33)*1.4, -20-random(i+43)*9]}
      scale={[5+random(i+71)*5, 3+random(i+85)*5, 4+random(i+91)*4]}>
      <icosahedronGeometry args={[1,0]}/>
      <meshStandardMaterial color={i%2 ? '#3d4940' : '#485149'} flatShading/>
    </mesh>)}
  </group>
}

function PixelPass() {
  const { gl, scene, camera, size } = useThree()
  const width = Math.max(160, Math.min(480, Math.round(size.width / 1.7)))
  const height = Math.max(100, Math.round(width * size.height / Math.max(1, size.width)))
  const resources = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(width, height, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
    const screen = new THREE.Scene()
    const ortho = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
    const material = new THREE.ShaderMaterial({
      uniforms: { source: { value: target.texture }, resolution: { value: new THREE.Vector2(width,height) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: `
        uniform sampler2D source;
        uniform vec2 resolution;
        varying vec2 vUv;
        void main() {
          vec3 color = texture2D(source, vUv).rgb;
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
          float noise = fract(52.9829189 * fract(dot(floor(vUv * resolution), vec2(0.06711056, 0.00583715))));
          gl_FragColor.rgb = floor(gl_FragColor.rgb * 48.0 + noise) / 48.0;
        }
      `,
      depthTest: false, depthWrite: false, toneMapped: false,
    })
    const geometry = new THREE.PlaneGeometry(2,2)
    screen.add(new THREE.Mesh(geometry,material))
    return { target, screen, ortho, material, geometry }
  }, [width,height])
  useEffect(() => () => {
    resources.target.dispose(); resources.material.dispose(); resources.geometry.dispose()
  }, [resources])
  useFrame(() => {
    const previous = gl.getRenderTarget()
    gl.setRenderTarget(resources.target)
    gl.render(scene,camera)
    gl.setRenderTarget(previous)
    gl.render(resources.screen,resources.ortho)
  }, 1)
  return null
}

function Scene({ look, invalidateRef }) {
  const sky = useMemo(() => skyTexture(), [])
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => () => sky.dispose(), [sky])
  useEffect(() => {
    invalidateRef.current = invalidate
    return () => { invalidateRef.current = null }
  }, [invalidate, invalidateRef])
  useFrame(({ camera, invalidate: requestFrame }, delta) => {
    const target = look.current
    const yaw = THREE.MathUtils.damp(camera.userData.yaw ?? .53, .53 + target.yaw, 5, delta)
    const pitch = THREE.MathUtils.damp(camera.userData.pitch ?? 0, target.pitch, 5, delta)
    camera.userData.yaw = yaw; camera.userData.pitch = pitch
    camera.position.set(Math.sin(yaw)*11.8, 3.45+pitch*3, Math.cos(yaw)*11.8)
    camera.lookAt(0,1.65,0)
    if (Math.abs(yaw - (.53 + target.yaw)) > .0005 || Math.abs(pitch - target.pitch) > .0005) requestFrame()
  })
  return <>
    <primitive attach="background" object={sky}/>
    <fog attach="fog" args={['#535d50', 12, 37]}/>
    <hemisphereLight args={['#b6c2b0','#59604b',1.65]}/>
    <directionalLight position={[-5,10,-7]} color="#c2c5a4" intensity={2.1}/>
    <directionalLight position={[5,6,7]} color="#a7b3a2" intensity={.55}/>
    <Ridge/><Ground/><Forest/>
    <DeadTree position={[-5.7,0,2.1]} rotation={-.4}/>
    <DeadTree position={[6,0,-3.5]} rotation={1.2}/>
    <House/>
    <PixelPass/>
  </>
}

function SceneFallback() {
  return <div className="scene-fallback" aria-label="Illustration of a secluded house in a forest">
    <svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="fallback-sky" x2="0" y2="1"><stop stopColor="#252e2b"/><stop offset="1" stopColor="#687262"/></linearGradient>
      </defs>
      <path d="M0 0h600v380H0z" fill="url(#fallback-sky)"/>
      <circle cx="453" cy="76" r="34" fill="#b5b69b"/>
      <path d="M0 203l58-49 53 24 61-55 67 49 79-33 60 39 67-43 85 43 70-25v227H0z" fill="#38443a"/>
      <path d="M0 231l121-25 119 12 125-18 235 15v165H0z" fill="#30392f"/>
      <path d="M267 236l59-3 149 147H110z" fill="#505140"/>
      {[18,52,90,507,551,588].map((x,i) => <g key={x} transform={'translate('+x+' '+(210+i%2*12)+')'}>
        <path d="M-3 0h6v43h-6z" fill="#282e26"/>
        <path d="M0 -155L-31 -71 -18 -75 -42 -22 0 -10 37 -23 17 -76 28 -70Z" fill="#26342b"/>
        <path d="M0 -155L-31 -71 0 -84 0 -10 37 -23 17 -76Z" fill="#303e32"/>
      </g>)}
      <path d="M177 174l126-72 117 66v84l-117 43-126-44z" fill="#514d3e"/>
      <path d="M303 174l117-6v84l-117 43z" fill="#393c30"/>
      <path d="M160 174l140-87 133 78-13 15-119-73-128 83z" fill="#353a30"/>
      <path d="M177 174l124-67 2 67z" fill="#625847"/>
      <path d="M238 203h25v33h-25zM278 204h24v34h-24zM352 199h20v29h-20z" fill="#bd9758"/>
      <path d="M218 207h17v54h-17z" fill="#2a2b21"/>
      <path d="M250 203v33m-12-17h25m27-15v34m-12-17h24m60-21v28" stroke="#554731" strokeWidth="3"/>
    </svg>
  </div>
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? <SceneFallback/> : this.props.children }
}

function supportsWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch { return false }
}

export default function EnvironmentStage() {
  const look = useRef({ yaw: 0, pitch: 0 })
  const drag = useRef(null)
  const invalidateRef = useRef(null)
  const [available, setAvailable] = useState(supportsWebGL)
  const [dragging, setDragging] = useState(false)
  const [view, setView] = useState(0)
  function setAngle(value) {
    const next = Math.max(-2, Math.min(2, value))
    look.current.yaw = next * .13
    look.current.pitch = 0
    setView(next)
    invalidateRef.current?.()
  }
  function finish() {
    if (drag.current) setView(Math.round(look.current.yaw/.13))
    drag.current = null; setDragging(false)
  }
  return <div className="environment-frame">
    <div className="frame-header"><span><i className="frame-square"/> SCENE VIEWER</span><span>{available ? 'DRAG TO LOOK' : 'STATIC VIEW'}</span></div>
    <div className={'environment-view' + (dragging ? ' is-dragging' : '')}
      role="img" aria-label="Nightfall House, an interactive low-poly forest scene. Use the view controls to change the angle."
      onPointerDown={e => {
        if (e.button !== 0 || !available) return
        drag.current = { x:e.clientX, y:e.clientY, yaw:look.current.yaw, pitch:look.current.pitch }
        e.currentTarget.setPointerCapture(e.pointerId); setDragging(true)
      }}
      onPointerMove={e => {
        if (!drag.current) return
        look.current.yaw = Math.max(-.26,Math.min(.26,drag.current.yaw+(e.clientX-drag.current.x)*.002))
        look.current.pitch = Math.max(-.35,Math.min(.35,drag.current.pitch+(e.clientY-drag.current.y)*.003))
        invalidateRef.current?.()
      }}
      onPointerUp={finish} onPointerCancel={finish}>
      {available ? <SceneBoundary onFailure={() => setAvailable(false)}>
        <Canvas camera={{ position:[6,3.45,10], fov:35, near:.1, far:90 }} dpr={1} flat frameloop="demand" gl={{ antialias:false, alpha:false }}>
          <Scene look={look} invalidateRef={invalidateRef}/>
        </Canvas>
      </SceneBoundary> : <SceneFallback/>}
      <div className="screen-effects" aria-hidden="true"/>
      <span className="screen-corner tl" aria-hidden="true"/><span className="screen-corner tr" aria-hidden="true"/>
      <span className="screen-corner bl" aria-hidden="true"/><span className="screen-corner br" aria-hidden="true"/>
    </div>
    <div className="frame-footer">
      <span className="scene-caption"><b>Nightfall House</b><small>FIG. 01 / ENVIRONMENT STUDY</small></span>
      <div className="view-controls" aria-label="Scene view controls">
        <button type="button" onClick={() => setAngle(view-1)} disabled={!available || view<=-2} aria-label="Rotate scene left">←</button>
        <button type="button" onClick={() => setAngle(0)} disabled={!available} aria-label="Reset scene view">↺</button>
        <button type="button" onClick={() => setAngle(view+1)} disabled={!available || view>=2} aria-label="Rotate scene right">→</button>
      </div>
    </div>
  </div>
}
