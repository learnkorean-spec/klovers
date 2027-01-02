export interface ZhLibrary {
  file: string;
  path: string;
  crumb: string;
  title: string;
  h1: string;
  description: (n: number) => string;
  intro: (n: number) => string;
  batches: { from: number; date: string }[];
}
export const ZH_LIBRARY: Record<"voca" | "maktub" | "buda", ZhLibrary>;
export const DE_LIBRARY: typeof ZH_LIBRARY;
export const ID_LIBRARY: typeof ZH_LIBRARY;
export const LOCAL_LIBRARIES: Record<"zh" | "de" | "id", typeof ZH_LIBRARY>;
