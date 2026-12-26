// Los nueve productos: su gráfica, sus brillos y su lugar en cada momento.
import { GLSL3, Matrix4, Quaternion, Vector2, Vector3 } from "three";
import { SOLAPAS } from "../coreografia.js";
import { mapa } from "../mapa.js";
import { LUCES, pose, PRODUCTOS } from "./coreografia.js";
import { vuela } from "./vuelo.js";

const VERT = `precision highp float;
in vec3 position, normal; in vec2 uv, uv1;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uLente; uniform float uVuela;
out vec2 vGrafica; centroid out vec2 vLuz; out vec3 vMundo, vNormal;
void main(){ vGrafica=uv; vLuz=uv1; vec4 m=modelMatrix*vec4(position,1.); vMundo=m.xyz; vNormal=mat3(modelMatrix)*normal; gl_Position=uVuela>.5?uLente*vec4(position,1.):projectionMatrix*viewMatrix*m; }`;

// La luz difusa viene horneada; los brillos dependen de dónde se mire y se calculan aquí.
const FRAG = `precision highp float;
in vec2 vGrafica; centroid in vec2 vLuz; in vec3 vMundo, vNormal; out vec4 sale;
uniform sampler2D uAtlas, uEtiquetas; uniform vec4 uCeldas; uniform vec2 uCorte; uniform float uMezcla, uLuzMax, uRugoso, uPieza; uniform vec3 uOjo, uMundo;
uniform vec3 uFocoC[4], uFocoX[4], uFocoY[4], uFocoL[4]; uniform vec2 uFocoM[4];
vec3 luz(){ vec2 p=vLuz*uCorte; return mix(texture(uAtlas,p+uCeldas.xy).rgb,texture(uAtlas,p+uCeldas.zw).rgb,uMezcla)*uLuzMax; }
vec3 aSrgb(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
// Una luz rectangular vista en el envase: dónde corta el rayo su plano y cuánto del brillo cae adentro.
// Mientras más mate el plástico, más ancho el brillo y más suave su borde.
vec3 focos(vec3 r, float ancho){
  vec3 suma=vec3(0.);
  for(int i=0;i<4;i++){
    vec3 n=cross(uFocoX[i],uFocoY[i]), c=uFocoC[i]-vMundo;
    float de=dot(r,n); if(de<.02) continue;
    float s=dot(c,n)/de; if(s<=0.) continue;
    vec3 q=r*s-c; float k=1.2/(ancho*s);
    vec2 a=vec2(dot(q,uFocoX[i]),dot(q,uFocoY[i])), m=uFocoM[i], f=.5*(tanh((a+m)*k)-tanh((a-m)*k));
    suma+=uFocoL[i]*f.x*f.y;
  }
  return suma;
}
void main(){
  vec3 c=texture(uEtiquetas,vGrafica).rgb, l=luz();
  vec3 n=normalize(vNormal), v=normalize(uOjo-vMundo); if(dot(n,v)<0.) n=reflect(n,v);
  float nv=max(dot(n,v),0.), f=.04+.96*pow(1.-nv,5.)*(1.-uRugoso)*(1.-uRugoso);
  // Donde casi no llega luz, tampoco se ven las lámparas: las tapan la caja y los demás productos
  float ve=smoothstep(.03,.55,dot(l,vec3(.2126,.7152,.0722)));
  // En aristas más finas que un píxel el brillo se reparte: si no, titila al moverse
  float ancho=2.*uRugoso*uRugoso+min(1.,.7*length(fwidth(n)));
  vec3 brillo=focos(reflect(-v,n),ancho)*ve+uMundo+l*.12;
  vec3 b=c*l*(1.-f)+brillo*f;
  b=mix(b,.8+.2*tanh((b-.8)/.2),step(.8,b));
  c=mix(b,c,uPieza); // al llegar a la vitrina queda la gráfica tal como está en la foto
  sale=vec4(aSrgb(c),1.);
}`;

const EJES = [
  new Vector3(1, 0, 0),
  new Vector3(0, 1, 0),
  new Vector3(0, 0, -1),
];
const giro = new Quaternion();
const RAD = Math.PI / 180;

/** Pone un nodo donde dice la coreografía, que mide en centímetros y con z hacia arriba. */
function ubica(o, { x, y, z, reclina, gira, ladea }) {
  o.position.set(x / 100, z / 100, -y / 100);
  o.quaternion.identity();
  [-reclina, gira, ladea].forEach((grados, i) => {
    o.quaternion.multiply(giro.setFromAxisAngle(EJES[i], grados * RAD));
  });
}

/** Las luces del estudio, como las dejó Blender en el modelo. */
function uniformesDeLuz({ focos, mundo }) {
  const lista = (dato) => ({
    value: focos.map((f) => new Vector3(...f[dato])),
  });
  return {
    uFocoC: lista("centro"),
    uFocoX: lista("x"),
    uFocoY: lista("y"),
    uFocoL: lista("luz"),
    uFocoM: { value: focos.map((f) => new Vector2(...f.medio)) },
    uMundo: { value: new Vector3(...mundo) },
  };
}

export const PRODUCTOS_EN_CAJA = {
  LUCES,
  pose,
  nodos: Object.keys(PRODUCTOS).join("|"),
  texturas: (base, aniso) => ({
    uEtiquetas: mapa(`${base}/etiquetas.webp`, {
      srgb: true,
      mip: true,
      aniso,
    }),
  }),
  material(nombre, nodo, { extras }) {
    if (nombre !== "etiqueta") return {};
    return {
      uniforms: {
        ...uniformesDeLuz(extras),
        uRugoso: { value: extras.rugoso[nodo] },
        uVuela: { value: 0 },
        uPieza: { value: 0 },
        uLente: { value: new Matrix4() },
      },
      programa: {
        glslVersion: GLSL3,
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: false,
      },
    };
  },
  coloca(nodos, { productos }, { t, vuelo }) {
    // `solos`: la caja ya salió por arriba. `posados`: los que vuelan ya se ven en la foto.
    const { solos, posados } = vuelo || {};
    for (const [nombre, { o }] of Object.entries(nodos)) {
      const producto = PRODUCTOS[nombre];
      const oculto = producto?.vuela ? posados : solos;
      o.visible = !oculto && (!producto || t > 0.045);
    }
    for (const [nombre, lugar] of Object.entries(productos)) {
      ubica(nodos[nombre].o, lugar);
    }
  },
  antes(nodos, { vuelo }, camara, w, h) {
    vuela(nodos, vuelo ?? null, camara, w, h);
  },
};
