export function tarihFormatla(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR');
}
