import { useEffect, useRef } from 'react'
import html2canvas from 'html2canvas'

const vertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

const fragmentShader = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_signal;
uniform vec2 u_source;
uniform float u_time;
uniform float u_dpr;

vec4 sourceAt(vec2 uv) { return texture2D(u_signal, uv); }
float grainAt(vec2 pixel) { return fract(sin(dot(pixel, vec2(12.9898, 78.233))) * 43758.5453) - .5; }

void main() {
  vec2 centered = v_uv * 2.0 - 1.0;
  vec2 uv = v_uv + centered * dot(centered, centered) * .0036;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec4 base = sourceAt(uv);
  if (base.a < .01) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 px = 1.0 / u_source;
  vec3 split = vec3(sourceAt(uv + vec2(px.x * .255, 0.0)).r,
                    base.g,
                    sourceAt(uv - vec2(px.x * .255, 0.0)).b);
  vec3 blur = vec3(0.0);
  blur += sourceAt(uv + px * vec2( 2.0, 0.0)).rgb;
  blur += sourceAt(uv + px * vec2(-2.0, 0.0)).rgb;
  blur += sourceAt(uv + px * vec2( 0.0, 2.0)).rgb;
  blur += sourceAt(uv + px * vec2( 0.0,-2.0)).rgb;
  blur += sourceAt(uv + px * vec2( 3.0, 2.0)).rgb;
  blur += sourceAt(uv + px * vec2(-3.0, 2.0)).rgb;
  blur += sourceAt(uv + px * vec2( 3.0,-2.0)).rgb;
  blur += sourceAt(uv + px * vec2(-3.0,-2.0)).rgb;
  blur *= .125;

  vec3 color = split + max(blur - vec3(.33), vec3(0.0)) * .55;
  float cell = max(1.0, 1.7 * u_dpr);
  float triad = mod(floor(gl_FragCoord.x / cell), 3.0);
  vec3 phosphor = triad < 1.0 ? vec3(1.0,.48,.48) :
                  (triad < 2.0 ? vec3(.48,1.0,.48) : vec3(.48,.48,1.0));
  color *= mix(vec3(1.0), phosphor * 1.22, .10);
  float line = mod(floor(gl_FragCoord.y / max(1.0, 2.1 * u_dpr)), 2.0);
  color *= mix(1.0, .82, line);
  color = pow(max(color * (1.0 - .14 * dot(centered, centered)) - vec3(.006), vec3(0.0)), vec3(1.03));

  float luminance = dot(color, vec3(.2126, .7152, .0722));
  float grainFrame = floor(u_time * 18.0);
  vec2 grainPixel = floor(gl_FragCoord.xy / max(1.0, u_dpr));
  float grain = grainAt(grainPixel + vec2(grainFrame * 37.0, grainFrame * 17.0));
  color = max(color + vec3(grain * .08 * (.20 + .80 * smoothstep(.015, .35, luminance))), vec3(0.0));
  gl_FragColor = vec4(color, base.a);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

function clearMedia(canvas, target, bounds, mediaSelector) {
  const context = canvas.getContext('2d')
  const scaleX = canvas.width / bounds.width
  const scaleY = canvas.height / bounds.height
  target.querySelectorAll(mediaSelector).forEach(media => {
    const rect = media.getBoundingClientRect()
    const left = Math.max(bounds.left, rect.left)
    const top = Math.max(bounds.top, rect.top)
    const right = Math.min(bounds.right, rect.right)
    const bottom = Math.min(bounds.bottom, rect.bottom)
    if (right > left && bottom > top) context.clearRect(
      Math.floor((left - bounds.left) * scaleX),
      Math.floor((top - bounds.top) * scaleY),
      Math.ceil((right - left) * scaleX),
      Math.ceil((bottom - top) * scaleY),
    )
  })
}

export default function CRTScreen({ targetRef, contentKey, local = false, mediaSelector = '.home-feature-image img, .file-thumb img' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const target = targetRef.current
    const canvas = canvasRef.current
    if (!target || !canvas) return
    canvas.style.opacity = '0'
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false })
    if (!gl) return

    let program
    try {
      program = gl.createProgram()
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader))
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShader))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    } catch (error) {
      console.error('CRT shader unavailable:', error)
      return
    }

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.uniform1i(gl.getUniformLocation(program, 'u_signal'), 0)
    const sourceLocation = gl.getUniformLocation(program, 'u_source')
    const timeLocation = gl.getUniformLocation(program, 'u_time')
    const dprLocation = gl.getUniformLocation(program, 'u_dpr')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let disposed = false
    let dirty = false
    let capturing = false
    let timer = 0
    let animationFrame = 0
    let lastDraw = 0
    let hasTexture = false
    let geometryVersion = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = local ? target.getBoundingClientRect() : null
      const width = Math.max(1, Math.round((rect?.width || window.innerWidth) * dpr))
      const height = Math.max(1, Math.round((rect?.height || window.innerHeight) * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform1f(dprLocation, dpr)
    }

    const draw = time => {
      if (!hasTexture || disposed) return
      resize()
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(timeLocation, reducedMotion ? 0 : time * .001)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    const animate = time => {
      if (disposed) return
      animationFrame = requestAnimationFrame(animate)
      if (time - lastDraw < 32) return
      lastDraw = time
      draw(time)
    }

    const capture = async () => {
      timer = 0
      if (disposed || capturing || !dirty) return
      dirty = false
      capturing = true
      const capturedGeometry = geometryVersion
      try {
        const rect = local ? target.getBoundingClientRect() : null
        const bounds = rect || { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth, height: window.innerHeight }
        const captured = await html2canvas(target, {
          backgroundColor: '#050505',
          scale: 1,
          width: bounds.width,
          height: bounds.height,
          x: window.scrollX,
          y: window.scrollY,
          imageTimeout: 0,
          logging: false,
          ignoreElements: element => element.matches?.('.crt-screen-layer, .home-feature-image img, .file-thumb img, .detail-visual img, .detail-visual iframe'),
        })
        if (disposed || capturedGeometry !== geometryVersion) return
        const source = document.createElement('canvas')
        source.width = captured.width
        source.height = captured.height
        source.getContext('2d', { alpha: true }).drawImage(captured, 0, 0)
        clearMedia(source, target, bounds, mediaSelector)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.uniform2f(sourceLocation, source.width, source.height)
        hasTexture = true
        draw(performance.now())
        canvas.style.opacity = '1'
      } catch (error) {
        console.error('CRT display capture unavailable:', error)
        canvas.style.opacity = '0'
      } finally {
        capturing = false
        if (dirty && !disposed) queueCapture()
      }
    }

    const queueCapture = () => {
      dirty = true
      if (!timer && !capturing) timer = window.setTimeout(capture, 80)
    }

    const geometryChanged = () => {
      geometryVersion += 1
      canvas.style.opacity = '0'
      resize()
      queueCapture()
    }

    const observer = new MutationObserver(records => {
      if (records.some(record => record.target !== canvas && !canvas.contains(record.target))) queueCapture()
    })
    observer.observe(target, { childList: true, characterData: true, attributes: true, subtree: true })
    const resizeObserver = new ResizeObserver(geometryChanged)
    resizeObserver.observe(target)
    window.addEventListener('resize', geometryChanged)
    window.addEventListener('scroll', queueCapture, { passive: true })
    target.addEventListener('scroll', queueCapture, true)
    target.addEventListener('pointerover', queueCapture)
    target.addEventListener('pointerout', queueCapture)
    target.addEventListener('focusin', queueCapture)
    target.addEventListener('focusout', queueCapture)
    document.fonts.ready.then(() => { if (!disposed) queueCapture() })
    resize()
    queueCapture()
    animationFrame = requestAnimationFrame(animate)

    return () => {
      disposed = true
      window.clearTimeout(timer)
      cancelAnimationFrame(animationFrame)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('resize', geometryChanged)
      window.removeEventListener('scroll', queueCapture)
      target.removeEventListener('scroll', queueCapture, true)
      target.removeEventListener('pointerover', queueCapture)
      target.removeEventListener('pointerout', queueCapture)
      target.removeEventListener('focusin', queueCapture)
      target.removeEventListener('focusout', queueCapture)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [targetRef, contentKey, local, mediaSelector])

  return <canvas ref={canvasRef} className={`crt-screen-layer${local ? ' crt-screen-local' : ''}`} aria-hidden="true" />
}
