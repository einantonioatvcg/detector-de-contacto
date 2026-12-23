export type TipoDeContacto = "correo" | "telefono" | "red_social";

/** Dice qué datos de contacto trae un texto. Sin nada que marcar devuelve []. */
export function detectarContacto(texto: string | null | undefined): TipoDeContacto[];

/** Cambia correos, teléfonos y @usuarios por «[dato oculto]». */
export function taparContacto(texto: string): string;
export function taparContacto(texto: string | null | undefined): string | null;
