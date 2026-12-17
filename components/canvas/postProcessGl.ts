/**
 * Optional WebGL2 CRT post-processing compositor for GameCanvas.
 *
 * The scene is drawn by the existing 2D code into an offscreen canvas, then:
 *   pass 1 (composite -> ping-pong FBO): micro barrel warp, trace chromatic
 *          aberration, glitch band shift, thresholded 8-tap phosphor bloom,
 *          temporal persistence (max with the decayed previous frame);
 *   pass 2 (FBO -> GL canvas): DPR-aware aperture grille / scanline mask and
 *          calibrated vignette.
 * The caller blits the GL canvas back into the single visible 2D <canvas>, so
 * the DOM keeps exactly one canvas element. Any failure returns null and the
 * caller falls back to plain 2D output instantly.
 */

const VS = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FS_COMPOSITE = `#version 300 es
precision mediump float;
in vec2 v_uv;
out vec4 o;
uniform sampler2D u_scene;
uniform sampler2D u_prev;
uniform vec2 u_texel;
uniform float u_bloom;
uniform float u_persist;
uniform float u_glitch;
uniform float u_trace;
uniform float u_time;
uniform float u_warp;

vec2 barrel(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  c *= 1.0 + u_warp * dot(c, c);
  return c * 0.5 + 0.5;
}

vec3 bright(vec2 uv) {
  vec3 c = texture(u_scene, uv).rgb;
  float l = max(c.r, max(c.g, c.b));
  return c * smoothstep(0.55, 1.0, l);
}

void main() {
  vec2 uv = barrel(v_uv);
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
    o = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  if (u_glitch > 0.01) {
    float row = floor(uv.y * 48.0);
    float n = fract(sin(row * 12.9898 + floor(u_time * 18.0) * 78.233) * 43758.5453);
    uv.x += step(1.0 - 0.08 * u_glitch, n) * u_glitch * 0.012;
  }
  vec2 dir = uv - 0.5;
  float r2 = dot(dir, dir) * 2.0;
  vec2 ca = normalize(dir + 1e-5) * u_trace * r2 * u_texel;
  vec3 col = vec3(
    texture(u_scene, uv + ca).r,
    texture(u_scene, uv).g,
    texture(u_scene, uv - ca).b
  );
  vec3 bl = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 d = vec2(cos(a), sin(a));
    bl += bright(uv + d * 2.5 * u_texel);
    bl += bright(uv + d * 5.5 * u_texel) * 0.6;
  }
  col += (bl / 12.8) * u_bloom;
  vec3 prev = texture(u_prev, v_uv).rgb;
  col = max(col, prev * u_persist);
  o = vec4(col, 1.0);
}`;

const FS_FINAL = `#version 300 es
precision mediump float;
in vec2 v_uv;
out vec4 o;
uniform sampler2D u_src;
uniform float u_dpr;
uniform float u_mask;
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float period = 3.0 * u_dpr;
  float scan = 0.5 + 0.5 * cos(6.28318 * gl_FragCoord.y / period);
  float grille = 0.5 + 0.5 * cos(6.28318 * gl_FragCoord.x / period);
  c *= 1.0 - u_mask * (0.55 * (1.0 - scan) + 0.2 * (1.0 - grille));
  vec2 d = (v_uv - 0.5) * vec2(1.0, 0.92);
  c *= 1.0 - smoothstep(0.32, 0.82, length(d)) * 0.5;
  o = vec4(c, 1.0);
}`;

export interface PostFxUniforms {
  dpr: number;
  time: number;
  /** 0..1, damage / breach glitch band shift */
  glitch: number;
  /** 0..2.5 px chromatic split at the corners */
  trace: number;
}

type Prog = { p: WebGLProgram; loc: Record<string, WebGLUniformLocation | null> };

const compile = (gl: WebGL2RenderingContext, type: number, src: string) => {
  const s = gl.createShader(type);
  if (!s) throw new Error('shader');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile');
  return s;
};

const link = (gl: WebGL2RenderingContext, fs: string, names: string[]): Prog => {
  const p = gl.createProgram();
  if (!p) throw new Error('program');
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'a_pos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
  const loc: Prog['loc'] = {};
  names.forEach((n) => (loc[n] = gl.getUniformLocation(p, n)));
  return { p, loc };
};

const makeTex = (gl: WebGL2RenderingContext) => {
  const t = gl.createTexture();
  if (!t) throw new Error('texture');
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

export class PostFx {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private composite: Prog;
  private final: Prog;
  private sceneTex: WebGLTexture;
  private pingTex: WebGLTexture[] = [];
  private fbo: WebGLFramebuffer[] = [];
  private cur = 0;
  private w = 0;
  private h = 0;

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    this.composite = link(gl, FS_COMPOSITE, ['u_scene', 'u_prev', 'u_texel', 'u_bloom', 'u_persist', 'u_glitch', 'u_trace', 'u_time', 'u_warp']);
    this.final = link(gl, FS_FINAL, ['u_src', 'u_dpr', 'u_mask']);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.sceneTex = makeTex(gl);
    for (let i = 0; i < 2; i++) {
      this.pingTex.push(makeTex(gl));
      const f = gl.createFramebuffer();
      if (!f) throw new Error('fbo');
      this.fbo.push(f);
    }
  }

  static create(): PostFx | null {
    try {
      if (typeof document === 'undefined') return null;
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false });
      if (!gl) return null;
      return new PostFx(canvas, gl);
    } catch {
      return null;
    }
  }

  private resize(w: number, h: number) {
    const gl = this.gl;
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;
    for (let i = 0; i < 2; i++) {
      gl.bindTexture(gl.TEXTURE_2D, this.pingTex[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pingTex[i], 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Returns the processed canvas, or null if WebGL failed (caller falls back to 2D). */
  render(scene: HTMLCanvasElement, u: PostFxUniforms): HTMLCanvasElement | null {
    const gl = this.gl;
    try {
      if (gl.isContextLost()) return null;
      if (scene.width !== this.w || scene.height !== this.h) this.resize(scene.width, scene.height);
      gl.viewport(0, 0, this.w, this.h);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

      const prev = 1 - this.cur;
      const c = this.composite;
      gl.useProgram(c.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo[this.cur]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.pingTex[prev]);
      gl.uniform1i(c.loc.u_scene, 0);
      gl.uniform1i(c.loc.u_prev, 1);
      gl.uniform2f(c.loc.u_texel, 1 / this.w, 1 / this.h);
      gl.uniform1f(c.loc.u_bloom, 0.22);
      gl.uniform1f(c.loc.u_persist, 0.55);
      gl.uniform1f(c.loc.u_glitch, Math.max(0, Math.min(1, u.glitch)));
      gl.uniform1f(c.loc.u_trace, Math.max(0, Math.min(2.5, u.trace)) * u.dpr);
      gl.uniform1f(c.loc.u_time, u.time);
      gl.uniform1f(c.loc.u_warp, 0.015);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const f = this.final;
      gl.useProgram(f.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.pingTex[this.cur]);
      gl.uniform1i(f.loc.u_src, 0);
      gl.uniform1f(f.loc.u_dpr, u.dpr);
      gl.uniform1f(f.loc.u_mask, 0.18);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      this.cur = prev;
      return this.canvas;
    } catch {
      return null;
    }
  }
}
