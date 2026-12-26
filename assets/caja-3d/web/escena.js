// Escena de la caja: modelo GLB + luz horneada en Cycles por fotogramas clave. Dibuja solo cuando se lo piden.
import {
  BufferAttribute,
  BufferGeometry,
  GLSL3,
  Matrix4,
  Mesh,
  Quaternion,
  RawShaderMaterial,
  Scene,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  Camera,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { FOTO, proyeccion, vista } from "./camara.js";
import { mapa } from "./mapa.js";
import { PAQUETES } from "./paquetes.js";

const TIPOS = {
  kraft: 0,
  kraft_frente: 0,
  kraft_int: 1,
  canto: 2,
  cinta: 3,
  paquete_blanco: 4,
  paquete_kraft: 5,
  suelo: 6,
};

const VERT = `precision highp float;
in vec3 position; in vec2 uv; in vec2 uv1; in vec4 color; in vec3 normal;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uCerrada, uFotoMat;
out vec2 vCm; centroid out vec2 vLuz; out float vSombra; out vec4 vFoto; out vec3 vMundo; out vec3 vNormal;
void main(){ vCm=vec2(uv.x,1.-uv.y); vLuz=uv1; vSombra=color.r; vec4 m=modelMatrix*vec4(position,1.); vMundo=m.xyz; vFoto=uFotoMat*uCerrada*vec4(position,1.); vNormal=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*m; }`;

const FRAG = `precision highp float; precision highp int;
in vec2 vCm; centroid in vec2 vLuz; in float vSombra; in vec4 vFoto; in vec3 vMundo; in vec3 vNormal; out vec4 sale;
uniform int uTipo; uniform sampler2D uAtlas, uKraft, uTapas, uImpresion, uFoto, uMano; uniform vec4 uCeldas; uniform vec2 uCorte; uniform float uMezcla, uLuzMax, uFotoOn, uLogo, uSueloK, uImpreso; uniform vec2 uTapa; uniform vec3 uOjo; uniform vec4 uCuernoA, uCuernoB, uNombreA, uNombreB;
//FRENTE
const vec3 KRAFT=vec3(.5711,.3005,.1590);
vec3 luz(){ vec2 p=vLuz*uCorte; return mix(texture(uAtlas,p+uCeldas.xy).rgb,texture(uAtlas,p+uCeldas.zw).rgb,uMezcla)*uLuzMax; }
vec3 kraft(vec2 cm){ float g=(texture(uKraft,cm/30.,-.5).r-.5)/2.4; return KRAFT*(1.+g*vec3(1.,1.1,1.25)); }
// Estrías del corrugado: finas y desiguales, marcadas en las paredes laterales y apenas visibles al frente
float estria(vec2 cm){ float x=cm.x, lado=(step(45.,x)*step(x,70.)+step(115.,x)*step(x,140.))*step(cm.y,28.6); float n=texture(uKraft,vec2(x/41.,cm.y/900.)).r-.5, t=texture(uKraft,vec2(x/11.,cm.y/300.)).r-.5; return (sin(x*13.4+n*8.)*.4+t*1.5)*mix(.014,.05,lado)*(1.-smoothstep(.1,.24,fwidth(x))); }
vec4 estampa(vec4 r, vec4 zona){ vec2 q=(vCm-r.xy)/r.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec4(0.); return textureGrad(uImpresion,zona.xy+vec2(q.x,1.-q.y)*zona.zw,dFdx(vCm)/r.zw*vec2(1.,-1.)*zona.zw,dFdy(vCm)/r.zw*vec2(1.,-1.)*zona.zw); }
vec3 tinta(vec3 b, vec4 t, float seco, float cubre){ vec3 m=b*mix(t.rgb,vec3(1.),seco); return mix(b,mix(m,t.rgb,cubre),t.a); }
vec3 aSrgb(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
float grano(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5; }
void main(){
  vec3 l=luz(), c;
  if(uTipo==6){ float e=dot(l,vec3(.2126,.7152,.0722)); float s=clamp(1.-e/uSueloK,0.,1.); vec2 d=vMundo.xz; s*=1.-smoothstep(.45,.93,length(d)); s=clamp(s*1.02+grano(gl_FragCoord.xy)*.012,0.,1.); s=1.-pow(1.-s,.4545); sale=vec4(vec3(.012,.018,.07)*s,s)*(1.-enFoto()); return; }
  if(uTipo==4){ c=vec3(.833,.816,.778); if(vCm.x>50.){ vec2 q=fract(vCm/100.)*vec2(100.,1.); q=vec2(fract(vCm.x/100.)*100.,vCm.y); c=tinta(c,texture(uTapas,vec2((q.x+uTapa.x)/3.,1.-(q.y+uTapa.y)/3.)),.9,1.); } }
  else if(uTipo==5){ bool tapa=vCm.x>50.; c=kraft(tapa?vCm*vec2(14.,8.):vCm); if(tapa){ vec2 q=vec2(fract(vCm.x/100.)*100.,vCm.y); c=tinta(c,texture(uTapas,vec2((q.x+uTapa.x)/3.,1.-(q.y+uTapa.y)/3.)),.1,.97); } }
  else { c=kraft(vCm);
    if(uTipo<2) c*=(1.+estria(vCm))*pow(vec3(max(vSombra*1.25,.01)),vec3(.85,1.1,1.3)); // vSombra: tono de pliegues y dobleces
    if(uTipo==1) c*=vec3(.968,.946,.925);
    if(uTipo==2){ c*=mix(vSombra,.8,smoothstep(.12,.5,fwidth(vSombra))); l=max(l,vec3(.24,.21,.19)); }
    if(uImpreso>.5){ c=tinta(c,estampa(mix(uCuernoA,uCuernoB,uLogo),vec4(0.,0.,.4,1.)),.16,.72); c=tinta(c,estampa(mix(uNombreA,uNombreB,uLogo),vec4(.42,0.,.58,.55)),.0,.42); }
    if(uTipo==3) c*=vec3(.90,.82,.71);
  }
  c*=l;
  if(uTipo==3){ vec3 n=normalize(vNormal+vec3(.03*sin(vCm.x*.9+sin(vCm.y*2.)),0.,.03*sin(vCm.y*1.7+vCm.x*.35))), v=normalize(uOjo-vMundo), r=reflect(-v,n); float f=.04+.16*pow(1.-max(dot(n,v),0.),3.); float caja=smoothstep(.72,.97,dot(r,normalize(vec3(-.25,1.,.2))))*1.5+smoothstep(.6,.95,dot(r,normalize(vec3(.25,.55,-.9))))*1.1; c=c*(1.-f)+f*(caja*.8+vec3(.20,.18,.20)); }
  c=mix(c,.8+.2*tanh((c-.8)/.2),step(.8,c));
  float k=enFoto(); if(k>0.&&uTipo!=1&&uTipo<4){ vec2 p=vFoto.xy/vFoto.w*.5+.5; c=mix(c,texture(uFoto,p).rgb,k*(1.-texture(uMano,p).a)); }
  sale=vec4(aSrgb(c),1.);
}`;

// La ola: el mismo perfil de la curva de la portada. Positivo = todavía es la foto; negativo = ya pasó el azul.
const OLA = `uniform vec2 uVista; uniform float uDpr, uAltoBuf, uFrente, uLado;
vec2 pantalla(){ return vec2(gl_FragCoord.x,uAltoBuf-gl_FragCoord.y)/uDpr; }
float frente(vec2 p){ vec2 q=p/uVista; return uLado>.5?(q.x-(uFrente+.36-.30*q.y+.44*q.y*q.y))*uVista.x:((1.-(uFrente+.29-.62*q.x+.79*q.x*q.x))-q.y)*uVista.y; }
float banda(vec2 p){ vec2 q=p/uVista; return uLado>.5?(.006+.115*q.y*q.y)*uVista.x:(.008+.07*q.x*q.x)*uVista.y; }`;
const FRAG_OLA = FRAG.replace(
  "//FRENTE",
  `${OLA}\nfloat enFoto(){ return uFotoOn>.5?smoothstep(-.6,.6,frente(pantalla())):0.; }`
);
const VERT_PLANO = `precision highp float; in vec3 position; uniform vec4 uRect; uniform vec2 uVista; out vec2 vPx; void main(){ vPx=mix(uRect.xy,uRect.zw,position.xy); gl_Position=vec4(vPx.x/uVista.x*2.-1.,1.-vPx.y/uVista.y*2.,0.,1.); }`;
const FRAG_PLANO = `precision highp float; precision highp int; in vec2 vPx; out vec4 sale; uniform sampler2D uFoto, uMano; uniform vec3 uSitio; uniform float uCapa; ${OLA}
vec3 aSrgb(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){ vec2 p=(vPx-uSitio.xy)/uSitio.z; p.y=1.-p.y; float f=frente(vPx), k=smoothstep(-.6,.6,f); vec3 c=aSrgb(texture(uFoto,p).rgb);
  float b=banda(vPx);
  if(uCapa>.5){ float a=texture(uMano,p).a*smoothstep(-.6,.6,f-b); sale=vec4(c*a,a); return; } c=mix(vec3(.427,.776,.851),c,smoothstep(-.6,.6,f-b)); sale=vec4(c*k,k); }`;

const X = new Vector3(1, 0, 0);
/** Suelta el hilo un momento: deja pasar un toque o un cuadro. */
const cede = () => new Promise((r) => setTimeout(r));

/** La foto de la portada y la silueta de las manos. Se piden a la par de la escena: una detrás de la otra tardan más. */
export const pideFoto = (url, urlManos) =>
  Promise.all([
    mapa(url, { srgb: true, voltea: true }),
    mapa(urlManos, { voltea: true }),
  ]);

/**
 * @param {HTMLCanvasElement} lienzo
 * @param {string} base Carpeta del modelo y de su luz.
 * @param {{ luz?: string, comun?: string, contenido?: typeof PAQUETES, pausa?: () => Promise<void> }} op
 *   `comun` es la carpeta del cartón y la impresión, si no es la misma. `pausa` se espera antes
 *   de cada paso pesado del arranque: así la página decide cuándo hacerlo sin frenar un gesto.
 */
export async function creaEscena(lienzo, base, op = {}) {
  const { comun = base, contenido = PAQUETES, pausa = cede } = op;
  const { LUCES, pose } = contenido;
  const an = 8; // si la tarjeta gráfica no llega a tanto, three la baja
  const propias = contenido.texturas(base, an);
  // Todo se descarga a la vez; lo que ocupa el procesador espera su pausa
  const [renderer, glb, atlas, gris, impresion, info, ...suyas] =
    await Promise.all([
      pausa().then(
        () =>
          new WebGLRenderer({
            canvas: lienzo,
            alpha: true,
            antialias: true,
            powerPreference: "default",
            premultipliedAlpha: true,
          })
      ),
      fetch(`${base}/caja.glb`).then((r) => r.arrayBuffer()),
      mapa(`${base}/${op.luz ?? "luz.webp"}`, { srgb: true }),
      mapa(`${comun}/kraft.webp`, { repite: true, mip: true, aniso: an }),
      mapa(`${comun}/impresion.webp`, { srgb: true, mip: true, aniso: an }),
      fetch(`${base}/luz.json`).then((r) => r.json()),
      ...Object.values(propias),
    ]);
  renderer.setClearColor(0, 0);
  renderer.sortObjects = true;
  await pausa();
  const cargador = new GLTFLoader();
  cargador.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await cargador.parseAsync(glb, "");
  await pausa();
  const vacia = new Texture();
  const comunes = {
    uAtlas: { value: atlas },
    uKraft: { value: gris },
    uTapas: { value: vacia },
    uImpresion: { value: impresion },
    uFoto: { value: vacia },
    uMano: { value: vacia },
    uCeldas: { value: new Vector4() },
    uCorte: { value: new Vector2(...info.corte) },
    uMezcla: { value: 0 },
    uLuzMax: { value: info.max },
    uFotoOn: { value: 0 },
    uVista: { value: new Vector2(1, 1) },
    uDpr: { value: 1 },
    uAltoBuf: { value: 1 },
    uFrente: { value: 0 },
    uLado: { value: 1 },
    uRect: { value: new Vector4() },
    uSitio: { value: new Vector3() },
    uLogo: { value: 0 },
    uSueloK: { value: info.suelo },
    uOjo: { value: new Vector3() },
    uFotoMat: { value: new Matrix4() },
    uCuernoA: { value: new Vector4(...info.logo.foto.cuerno) },
    uCuernoB: { value: new Vector4(...info.logo.real.cuerno) },
    uNombreA: { value: new Vector4(...info.logo.foto.nombre) },
    uNombreB: { value: new Vector4(...info.logo.real.nombre) },
  };
  Object.keys(propias).forEach((nombre, i) => {
    comunes[nombre] = { value: suyas[i] };
  });
  {
    const V = vista(FOTO, new Matrix4());
    comunes.uFotoMat.value.multiplyMatrices(
      proyeccion(
        FOTO.lado,
        FOTO.lado,
        FOTO.f,
        FOTO.lado / 2,
        FOTO.lado / 2,
        1,
        9,
        new Matrix4()
      ),
      V
    );
  }
  const escena = new Scene();
  escena.matrixWorldAutoUpdate = false;
  const raiz = gltf.scene;
  escena.add(raiz);
  raiz.updateMatrixWorld(true);
  const nodos = {},
    materiales = [],
    geos = [];
  const esNodo = new RegExp(
    `^(cuerpo|solapa_[a-z]+|suelo|${contenido.nodos})$`
  );
  raiz.traverse((o) => {
    if (esNodo.test(o.name) && !o.isMesh)
      nodos[o.name] = { o, q: o.quaternion.clone(), p: o.position.clone() };
    if (!o.isMesh) return;
    const n = o.material.name;
    const g = o.geometry;
    geos.push(g);
    let raizNodo = o;
    while (raizNodo && !esNodo.test(raizNodo.name)) raizNodo = raizNodo.parent;
    if (!g.getAttribute("normal"))
      g.setAttribute(
        "normal",
        new BufferAttribute(
          new Int8Array(g.getAttribute("position").count * 3),
          3,
          true
        )
      );
    if (raizNodo) nodos[raizNodo.name].malla ??= o;
    const propio = contenido.material(n, raizNodo?.name, {
      extras: raiz.userData,
    });
    const m = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG_OLA,
      transparent: n === "suelo",
      depthWrite: n !== "suelo",
      side: 2,
      uniforms: {
        ...comunes,
        uTipo: { value: TIPOS[n] ?? 0 },
        uImpreso: { value: n === "kraft_frente" ? 1 : 0 },
        uCerrada: { value: o.matrixWorld.clone() },
        ...propio.uniforms,
      },
      ...propio.programa,
    });
    if (n === "cinta") {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -2;
    }
    if (n === "suelo") {
      m.premultipliedAlpha = true;
      o.renderOrder = -1;
    }
    o.material.dispose();
    o.material = m;
    o.frustumCulled = false;
    materiales.push(m);
  });
  // La foto y las manos van en el mismo lienzo: así la caja calza con ellas al píxel y la ola las corta a todas igual
  const cuadro = new BufferGeometry();
  cuadro.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]),
      3
    )
  );
  cuadro.setIndex([0, 1, 2, 0, 2, 3]);
  geos.push(cuadro);
  const planos = [0, 1].map((capa) => {
    const m = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERT_PLANO,
      fragmentShader: FRAG_PLANO,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
      side: 2,
      uniforms: { ...comunes, uCapa: { value: capa } },
    });
    materiales.push(m);
    const o = new Mesh(cuadro, m);
    o.frustumCulled = false;
    o.renderOrder = capa ? 10 : -10;
    escena.add(o);
    return o;
  });
  const camara = new Camera();
  camara.matrixAutoUpdate = false;
  camara.matrixWorldAutoUpdate = false;
  let w = 1,
    h = 1;
  const q = new Quaternion();
  const api = {
    renderer,
    info,
    nodos,
    tamano(nw, nh, dpr) {
      w = nw;
      h = nh;
      renderer.setPixelRatio(dpr);
      renderer.setSize(nw, nh, false);
      comunes.uVista.value.set(nw, nh);
      comunes.uDpr.value = dpr;
      comunes.uAltoBuf.value = lienzo.height;
    },
    /** Lo que devuelve `pideFoto`. */
    foto([foto, manos]) {
      comunes.uFoto.value = foto;
      comunes.uMano.value = manos;
    },
    /** Sube las texturas de a una y compila aparte. Si se deja al primer dibujo, bloquea unos 300 ms en un celular lento. */
    async prepara() {
      for (const u of Object.values(comunes))
        if (u.value?.isTexture && u.value.image) {
          await pausa();
          renderer.initTexture(u.value);
        }
      await pausa();
      await renderer.compileAsync(escena, camara);
    },
    /** e: { t, luz, foto, logo, cam:{giro,alto,alabeo,tx,dist,tz,mira}, f, cx, cy } en píxeles CSS; `luz` es t si no se da */
    dibuja(e) {
      const p = pose(e.t);
      for (const [n, a] of Object.entries(p.angulos)) {
        const d = nodos[n];
        d.o.quaternion
          .copy(d.q)
          .multiply(q.setFromAxisAngle(X, (a * Math.PI) / 180));
      }
      contenido.coloca(nodos, p, e);
      const luz = e.luz ?? e.t;
      let k = 0;
      while (k < LUCES.length - 2 && luz >= LUCES[k + 1]) k += 1;
      comunes.uMezcla.value = Math.min(
        1,
        Math.max(0, (luz - LUCES[k]) / (LUCES[k + 1] - LUCES[k]))
      );
      comunes.uCeldas.value.set(...info.celdas[k], ...info.celdas[k + 1]);
      comunes.uFotoOn.value = e.foto;
      comunes.uLogo.value = e.logo ?? 1;
      for (const o of planos) o.visible = e.foto > 0;
      if (e.marco) {
        const k = e.marco;
        comunes.uRect.value.set(...k.rect);
        comunes.uSitio.value.set(k.ox, k.oy, k.s * FOTO.lado);
        comunes.uFrente.value = k.frente;
        comunes.uLado.value = k.lado ? 1 : 0;
      }
      vista(e.cam, camara.matrixWorldInverse);
      camara.matrixWorld.copy(camara.matrixWorldInverse).invert();
      comunes.uOjo.value.setFromMatrixPosition(camara.matrixWorld);
      proyeccion(
        w,
        h,
        e.f,
        e.cx,
        e.cy,
        e.cam.dist * 0.45,
        e.cam.dist + 3,
        camara.projectionMatrix
      );
      camara.projectionMatrixInverse.copy(camara.projectionMatrix).invert();
      raiz.updateMatrixWorld(true);
      contenido.antes?.(nodos, e, camara, w, h);
      renderer.render(escena, camara);
    },
    destruye() {
      geos.forEach((g) => g.dispose());
      materiales.forEach((m) => m.dispose());
      for (const u of Object.values(comunes))
        if (u.value?.isTexture) u.value.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  return api;
}
