export const VERTEX_SOURCE = `#version 300 es
in vec2 aPosition;
void main() {
   gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

export const FRAGMENT_SOURCE = `#version 300 es
precision highp float;

uniform vec2 uSize;
uniform float uPixelRatio;
uniform vec4 uExtend;
uniform float uRadius;
uniform vec2 uLight;
uniform float uBend;
uniform float uRim;
uniform float uDispersion;
uniform float uZoom;
uniform float uShine;

out vec4 outColor;

float roundedBox(vec2 p, vec2 halfSize, float radius) {
   vec2 q = abs(p) - halfSize + radius;
   return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

float glow(vec2 uv, vec2 center, float spread) {
   vec2 d = (uv - center) * vec2(uSize.x / uSize.y, 1.0);
   return exp(-dot(d, d) / (spread * spread));
}

vec3 scene(vec2 p) {
   vec2 uv = p / uSize;
   vec3 color = vec3(0.075, 0.075, 0.08);
   color += vec3(0.96, 0.77, 0.42) * glow(uv, vec2(0.08, 0.0), 0.55) * 0.62;
   color += vec3(0.72, 0.72, 0.76) * glow(uv, vec2(0.95, 1.0), 0.5) * 0.4;
   float lines = (p.x + p.y * 0.58) / 22.0;
   float band = smoothstep(0.34, 0.5, abs(fract(lines) - 0.5));
   return color + band * 0.08;
}

vec3 refract3(vec2 at, vec2 offset) {
   return vec3(
      scene(at + offset * (1.0 - uDispersion)).r,
      scene(at + offset).g,
      scene(at + offset * (1.0 + uDispersion)).b
   );
}

void main() {
   vec2 p = vec2(gl_FragCoord.x, uSize.y * uPixelRatio - gl_FragCoord.y) / uPixelRatio;
   vec2 lo = -uExtend.wx;
   vec2 hi = uSize + uExtend.yz;
   vec2 halfSize = (hi - lo) * 0.5;
   vec2 center = lo + halfSize;
   vec2 local = p - center;
   float radius = min(uRadius, min(halfSize.x, halfSize.y));
   float d = roundedBox(local, halfSize, radius);
   float coverage = clamp(0.5 - d, 0.0, 1.0);
   if (coverage <= 0.0) {
      outColor = vec4(0.0);
      return;
   }

   float depth = -d;
   float rim = max(4.0, min(uRim, min(halfSize.x, halfSize.y) * 0.9));
   float t = clamp(depth / rim, 0.0, 1.0);
   float curve = 1.0 - sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));

   float soft = min(max(radius, rim * 1.2), min(halfSize.x, halfSize.y));
   vec2 normal = vec2(
      roundedBox(local + vec2(1.0, 0.0), halfSize, soft) - roundedBox(local - vec2(1.0, 0.0), halfSize, soft),
      roundedBox(local + vec2(0.0, 1.0), halfSize, soft) - roundedBox(local - vec2(0.0, 1.0), halfSize, soft)
   );
   normal /= max(length(normal), 1e-4);

   vec2 offset = -normal * curve * rim * uBend;
   vec2 at = center + local / uZoom;
   vec3 body = refract3(at, offset);
   body -= max(body - 0.58, 0.0) * 0.7;

   vec2 toLight = uLight - center;
   vec2 lightDir = length(toLight) > 1.0 ? normalize(toLight) : vec2(-0.6, -0.8);
   float edge = exp(-depth / 1.4);
   float spread = exp(-depth / (rim * 0.32));
   float near = pow(max(dot(normal, lightDir), 0.0), 5.0);
   float far = pow(max(dot(normal, -lightDir), 0.0), 5.0) * 0.4;
   float shine = (near + far) * (edge * 0.95 + spread * 0.2) * uShine + edge * 0.1;

   float weight = curve * 0.82;
   vec3 rgb = body * weight + vec3(shine);
   float alpha = clamp(weight + shine, 0.0, 1.0);
   outColor = vec4(rgb, alpha) * coverage;
}`;
