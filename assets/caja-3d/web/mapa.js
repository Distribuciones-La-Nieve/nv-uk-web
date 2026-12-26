// Carga una imagen como textura, sin que el navegador le cambie el color.
import {
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from "three";

export async function mapa(
  url,
  { srgb = false, repite = false, voltea = false, mip = false, aniso = 1 } = {}
) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = await createImageBitmap(await r.blob(), {
    imageOrientation: voltea ? "flipY" : "from-image",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  const t = new Texture(b);
  t.flipY = false;
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  t.wrapS = t.wrapT = repite ? RepeatWrapping : ClampToEdgeWrapping;
  t.generateMipmaps = mip;
  t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  t.onUpdate = () => {
    b.close();
    t.onUpdate = null;
  }; // ya está en la GPU: se libera la copia en memoria
  return t;
}
