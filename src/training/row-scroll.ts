/** Posición mínima para mostrar los campos y el botón sin mover una fila ya visible. */
export function rowScrollTarget(offset: number, viewport: number, top: number, height: number) {
  if (viewport <= 0 || height <= 0) return offset;
  const gap = Math.min(24, Math.max(0, (viewport - height) / 2));
  const min = top + height + gap - viewport;
  const max = top - gap;
  return Math.max(0, Math.min(max, Math.max(min, offset)));
}
