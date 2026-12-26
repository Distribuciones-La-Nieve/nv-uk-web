/** Lo que algunos navegadores cuentan de la red. Safari y Firefox no lo dicen. */
interface Connection {
  readonly saveData?: boolean;
  readonly effectiveType?: "slow-2g" | "2g" | "3g" | "4g";
}

/**
 * Con ahorro de datos o en una red 2G, lo pesado espera a que alguien lo pida.
 * «3g» no cuenta: el navegador lo estima, y a veces lo dice de una red buena.
 */
export function prefersLessData() {
  const { connection } = navigator as Navigator & { connection?: Connection };

  return (
    Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? "")
  );
}
