import type { Waves } from "@/components/water/waves";

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x, -position.y) * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D pond, koi;
#ifdef COVER
uniform sampler2D waves, lettering;
#endif
uniform float moon;
uniform vec2 scale;
uniform vec4 poses[3]; // center (water coordinates), heading, body length
uniform vec3 motion[3]; // tail beat, signed bend, opacity

vec3 swim(vec3 water, vec2 p, vec4 pose, vec3 move) {
  vec2 axis = vec2(cos(pose.z), sin(pose.z));
  vec2 local = (p - pose.xy) * scale / pose.w;
  if (dot(local, local) > .34) return water;
  vec2 st = vec2(dot(local, axis), dot(local, vec2(-axis.y, axis.x)));
  float u = st.x + .5;
  float tail = clamp((.83 - u) / .83, 0., 1.);
  // Keep the head steady while the bend travels back through the body.
  st.y -= tail * tail * (sin(move.x + u * 6.) * .092 + move.y * .11);
  st.y *= 1.5;
  st += .5;
  vec4 pigment = texture2D(koi, st);
  float shade = texture2D(koi, st - vec2(.014, .085)).a;
  water *= 1. - .145 * shade * move.z;
  return mix(water, pigment.rgb, pigment.a * move.z);
}

void main() {
#ifdef COVER
  vec2 slope = (texture2D(waves, uv).rg * 255. - 128.) / 90.;
  vec2 offset = .025 * slope / scale;
  vec2 p = clamp(uv + offset, .001, .999);
  vec3 color = texture2D(pond, p).rgb;
  float depth = smoothstep(.07, .2, min(p.x + 1.3*(1.-p.y), 1.-p.x + 1.3*p.y));
#else
  vec2 p = uv;
  vec2 scene = p;
  if (scale.x < scale.y) scene.x = (scene.x - .22) / 1.65 + .22;
  vec3 color = texture2D(pond, scene).rgb;
  // Tint the pigment of the pond before layering fish onto it.
  float glow = max(0., 1. - length((p - vec2(.5,.37)) * vec2(1.55,1.25)));
  vec3 indigo = color * vec3(.16,.23,.37) + vec3(.01,.04,.075);
  color = mix(color, indigo + vec3(.02,.10,.09) * glow, moon);
  // Fade below the overhanging bank and the rocks at the two lower corners.
  float bank = length((scene - vec2(.045, .30)) / vec2(.18,.22));
  float depth = smoothstep(.94, 1.15, bank)
    * smoothstep(.01, .09, scene.x + .65 * (1. - scene.y))
    * smoothstep(.07, .13, 1. - scene.x + .72 * (1. - scene.y));
#endif
  vec3 surface = color;
  for (int i=0; i<3; i++) color = swim(color, p, poses[i], motion[i]);
  color = mix(surface, color, depth);
#ifdef COVER
  // The lettering and the fish share the same refracted coordinates.
  vec3 ink = vec3(.18, .164, .14);
  vec3 mask = vec3(texture2D(lettering, p + offset * .022).a,
                   texture2D(lettering, p).a,
                   texture2D(lettering, p - offset * .022).a);
  color = mix(color, ink, mask);
  float light = dot(slope, vec2(-.21, -.28)) + min(.12, dot(slope, slope) * .4);
  color = mix(color, light > 0. ? vec3(1.) : vec3(.12,.22,.19), clamp(abs(light), 0., .29));
#endif
  gl_FragColor = vec4(color, 1.);
}`;

// Only the small normal map and the three fish poses change each frame.
export function renderer(gl: WebGLRenderingContext, pond: HTMLImageElement, koi: HTMLImageElement, cover: boolean) {
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const textures: WebGLTexture[] = [];
  function dispose() {
    textures.forEach((t) => gl.deleteTexture(t));
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
  }
  if (!program || !buffer) return;
  function attach(type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, cover ? "#define COVER\n" + fragment : fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const scale = uniform("scale");
  const night = uniform("moon");
  const poses = uniform("poses[0]");
  const motion = uniform("motion[0]");
  const target = gl.TEXTURE_2D;
  const sources = cover ? ["pond", "koi", "lettering", "waves"] : ["pond", "koi"];
  for (const [unit, name] of sources.entries()) {
    const texture = gl.createTexture();
    if (!texture) {
      dispose();
      return;
    }
    textures.push(texture);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, texture);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uniform(name), unit);
    if (unit < 2) gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, unit ? koi : pond);
  }

  return {
    dispose,
    resize(grid: Waves | null, sx: number, sy: number, title: HTMLCanvasElement | null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(scale, sx, sy);
      if (!grid || !title) return;
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, title);
      gl.activeTexture(gl.TEXTURE3);
      gl.texImage2D(target, 0, gl.RGBA, grid.width, grid.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    },
    draw(grid: Waves | null, fish: Float32Array, beats: Float32Array, moon: number) {
      if (night) gl.uniform1f(night, moon);
      if (grid) gl.texSubImage2D(target, 0, 0, 0, grid.width, grid.height, gl.RGBA, gl.UNSIGNED_BYTE, grid.normals());
      gl.uniform4fv(poses, fish);
      gl.uniform3fv(motion, beats);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
