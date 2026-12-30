/** Unidades de insulina a partir de mL: entero salvo que quede claramente a medias (12,5). En archivo propio para no llevar toda la tabla de insulinas al núcleo. */
export const redondear = (x: number) => { const r = Math.round(x); return Math.abs(x - r) <= 0.3 ? r : Math.round(x * 10) / 10; };
