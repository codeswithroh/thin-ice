export const MAX_POOLS = 5

export const vertexSource = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`

export const fragmentSource = `#version 300 es
precision highp float;
out vec4 color;

uniform vec2 uSize;
uniform float uGrain;
uniform float uTime;
uniform vec3 uCamera;
uniform float uPitch;
uniform float uZoom;
uniform float uGlobe;
uniform vec2 uPools[${MAX_POOLS}];
uniform float uThin[${MAX_POOLS}];
uniform int uPoolCount;
uniform float uPoolSize;
uniform float uHole;
uniform float uFade;
uniform float uWaterLevel;
uniform vec3 uPointer;
uniform vec3 uSky;
uniform vec3 uIce;
uniform vec3 uWater;
uniform vec3 uDeep;
uniform vec3 uSignal;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  float total = 0.0, scale = 0.5;
  for (int i = 0; i < 4; i++) { total += noise(p) * scale; p = p * 2.03 + 11.3; scale *= 0.5; }
  return total;
}

float crackEdge(vec2 p) {
  vec2 cell = floor(p), local = fract(p);
  float nearest = 8.0, second = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 offset = vec2(x, y);
    float d = length(offset + hash2(cell + offset) - local);
    if (d < nearest) { second = nearest; nearest = d; } else second = min(second, d);
  }
  return second - nearest;
}

bool hitIce(vec2 screen, out vec2 ground, out float range) {
  vec3 ray = normalize(vec3(screen, uZoom));
  float c = cos(uPitch), s = sin(uPitch);
  ray = vec3(ray.x, ray.y * c - ray.z * s, ray.y * s + ray.z * c);
  vec3 origin = vec3(uCamera.x, uCamera.y + uGlobe, uCamera.z);
  float b = dot(origin, ray);
  float q = b * b - dot(origin, origin) + uGlobe * uGlobe;
  if (q < 0.0 || b > 0.0) return false;
  range = -b - sqrt(q);
  ground = (origin + ray * range).xz;
  return range > 0.0;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uGrain);
  vec2 pixel = (cell + 0.5) * uGrain;
  vec2 screen = (pixel - 0.5 * uSize) / uSize.y * 2.0;
  float grain = hash(cell);
  vec2 ground;
  float range;

  if (!hitIce(screen, ground, range)) {
    float paper = (hash(cell * 1.7) - 0.5) * 0.035;
    color = vec4(uSky + paper, 1.0);
    return;
  }

  float water = 0.0;
  float crack = 0.0;
  float nearest = 1e5;
  for (int i = 0; i < uPoolCount; i++) {
    vec2 offset = ground - uPools[i];
    float radius = length(offset);
    float warp = fbm(offset * 0.55 / uPoolSize + float(i) * 9.0) - 0.5 + (fbm(offset * 2.4 / uPoolSize) - 0.5) * 0.35;
    float r = radius / uPoolSize + warp * 0.42;
    float bands = sin(r * 5.4 - uTime * 0.22 + float(i));
    vec2 heading = offset / max(radius, 0.001);
    float streak = fbm(heading * (2.6 + r * 1.3) + vec2(r * 3.4, -r * 2.2) + float(i) * 5.0);
    float reach = 1.0 - smoothstep(4.2 + uThin[i] * 1.6, 7.4 + uThin[i] * 2.0, r);
    float body = smoothstep(-0.55 - uThin[i] * 0.75, 0.95, bands) * smoothstep(0.24, 0.78, streak + bands * 0.12 + uThin[i] * 0.1) * 1.05;
    water = max(water, body * reach * (0.72 + 0.4 * uThin[i]));
    float spread = uThin[i] * 4.6 * uPoolSize;
    float shard = crackEdge(offset * 0.72 / uPoolSize + warp * 0.8 + float(i) * 3.1);
    float line = 1.0 - smoothstep(0.004, 0.012 + range * 0.0014 / uPoolSize, shard);
    crack = max(crack, line * (1.0 - smoothstep(spread * 0.35, spread, radius)) * smoothstep(0.12, 0.3, uThin[i]));
    nearest = min(nearest, radius);
  }

  float ripple = length(ground - uPointer.xy);
  water += uPointer.z * exp(-ripple * 0.55) * (0.5 + 0.5 * sin(ripple * 3.4 - uTime * 3.2)) * 0.55;

  water *= uWaterLevel;
  float far = smoothstep(26.0, 74.0, range);
  water *= 1.0 - far * 0.75;
  vec3 tone = grain < water ? uWater : uIce;
  tone = mix(tone, uSignal, step(grain * 0.7, crack) * step(0.01, crack));
  tone += (hash(cell * 2.3) - 0.5) * 0.03;

  if (uHole > 0.0) {
    float edge = nearest + (fbm(ground * 1.1) - 0.5) * 2.2 + (crackEdge(ground * 0.8) - 0.3) * 0.9;
    float shore = uHole - edge;
    float dust = step(hash(cell * 3.1), 0.012 + 0.05 * smoothstep(3.0, 0.0, shore));
    vec3 under = mix(uDeep, uWater, dust * 0.9);
    if (shore > 0.0) tone = under;
    else if (shore > -0.5 && grain < 0.6) tone = uWater;
  }

  float shoreline = smoothstep(0.3, 0.04, gl_FragCoord.y / uSize.y) * uFade;
  tone = mix(tone, uIce, step(grain, shoreline * 1.05));
  color = vec4(tone, 1.0);
}`
