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
  vec2 uv = v_uv + centered * dot(centered, centered) * .00216;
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
  vec3 split = vec3(sourceAt(uv + vec2(px.x * .272, 0.0)).r,
                    base.g,
                    sourceAt(uv - vec2(px.x * .272, 0.0)).b);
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

  vec3 color = split + max(blur - vec3(.33), vec3(0.0)) * .1375;
  float cell = max(1.0, 1.7 * u_dpr);
  float triad = mod(floor(gl_FragCoord.x / cell), 3.0);
  vec3 phosphor = triad < 1.0 ? vec3(1.0,.48,.48) :
                  (triad < 2.0 ? vec3(.48,1.0,.48) : vec3(.48,.48,1.0));
  color *= mix(vec3(1.0), phosphor * 1.22, .64);
  float line = mod(floor(gl_FragCoord.y / max(1.0, 2.1 * u_dpr)), 2.0);
  color *= mix(1.0, .82, line);
  color = pow(max(color * (1.0 - .14 * dot(centered, centered)) - vec3(.006), vec3(0.0)), vec3(1.03));

  float luminance = dot(color, vec3(.2126, .7152, .0722));
  float grainFrame = floor(u_time * 18.0);
  vec2 grainPixel = floor(gl_FragCoord.xy / max(1.0, u_dpr));
  float grain = grainAt(grainPixel + vec2(grainFrame * 37.0, grainFrame * 17.0));
  color = max(color + vec3(grain * .22 * .08 * (.20 + .80 * smoothstep(.015, .35, luminance))), vec3(0.0));
  gl_FragColor = vec4(color, base.a);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

function clearMedia(canvas, target) {
  const context = canvas.getContext('2d')
  const bounds = target.getBoundingClientRect()
  const scaleX = canvas.width / bounds.width
  const scaleY = canvas.height / bounds.height
  target.querySelectorAll('.home-feature, .file-card').forEach(media => {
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

export default function CRTScreen({ targetRef, contentKey }) {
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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.round(target.clientWidth * dpr))
      const height = Math.max(1, Math.round(target.clientHeight * dpr))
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
      try {
        const captured = await html2canvas(target, {
          backgroundColor: null,
          scale: Math.min(1, 640 / target.clientWidth),
          width: target.clientWidth,
          height: target.clientHeight,
          imageTimeout: 0,
          logging: false,
          ignoreElements: element => element.matches?.('.home-feature-image img, .file-thumb img'),
        })
        if (disposed) return
        const source = document.createElement('canvas')
        source.width = captured.width
        source.height = captured.height
        source.getContext('2d', { alpha: true }).drawImage(captured, 0, 0)
        clearMedia(source, target)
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

    const observer = new MutationObserver(queueCapture)
    observer.observe(target, { childList: true, characterData: true, attributes: true, subtree: true })
    const resizeObserver = new ResizeObserver(() => { resize(); queueCapture() })
    resizeObserver.observe(target)
    target.addEventListener('scroll', queueCapture, { passive: true })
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
      target.removeEventListener('scroll', queueCapture)
      target.removeEventListener('pointerover', queueCapture)
      target.removeEventListener('pointerout', queueCapture)
      target.removeEventListener('focusin', queueCapture)
      target.removeEventListener('focusout', queueCapture)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [targetRef, contentKey])

  return <canvas ref={canvasRef} className="crt-screen-layer" aria-hidden="true" />
}
