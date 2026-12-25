export const autoria = (nombre: string | undefined, cargo: string, escuela: string) =>
  [nombre?.startsWith(cargo) ? undefined : nombre, cargo, escuela].filter(Boolean).join(' · ');
