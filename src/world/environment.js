import * as T from 'three'
import {
  base,
  sin,
  cos,
  river,
  riverLevel,
  clamp,
  random,
  abs,
  max,
  PI,
  smooth,
} from '../geo'
const vertexShader = `
varying vec3 pos; varying vec2 tex; uniform float t,wind;
void main(){
pos=position;tex=uv;
#ifdef SEA
pos.y+=wind*(.095*sin(.63*pos.x+.48*pos.z+t*1.32)+.058*sin(1.25*pos.z-.32*pos.x-t*1.94)+.042*sin(1.83*pos.x+t*2.1));
#endif
gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`
const common = `
varying vec3 pos; varying vec2 tex;
uniform float t,light,wind,rain,cloud,quality;
uniform vec3 sun,haze;
uniform sampler2D sky,bed;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 heaven(vec3 dir){
float h=max(.0,dir.y);
vec2 uv=vec2(atan(dir.z,dir.x)/6.283185+.5+t*.00065,asin(clamp(h*2.1,0.,1.))/.314159*.1+.5);
vec3 skyCol=texture2D(sky,uv).rgb;
float clouds=smoothstep(.48,2.2,dot(skyCol,vec3(.33)));
vec2 cp=uv*vec2(32.,14.)+t*.002;
float layer=noise(cp)+.51*noise(cp*2.6)+.23*noise(cp*6.9)+.1*noise(cp*14.);
clouds=clamp(.45*clouds+.88*smoothstep(.86,1.42,layer),0.,1.);
vec3 col=mix(vec3(.056,.29,.56),vec3(1.,.94,.81),clouds);
col=mix(haze,col*light,smoothstep(0.,.129,h)*(1.-cloud*.72));
float s=max(dot(dir,sun),0.);
col+=vec3(1.,.55,.22)*(1.-cloud)*(.48*pow(s,12.)+1.4*pow(s,290.)+5.*pow(s,4500.));
if(light<.1)col+=step(.998,hash(floor(uv*2100.)))*smoothstep(.08,.4,h);
return col;}`
const end = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
const ocean =
  common +
  `
float swell(vec2 p){
p*=vec2(.84,1.87);
float w=t*.68;
float n=noise(p*.64+w)+.46*noise(p*1.84-w)+.18*noise(p*4.3+w);
if(quality>.4)n+=.087*noise(p*9.-w)+rain*.16*sin(length(fract(p*2.)-.5)*23.-w*9.);
return n;}
void main(){
vec3 v=cameraPosition-pos;
float d=length(v);v/=d;
vec2 p=pos.xz;
float h=swell(p);
vec2 grad=vec2(swell(p+vec2(.06,0)),swell(p+vec2(0,.06)))-h;
vec3 N=normalize(vec3(-grad.x*wind,1.,-grad.y*wind));
vec3 ref=reflect(-v,N);
vec2 u=p/256.+.5;
float depth= (any(greaterThan(abs(u-.5),vec2(.5)))?1.:texture2D(bed,u+grad*.001).r)*16.-3.;
 depth=mix(depth,14.,smoothstep(84.,124.,length(p)*.91));
float fres=.025+.56*pow(1.-max(dot(N,v),0.),5.);
vec3 c=mix(vec3(.12,.78,.61),vec3(.003,.29,.34),smoothstep(.12,4.6,depth+h*.62));
c=mix(c,vec3(.004,.071,.153),smoothstep(3.,11.,depth+h));
c*=light*(.76+.23*h);
c=mix(c,heaven(ref),fres*.78);
float shine=max(dot(ref,sun),0.);
c+=(1.-cloud)*vec3(1.,.72,.38)*(pow(shine,320.)*4.+.38*pow(shine,24.));
float foam=(1.-smoothstep(.05,1.25,depth+.26*sin(t*2.+p.x*.31)+h*.38))*(.38+.62*smoothstep(.47,.97,h));
c=mix(c,vec3(.98,1.,.95)*light,foam);
gl_FragColor=vec4(mix(c,haze,1.-exp(-d*(.00026+cloud*.00065))),1.);
}`.replace(/}\s*$/, '') +
  end
export function environment(scene, assets, U) {
  let rng = random(),
    n = 320,
    g = new T.PlaneGeometry(256, 256, n, n).rotateX(-PI / 2)
  let attr = g.attributes.position,
    colors = [],
    depth = new Uint8Array(attr.count)
  for (let i = 0; i < attr.count; i++) {
    let x = attr.getX(i),
      z = attr.getZ(i),
      h = base(x, z)
    attr.setY(i, h)
    depth[i] = clamp((3 - h) / 16) * 255
  }
  g.computeVertexNormals()
  for (let i = 0; i < attr.count; i++) {
    let h = attr.getY(i),
      s = g.attributes.normal.getY(i),
      x = attr.getX(i),
      z = attr.getZ(i)
    let rock = smooth(0.87, 0.48, s) + 0.13 * rng(),
      grass = smooth(1.45, 3.7, h + 0.44 * sin(x * 0.8) + 0.2 * cos(z))
    colors.push(clamp(rock), grass, 0.63 + 0.37 * smooth(0, 1.25, h))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  let map = new T.DataTexture(depth, n + 1, n + 1, T.RedFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  U.bed = { value: map }
  U.sky = { value: assets.sky }
  let mat = new T.MeshStandardMaterial({ vertexColors: true })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      ...U,
      sand: { value: assets.sand },
      grit: { value: assets.grit },
      rockTex: { value: assets.rock },
    })
    s.vertexShader =
      'varying vec3 wp;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nwp=position;',
      )
    s.fragmentShader =
      'uniform sampler2D sand,grit,rockTex;uniform float rain; varying vec3 wp;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 vec2 p=wp.xz;
 vec3 a=texture2D(sand,p*.07).rgb*vec3(3.95,3.77,2.95);
 vec3 b=texture2D(grit,p*.039).rgb*vec3(.46,.94,.27);
 vec3 slope=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec3 c=mix(texture2D(rockTex,wp.xy*.097).rgb,texture2D(rockTex,wp.zy*.097).rgb,slope.x/(.001+slope.x+slope.z));
 c=mix(c,texture2D(rockTex,p*.097).rgb,slope.y*slope.y)*vec3(.68,.62,.56);
 diffuseColor.rgb=mix(mix(a,b,vColor.g),c,vColor.r)*vColor.b*(1.-rain*.31);
 `,
      )
  }
  let land = new T.Mesh(g, mat)
  land.receiveShadow = true
  land.castShadow = true
  scene.add(land)
  function shader(geo, frag, defines = {}, side = T.FrontSide) {
    let mesh = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        uniforms: U,
        vertexShader,
        fragmentShader: frag,
        defines,
        side,
      }),
    )
    scene.add(mesh)
    return mesh
  }
  let sea = new T.PlaneGeometry(2, 2, 240, 240).rotateX(-PI / 2)
  for (let i = 0, p = sea.attributes.position; i < p.count; i++) {
    const spread = (x) => x * 152 + x ** 11 * 2450
    p.setXYZ(i, spread(p.getX(i)), 0, spread(p.getZ(i)))
  }
  shader(sea, ocean, { SEA: 1 })
  shader(
    new T.SphereGeometry(3200, 48, 24),
    common +
      'void main(){gl_FragColor=vec4(heaven(normalize(pos-cameraPosition)),1.);' +
      end,
    {},
    T.BackSide,
  )
  let falls = new T.PlaneGeometry(2, 1, 48, 144)
  for (let i = 0, p = falls.attributes.position; i < p.count; i++) {
    let k = falls.attributes.uv.getY(i),
      z = -14 + k * 71,
      x = p.getX(i),
      f = smooth(7, 11, z)
    let width = 3.8 + 3.5 * Math.exp(-(((z - 15) / 6) ** 2))
    p.setXYZ(
      i,
      river(z) + x * width,
      riverLevel(z) + 0.08 + 0.11 * sin(x * 16 + z) + 0.09 * rng(),
      z + 0.66 * sin(f * PI) + 0.12 * sin(x * 23),
    )
  }
  shader(
    falls,
    common +
      `void main(){
float f=1.-smoothstep(1.5,3.,abs(pos.z-9.));
float n=noise(vec2(tex.x*47.,pos.z*1.2-t*3.7))*.6+.4*noise(vec2(tex.x*126.,pos.z*3.-t*7.));
vec3 col=mix(vec3(.012,.31,.32),vec3(.71,.93,.99),clamp(n*(.34+f)+.63*exp(-abs(pos.z-11.)*.54),0.,1.));
gl_FragColor=vec4(col*light,1.);` +
      end,
    {},
    T.DoubleSide,
  )
  return { land, mat }
}
