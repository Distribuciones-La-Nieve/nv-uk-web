/** Un rectángulo de la ventana, en píxeles. */
export interface Zone {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const CONTROLS =
  "a[href], button, input, select, textarea, summary, label, [role=button]";

/* Una foto o un botón que llena la pantalla siempre queda debajo de algo: lo
   que cuenta ahí son sus textos. Medidas como parte de la ventana. */
const LARGEST_CONTROL = 0.35;
const LARGEST_IMAGE = 0.16;

/* Un punto marcado con `data-keep-clear` se cuida con el espacio de un dedo. */
const FINGERTIP = 14;

/* Lo lejano se descarta por bloques, con holgura: hay hijos que se salen. */
const SLACK = 400;

function cross(a: Zone, b: Zone): Zone | null {
  const zone = {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  };
  return zone.left < zone.right && zone.top < zone.bottom ? zone : null;
}

/** Los renglones de un elemento, sin contar los de sus hijos. */
function readLines(element: Element): Zone[] {
  const range = document.createRange();
  return [...element.childNodes].flatMap((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) return [];
    range.selectNodeContents(node);
    return [...range.getClientRects()];
  });
}

/** Lo que no se debe tapar de un elemento: el control, la imagen o su texto. */
function readParts(element: Element, box: DOMRect): Zone[] {
  const share =
    (box.width * box.height) / (window.innerWidth * window.innerHeight);
  if (element.matches(CONTROLS) && share < LARGEST_CONTROL) return [box];
  if (element.matches("img")) return share < LARGEST_IMAGE ? [box] : [];
  return readLines(element);
}

/** Descarta lo invisible y lo que recorta algún contenedor. */
function isShown(element: Element, part: Zone): boolean {
  const options = { opacityProperty: true, visibilityProperty: true };
  if (element.checkVisibility?.(options) === false) return false;

  let rest: Zone | null = part;
  for (
    let parent: Element | null = element;
    rest && parent && parent !== document.body;
    parent = parent.parentElement
  ) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (overflowX !== "visible" || overflowY !== "visible") {
      rest = cross(rest, parent.getBoundingClientRect());
    }
  }
  return rest !== null;
}

/**
 * Dice si en esa zona de la ventana hay algo que la persona quiera leer, mirar
 * o tocar: textos, controles, logos o puntos con `data-keep-clear`.
 */
export function hasContentUnder(zone: Zone): boolean {
  const isProtected = (element: Element, part: Zone) => {
    const shared = cross(part, zone);
    return shared !== null && isShown(element, shared);
  };

  const visit = (element: Element): boolean => {
    const box = element.getBoundingClientRect();
    if (element.hasAttribute("data-keep-clear")) {
      const reach = {
        left: box.left - FINGERTIP,
        top: box.top - FINGERTIP,
        right: box.right + FINGERTIP,
        bottom: box.bottom + FINGERTIP,
      };
      if (isProtected(element, reach)) return true;
    }
    // Sin tamaño propio (`display: contents`) solo cuentan sus hijos.
    if (box.width > 0 || box.height > 0) {
      const isFar =
        box.bottom < zone.top - SLACK || box.top > zone.bottom + SLACK;
      if (isFar) return false;
      if (
        cross(box, zone) &&
        readParts(element, box).some((part) => isProtected(element, part))
      ) {
        return true;
      }
    }
    if (element instanceof SVGElement) return false;
    for (const child of element.children) if (visit(child)) return true;
    return false;
  };

  return [...document.querySelectorAll("main, body > footer")].some(visit);
}
