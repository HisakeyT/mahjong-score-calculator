declare module "@kobalab/majiang-core" {
  class Shoupai {
    static fromString(value: string): Shoupai;
    static valid_mianzi(value: string): string | undefined;
    zimo(tile: string): Shoupai;
  }
  interface CoreScore {
    defen: number;
    hupai?: { name: string; fanshu: number | string; baojia?: string }[];
    fu?: number;
    fanshu?: number;
    damanguan?: number;
    fenpei?: number[];
    mianzi: string[];
  }
  const core: {
    Shoupai: typeof Shoupai;
    rule(settings?: Record<string, unknown>): object;
    Util: {
      hule_param(settings: Record<string, unknown>): object;
      hule(hand: Shoupai, ron: string | null, params: object): CoreScore | undefined;
    };
  };
  export default core;
}
