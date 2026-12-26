// Aligera los envases: quita triángulos donde la superficie es lisa y los deja donde hay arrugas.
import { readFileSync } from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

/** Lo que puede moverse la superficie al simplificarla, en metros. */
const ERROR = 0.0003;
/** Los que tienen relieves menudos se cuidan más: las estrías de la tapa miden medio milímetro. */
const ERROR_FINO = { electrolit: 0.00008 };
/** Cuánto pesa conservar cada dato: las normales dibujan los brillos de las arrugas. */
const PESOS = [
  ...Array(3).fill(0.003), // normal
  ...Array(2).fill(0.02), // lugar en la gráfica
  ...Array(2).fill(0.02), // lugar en la luz
];

/** Lee las mallas finas que deja `caja.py -- glb`. */
function lee(archivo) {
  const datos = readFileSync(archivo);
  const largo = datos.readUInt32LE(0);
  const cabeza = JSON.parse(datos.subarray(4, 4 + largo).toString("utf8"));
  const cuerpo = datos.buffer.slice(datos.byteOffset + 4 + largo);
  const tira = (Tipo, [inicio, cuantos]) => new Tipo(cuerpo, inicio, cuantos);
  return cabeza.map((envase) => ({
    nombre: envase.nombre,
    posicion: tira(Float32Array, envase.posicion),
    normal: tira(Float32Array, envase.normal),
    uv: tira(Float32Array, envase.uv),
    luz: tira(Float32Array, envase.luz),
    indice: tira(Uint32Array, envase.indice),
  }));
}

function simplifica({ nombre, posicion, normal, uv, luz, indice }) {
  const cuantos = posicion.length / 3;
  const datos = new Float32Array(cuantos * 7);
  for (let i = 0; i < cuantos; i += 1) {
    datos.set(normal.subarray(i * 3, i * 3 + 3), i * 7);
    datos.set(uv.subarray(i * 2, i * 2 + 2), i * 7 + 3);
    datos.set(luz.subarray(i * 2, i * 2 + 2), i * 7 + 5);
  }
  const [menos] = MeshoptSimplifier.simplifyWithAttributes(
    indice,
    posicion,
    3,
    datos,
    7,
    PESOS,
    null,
    0,
    ERROR_FINO[nombre] ?? ERROR,
    ["ErrorAbsolute"]
  );
  // Quedan solo los nudos que se usan
  const [remapa, total] = MeshoptSimplifier.compactMesh(menos);
  const junta = (origen, n) => {
    const salida = new Float32Array(total * n);
    remapa.forEach((destino, i) => {
      if (destino !== 0xffffffff) {
        salida.set(origen.subarray(i * n, i * n + n), destino * n);
      }
    });
    return salida;
  };
  return {
    indice: menos,
    posicion: junta(posicion, 3),
    normal: junta(normal, 3),
    uv: junta(uv, 2),
    luz: junta(luz, 2),
  };
}

/** Agrega al modelo un nodo por envase, con su malla ya liviana. */
export async function agregaEnvases(documento, archivo) {
  await MeshoptSimplifier.ready;
  const raiz = documento.getRoot();
  const escena = raiz.getDefaultScene() ?? raiz.listScenes()[0];
  const buffer = raiz.listBuffers()[0];
  const material = documento.createMaterial("etiqueta");
  for (const envase of lee(archivo)) {
    const malla = simplifica(envase);
    const dato = (tipo, valores) =>
      documento
        .createAccessor()
        .setType(tipo)
        .setArray(valores)
        .setBuffer(buffer);
    const parte = documento
      .createPrimitive()
      .setMaterial(material)
      .setIndices(dato("SCALAR", malla.indice))
      .setAttribute("POSITION", dato("VEC3", malla.posicion))
      .setAttribute("NORMAL", dato("VEC3", malla.normal))
      .setAttribute("TEXCOORD_0", dato("VEC2", malla.uv))
      .setAttribute("TEXCOORD_1", dato("VEC2", malla.luz));
    const { nombre } = envase;
    const cuerpo = documento
      .createNode(`${nombre}_malla`)
      .setMesh(documento.createMesh(nombre).addPrimitive(parte));
    escena.addChild(documento.createNode(nombre).addChild(cuerpo));
    console.log(
      nombre.padEnd(11),
      `${envase.indice.length / 3} → ${malla.indice.length / 3} triángulos,`,
      `${malla.posicion.length / 3} nudos`
    );
  }
}
