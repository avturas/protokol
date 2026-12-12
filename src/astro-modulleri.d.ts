// Düz `tsc` için: .astro dosyalarını içe aktaran .ts modülleri tip denetiminden geçsin.
declare module '*.astro' {
  const Bilesen: (props: Record<string, unknown>) => unknown;
  export default Bilesen;
}
