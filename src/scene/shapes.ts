import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { tau } from "./art";
export type Obj = T.Object3D;
export type Mat = T.Material;
export function group(p: Obj, x = 0, y = 0, z = 0) {
  const a = new T.Group();
  a.position.set(x, y, z);
  p.add(a);
  return a;
}
export function mesh<G extends T.BufferGeometry>(
  p: Obj,
  g: G,
  m: Mat,
  x = 0,
  y = 0,
  z = 0,
) {
  const a = new T.Mesh(g, m);
  a.position.set(x, y, z);
  p.add(a);
  return a;
}
export function box(
  p: Obj,
  m: Mat,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  r = 0,
) {
  return mesh(
    p,
    r
      ? new RoundedBoxGeometry(w, h, d, r < 0.02 ? 1 : 2, r)
      : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
export function disc(
  p: Obj,
  m: Mat,
  r: number,
  d: number,
  z = 0,
  x = 0,
  y = 0,
  n = 96,
) {
  return mesh(
    p,
    new T.CylinderGeometry(r, r, d, n).rotateX(Math.PI / 2),
    m,
    x,
    y,
    z,
  );
}
export function ring(
  p: Obj,
  m: Mat,
  inside: number,
  outside: number,
  z: number,
  h: number,
  n = 144,
  b = 0.004,
) {
  const a = Math.min(b, h * 0.45, (outside - inside) * 0.45),
    l = -h / 2,
    t = h / 2;
  const profile = [
    [inside, l + a],
    [inside + a, l],
    [outside - a, l],
    [outside, l + a],
    [outside, t - a],
    [outside - a, t],
    [inside + a, t],
    [inside, t - a],
    [inside, l + a],
  ];
  const g = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    n,
  ).rotateX(Math.PI / 2);
  return mesh(p, g, m, 0, 0, z);
}
export function poly(
  p: Obj,
  m: Mat,
  points: number[][],
  z: number,
  d: number,
  b = 0.002,
) {
  const s = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: b > 0,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 3,
    }),
    m,
    0,
    0,
    z,
  );
}
// Studio reflections in view space. Brushing follows the long axis of each link.
export function material(color: string, metalness = 0.9, roughness = 0.23) {
  const base = new T.Color(color).convertLinearToSRGB();
  return new T.ShaderMaterial({
    uniforms: {
      tint: { value: base },
      rough: { value: roughness },
      alloy: { value: metalness },
    },
    vertexShader: `
 varying vec3 norm, pos, local;
 void main(){
  norm=normalMatrix*normal;
  local=position;
  vec4 view=modelViewMatrix*vec4(position,1.);
  pos=view.xyz;
  gl_Position=projectionMatrix*view;
 }`,
    fragmentShader: `
 varying vec3 norm, pos, local;
 uniform vec3 tint;
 uniform float alloy,rough;
 float stripe(float t,float center,float width,float feather){
   return 1.-smoothstep(width-feather,width+feather,abs(t-center));
 }
 float random(vec2 p){
  vec3 a=fract(p.xyx*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 void main(){
  vec3 n=normalize(norm);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float softness=rough*rough;
  float x=r.x*.91+r.y*.26+pos.x*.43+pos.y*.05;
  float y=r.y+.21*r.z-pos.y*.16+pos.x*.04;
  float value=.21+.22*max(.0,n.z)+.08*n.y;
  value+=.84*stripe(x,-.58,.205,.025+softness*2.);
  value+=.49*stripe(x,.2,.36,.05+softness*2.2);
  value+=.69*stripe(x,.885,.136,.012+softness*1.55);
  value+=.48*stripe(y,.95,.057,.004+softness);
  value*=1.-.71*stripe(y,-.545,.151,.01+softness*1.7);
  value*=1.-.63*stripe(y,.61,.164,.026+softness*1.5);
  value+=.25*stripe(y,-.862,.096,.004+softness*1.5);
  value+=.36*stripe(x,-1.125,.082,.01+softness*1.5);
  float edge=1.-abs(n.z);
  float grain=(random(floor(local.xy*vec2(525.,13.)))-.5)*.071+(random(gl_FragCoord.xy)-.5)*.026;
  float depth=clamp(1.+(pos.z+11.56)*.27,.26,1.15);
  value=clamp(value,.1,1.14)*depth+grain*(rough*3.);
  vec3 col=tint*value+vec3(.45,.48,.52)*edge*edge*edge*.44;
  vec3 matte=tint*(.53+.48*n.z+.42*n.y-.16*n.x+grain)+.115*max(value-.49,0.);
  gl_FragColor=vec4(mix(matte,col,smoothstep(.15,.7,alloy)),1.);
 }`,
  });
}
export const flat = (color: string) => new T.MeshBasicMaterial({ color });
export function texture(c: HTMLCanvasElement) {
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function decal(canvas: HTMLCanvasElement) {
  return new T.MeshBasicMaterial({ map: texture(canvas), side: T.DoubleSide });
}
export function release(o: Obj) {
  const materials = new Set<Mat>();
  o.traverse((n) => {
    if (n instanceof T.Mesh) {
      n.geometry.dispose();
      materials.add(n.material);
    }
  });
  for (const m of materials) {
    if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
    if ("bumpMap" in m && m.bumpMap instanceof T.Texture) m.bumpMap.dispose();
    m.dispose();
  }
  o.removeFromParent();
}
export function radial(
  p: Obj,
  n: number,
  action: (a: T.Group, i: number) => void,
) {
  for (let i = 0; i < n; i++) {
    const a = group(p);
    a.rotation.z = (-i * tau) / n;
    action(a, i);
  }
}
