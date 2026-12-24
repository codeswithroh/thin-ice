import { fragmentSource, MAX_POOLS, vertexSource } from './iceShader'

export type Vec2 = [number, number]

export type IceState = {
  camera: [number, number, number]
  pitch: number
  zoom: number
  globe: number
  pools: Vec2[]
  thin: number[]
  poolSize: number
  hole: number
  fade: number
  waterLevel: number
}

export type Projection = { x: number; y: number; scale: number }

type Rgb = [number, number, number]

const PALETTE: Record<string, Rgb> = {
  uSky: [0.043, 0.227, 0.659],
  uIce: [0.937, 0.882, 0.776],
  uWater: [0.075, 0.302, 0.8],
  uDeep: [0.016, 0.082, 0.27],
  uSignal: [0.941, 0.282, 0.11],
}

const GRAIN_PX = 1.35
const POINTER_DECAY = 0.965

export class IceRenderer {
  private readonly gl: WebGL2RenderingContext
  private readonly uniforms = new Map<string, WebGLUniformLocation | null>()
  private readonly program: WebGLProgram
  private readonly pointer = { ground: [0, 0] as Vec2, strength: 0 }
  private readonly started = performance.now()

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly state: IceState,
  ) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL 2 is unavailable')
    this.gl = gl
    this.program = this.link()
    gl.useProgram(this.program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    Object.entries(PALETTE).forEach(([name, value]) => gl.uniform3f(this.uniform(name), ...value))
  }

  resize(maxPixels = 1_600_000) {
    const { clientWidth, clientHeight } = this.canvas
    const ideal = Math.min(window.devicePixelRatio, 2)
    const ratio = Math.min(ideal, Math.sqrt(maxPixels / Math.max(1, clientWidth * clientHeight)))
    const width = Math.round(clientWidth * ratio)
    const height = Math.round(clientHeight * ratio)
    if (this.canvas.width === width && this.canvas.height === height) return
    this.canvas.width = width
    this.canvas.height = height
    this.gl.viewport(0, 0, width, height)
  }

  touch(clientX: number, clientY: number) {
    const ground = this.unproject(clientX, clientY)
    if (!ground) return
    this.pointer.ground = ground
    this.pointer.strength = Math.min(1, this.pointer.strength + 0.14)
  }

  render(now = performance.now()) {
    const { gl, state, canvas } = this
    if (!canvas.width) return
    const ratio = canvas.width / canvas.clientWidth
    this.pointer.strength *= POINTER_DECAY
    gl.uniform2f(this.uniform('uSize'), canvas.width, canvas.height)
    gl.uniform1f(this.uniform('uGrain'), Math.max(1, GRAIN_PX * ratio))
    gl.uniform1f(this.uniform('uTime'), (now - this.started) / 1000)
    gl.uniform3f(this.uniform('uCamera'), ...state.camera)
    gl.uniform1f(this.uniform('uPitch'), state.pitch)
    gl.uniform1f(this.uniform('uZoom'), state.zoom)
    gl.uniform1f(this.uniform('uGlobe'), state.globe)
    gl.uniform2fv(this.uniform('uPools'), this.padded(state.pools.flat(), MAX_POOLS * 2))
    gl.uniform1fv(this.uniform('uThin'), this.padded(state.thin, MAX_POOLS))
    gl.uniform1i(this.uniform('uPoolCount'), state.pools.length)
    gl.uniform1f(this.uniform('uPoolSize'), state.poolSize)
    gl.uniform1f(this.uniform('uHole'), state.hole)
    gl.uniform1f(this.uniform('uFade'), state.fade)
    gl.uniform1f(this.uniform('uWaterLevel'), state.waterLevel)
    gl.uniform3f(this.uniform('uPointer'), ...this.pointer.ground, this.pointer.strength)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  project([x, z]: Vec2): Projection {
    const { camera, pitch, zoom, globe } = this.state
    const drop = Math.sqrt(Math.max(0, globe * globe - x * x - z * z)) - globe
    const dx = x - camera[0]
    const dy = drop - camera[1]
    const dz = z - camera[2]
    const cos = Math.cos(pitch)
    const sin = Math.sin(pitch)
    const depth = -dy * sin + dz * cos
    const up = dy * cos + dz * sin
    const { clientWidth, clientHeight } = this.canvas
    const scale = ((zoom / depth) * clientHeight) / 2
    return { x: clientWidth / 2 + dx * scale, y: clientHeight / 2 - up * scale, scale }
  }

  dispose() {
    this.gl.deleteProgram(this.program)
  }

  private unproject(clientX: number, clientY: number): Vec2 | null {
    const box = this.canvas.getBoundingClientRect()
    const { camera, pitch, zoom, globe } = this.state
    const sx = ((clientX - box.left - box.width / 2) / box.height) * 2
    const sy = (-(clientY - box.top - box.height / 2) / box.height) * 2
    const length = Math.hypot(sx, sy, zoom)
    const cos = Math.cos(pitch)
    const sin = Math.sin(pitch)
    const ray = [sx / length, (sy * cos - zoom * sin) / length, (sy * sin + zoom * cos) / length]
    const origin = [camera[0], camera[1] + globe, camera[2]]
    const b = origin.reduce((sum, value, axis) => sum + value * ray[axis], 0)
    const q = b * b - origin.reduce((sum, value) => sum + value * value, 0) + globe * globe
    if (q < 0 || b > 0) return null
    const range = -b - Math.sqrt(q)
    return [origin[0] + ray[0] * range, origin[2] + ray[2] * range]
  }

  private padded(values: number[], length: number) {
    const result = new Float32Array(length)
    result.set(values.slice(0, length))
    return result
  }

  private uniform(name: string) {
    if (!this.uniforms.has(name)) this.uniforms.set(name, this.gl.getUniformLocation(this.program, name))
    return this.uniforms.get(name) ?? null
  }

  private link() {
    const { gl } = this
    const program = gl.createProgram()
    const shaders: [number, string][] = [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ]
    shaders.forEach(([type, source]) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed to compile')
      gl.attachShader(program, shader)
    })
    gl.bindAttribLocation(program, 0, 'position')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Program failed to link')
    return program
  }
}
