export const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// One wall with the name painted on it, one card in front, one lamp up on the left.
// Distances are CSS pixels. The wall is z = 0 and the camera looks straight at it.
export const FRAGMENT = `
precision highp float;
uniform vec2 view, extent;
uniform float scale, eye, time, sun;
uniform vec3 centre;
uniform mat3 turn;
uniform sampler2D name, leaves, plaster, ink, relief;

const vec3 LAMP = vec3(-0.44, 0.60, 0.668);
const vec3 WARM = vec3(1.03, 1.0, 0.95);
const vec3 COOL = vec3(0.97, 1.0, 1.01);

vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }

float plate(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Distance to the card, which has slightly rounded edges.
float card(vec3 p) {
  float thick = extent.x * 0.0125, soft = extent.x * 0.005;
  vec2 d = vec2(plate(p.xy, extent, extent.x * 0.075) + soft, abs(p.z) - thick + soft);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - soft;
}

vec2 sway(vec2 p, vec2 pivot, float angle) {
  p -= pivot;
  float c = cos(angle), s = sin(angle);
  return mat2(c, -s, s, c) * p + pivot;
}

// Sunlight left over after the leaves, for a point on the wall.
float throughLeaves(vec2 wall) {
  vec2 p = vec2(wall.x, -wall.y) / max(view.x, view.y) + vec2(0.5, 0.5 * view.y / max(view.x, view.y));
  p += 0.004 * vec2(sin(p.y * 9.0 + time * 1.1), sin(p.x * 11.0 + time * 0.9));
  float breeze = sin(time * 0.5) + 0.5 * sin(time * 1.13 + 1.0);
  float near = texture2D(leaves, sway(p, vec2(0.0, 0.1), breeze * 0.02)).r;
  float far = texture2D(leaves, sway(p, vec2(1.0, 0.0), sin(time * 0.4 + 2.0) * 0.028)).g;
  return mix(0.42, 1.0, near) * mix(0.62, 1.0, far);
}

// What the card reflects: a dim room, a bright ceiling and one long lamp.
vec3 room(vec3 r) {
  vec2 q = r.xy / max(r.z, 0.15);
  float lamp = q.x + q.y * 0.35;
  float across = (lamp + 0.42) / 0.17;
  float strip = exp(-across * across);
  float light = 0.20 + 0.34 * smoothstep(-0.4, 1.0, r.y) + 1.5 * strip * smoothstep(-0.2, 0.3, r.z);
  return vec3(light) * WARM;
}

vec3 wallColor(vec2 p) {
  vec2 uv = vec2(p.x / view.x + 0.5, 0.5 - p.y / view.y);
  float grain = texture2D(plaster, p / 460.0).r;
  vec3 paint = mix(linear(vec3(0.808, 0.828, 0.788)), linear(vec3(0.985, 0.985, 0.972)), texture2D(name, uv).a);
  paint *= 1.0 + (grain - 0.5) * 0.26;

  // The shadow gets softer the further the card is from the wall.
  vec3 from = (vec3(p, 0.0) - centre) * turn, along = LAMP * turn;
  float reach = -from.z / along.z;
  float blur = max(abs(reach) * 0.17, 1.0);
  float shadow = smoothstep(-blur, blur, plate((from + along * reach).xy, extent, extent.x * 0.075));
  float wide = centre.z * 1.1;
  float open = mix(0.66, 1.0, smoothstep(-wide, wide, plate(from.xy + vec2(-0.1, 0.12) * extent.x, extent, extent.x * 0.2)));

  float falloff = 1.0 - 0.13 * dot(uv - vec2(0.36, 0.3), uv - vec2(0.36, 0.3)) * 1.6;
  vec3 light = COOL * 0.66 * open + WARM * 0.42 * shadow * throughLeaves(p) * sun;
  return paint * light * falloff;
}

vec3 cardColor(vec3 p, vec3 ray) {
  vec2 e = vec2(extent.x * 0.002, 0.0);
  vec3 n = normalize(vec3(card(p + e.xyy) - card(p - e.xyy), card(p + e.yxy) - card(p - e.yxy), card(p + e.yyx) - card(p - e.yyx)));
  // The flat part is exactly flat; only the rim needs the measured slope.
  float inside = plate(p.xy, extent, extent.x * 0.075) + extent.x * 0.012;
  if (inside < 0.0) n = vec3(0.0, 0.0, sign(p.z));
  float face = smoothstep(0.9, 0.995, abs(n.z));

  float front = step(0.0, p.z);
  vec2 uv = p.xy / extent * vec2(0.5, -0.5) + 0.5;
  uv = clamp(uv, 0.002, 0.998);
  vec3 color = linear(vec3(0.150, 0.390, 0.325));
  float metal = 0.0;
  if (front > 0.5) {
    vec2 at = vec2(uv.x * 0.5, uv.y);
    vec2 texel = vec2(1.0 / 2048.0, 1.0 / 1024.0) * 1.5;
    vec2 slope = vec2(
      texture2D(relief, at + vec2(texel.x, 0.0)).g - texture2D(relief, at - vec2(texel.x, 0.0)).g,
      texture2D(relief, at + vec2(0.0, texel.y)).g - texture2D(relief, at - vec2(0.0, texel.y)).g);
    n = normalize(n + vec3(-slope.x, slope.y, 0.0) * 0.9 * face);
    color = mix(color, linear(texture2D(ink, at).rgb), face);
    metal = texture2D(relief, at).r * face;
  } else {
    color = mix(color, vec3(0.012, 0.016, 0.015), face * smoothstep(0.12, 0.125, uv.y) * (1.0 - smoothstep(0.33, 0.335, uv.y)));
  }
  // A satin finish: a very fine sparkle in the paint.
  float fleck = fract(52.9829 * fract(dot(floor(p.xy * 2.0), vec2(0.0671106, 0.0058371))));
  n = normalize(n + (fleck - 0.5) * 0.03 * vec3(1.0, 0.6, 0.0));

  vec3 normal = turn * n;
  vec3 world = turn * p + centre;
  vec3 onWall = world - LAMP * (world.z / LAMP.z);
  float lit = max(dot(normal, LAMP), 0.0) * throughLeaves(onWall.xy) * sun;
  float facing = max(-dot(normal, ray), 0.0);
  float shine = 0.055 + 0.6 * pow(1.0 - facing, 5.0);
  vec3 mirror = room(reflect(ray, normal)) * mix(0.55, 1.0, sun);

  vec3 matte = color * (COOL * (0.50 + 0.18 * normal.y) + WARM * 1.05 * lit) + mirror * shine;
  vec3 foil = color * (mirror * 0.95 + 0.30 * lit + 0.12);
  return mix(matte, foil, metal);
}

void main() {
  vec2 wall = gl_FragCoord.xy / scale - view * 0.5;
  vec3 from = vec3(0.0, 0.0, eye);
  vec3 ray = normalize(vec3(wall, 0.0) - from);
  vec3 color = wallColor(wall);

  // Step along the ray to the card, remembering the closest miss to smooth the outline.
  vec3 o = (from - centre) * turn, d = ray * turn;
  float reach = length(extent) * 1.05;
  float b = dot(o, d), c = dot(o, o) - reach * reach, h = b * b - c;
  if (h > 0.0) {
    float t = -b - sqrt(h), end = -b + sqrt(h);
    float best = 1e5, at = t;
    for (int i = 0; i < 70; i++) {
      float gap = card(o + d * t);
      if (gap < best) { best = gap; at = t; }
      if (gap < 0.01 || t > end) break;
      t += gap;
    }
    float cover = clamp(1.0 - (best - 0.02) * scale, 0.0, 1.0);
    if (cover > 0.0) color = mix(color, cardColor(o + d * at, ray), cover);
  }

  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  gl_FragColor = vec4(color, 1.0);
}`;
