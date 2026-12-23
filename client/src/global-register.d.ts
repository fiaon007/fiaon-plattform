// Die Module aus shared/fiaon-global-seiten/vite-teile.ts (E-629).
declare module "virtual:fiaon-global-register" {
  import type { GlobalSeite } from "@shared/fiaon-global-seiten/typen";
  import type { SeitenVerweis } from "@shared/fiaon-global-seiten/us-staaten/liste";
  export const VERWEISE: Record<string, SeitenVerweis>;
  export const LADER: Record<string, (() => Promise<{ default: GlobalSeite }>) | undefined>;
}
