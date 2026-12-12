import type { ScoringYakuName } from "./yaku";

export const yakuCategories = ["基本役", "順子系", "刻子系", "幺九牌系", "染め手系", "特殊形", "状況役"] as const;

type YakuCategory = typeof yakuCategories[number];
type Han = 1 | 2 | 3 | 5 | 6;
type Yakuman = "役満" | "ダブル役満";

export interface TileExample {
  kind: "手牌の一部" | "和了前の形" | "和了形";
  groups: string;
  note?: string;
}

interface YakuDetails {
  kana: string;
  category: YakuCategory;
  closed: Exclude<Han, 5> | Yakuman;
  open: Han | Yakuman | null;
  condition: string;
  example: TileExample;
}

// Use the scoring result names. The variable award names (風牌・三元牌) share one row.
export const referenceYaku: Record<ScoringYakuName | "役牌", YakuDetails> = {
  立直: {
    kana: "リーチ", category: "基本役", closed: 1, open: null,
    condition: "門前でテンパイし、リーチを宣言する。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "門前でリーチ後、八索でロン。" },
  },
  門前清自摸和: {
    kana: "メンゼンチンツモホウ", category: "基本役", closed: 1, open: null,
    condition: "門前で自分で和了牌を引く。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "門前で八索をツモ。" },
  },
  断幺九: {
    kana: "タンヤオチュウ", category: "基本役", closed: 1, open: 1,
    condition: "二〜八の数牌だけでそろえる。鳴いても成立（喰いタンあり）。",
    example: { kind: "和了形", groups: "m234 m55 p345 s234 s678", note: "八索でロン。" },
  },
  役牌: {
    kana: "ヤクハイ", category: "基本役", closed: 1, open: 1,
    condition: "三元牌（白・發・中）・場風牌・自風牌の刻子か槓子を作る。該当するごとに1翻、場風と自風が同じなら1組で2翻。",
    example: { kind: "和了形", groups: "m234 p345 s678 z555 p99", note: "白の刻子。九筒でロン。" },
  },
  平和: {
    kana: "ピンフ", category: "順子系", closed: 1, open: null,
    condition: "順子4組、役牌以外の雀頭で、両面待ちを和了する。",
    example: { kind: "和了形", groups: "m345 p234 p678 s456 z44", note: "北が役牌でない場合。六七筒で五・八筒を待ち、八筒で和了。" },
  },
  一盃口: {
    kana: "イーペーコー", category: "順子系", closed: 1, open: null,
    condition: "同じ種類・同じ数字の順子を2組作る。",
    example: { kind: "和了形", groups: "m234 m234 p678 s345 z22", note: "門前で五索をロン。" },
  },
  一発: {
    kana: "イッパツ", category: "状況役", closed: 1, open: null,
    condition: "リーチ後、チー・ポン・槓が入らず、次の自分のツモまでに和了する。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "リーチ後、鳴き・槓が入らず一巡以内に八索でロン。" },
  },
  海底摸月: {
    kana: "ハイテイモーユエ", category: "状況役", closed: 1, open: 1,
    condition: "その局の最後の通常のツモ牌で和了する。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "最後の通常のツモ牌が八索。" },
  },
  河底撈魚: {
    kana: "ホウテイラオユイ", category: "状況役", closed: 1, open: 1,
    condition: "その局の最後の捨て牌でロンする。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "最後の捨て牌の八索でロン。" },
  },
  嶺上開花: {
    kana: "リンシャンカイホウ", category: "状況役", closed: 1, open: 1,
    condition: "槓の直後に補充した嶺上牌でツモ和了する。",
    example: { kind: "和了形", groups: "m123 p234 s678 z5555 p99", note: "白を暗槓し、嶺上牌の八索でツモ。" },
  },
  槍槓: {
    kana: "チャンカン", category: "状況役", closed: 1, open: 1,
    condition: "他家がポンに加えて槓しようとした牌でロンする。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "他家が加槓しようとした八索でロン。" },
  },
  三色同順: {
    kana: "サンショクドウジュン", category: "順子系", closed: 2, open: 1,
    condition: "萬子・筒子・索子で同じ数字の順子を作る。",
    example: { kind: "和了形", groups: "m234 p234 s234 s678 p99", note: "八索でロン。" },
  },
  一気通貫: {
    kana: "イッキツウカン", category: "順子系", closed: 2, open: 1,
    condition: "同じ種類の数牌で一二三・四五六・七八九の順子を作る。",
    example: { kind: "和了形", groups: "m123 m456 m789 p234 s77", note: "四筒でロン。" },
  },
  ダブル立直: {
    kana: "ダブルリーチ", category: "状況役", closed: 2, open: null,
    condition: "チー・ポン・槓が入る前の最初の打牌でリーチする。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "鳴き・槓のない最初の打牌でリーチし、八索でロン。" },
  },
  混全帯幺九: {
    kana: "ホンチャンタイヤオチュウ", category: "幺九牌系", closed: 2, open: 1,
    condition: "各面子と雀頭に一・九・字牌のいずれかを含め、順子と字牌も使う。",
    example: { kind: "和了形", groups: "m123 p789 s111 z555 z22" },
  },
  七対子: {
    kana: "チートイツ", category: "特殊形", closed: 2, open: null,
    condition: "異なる7種類の対子を作る。",
    example: { kind: "和了形", groups: "m11 m55 p22 p77 s33 s88 z55" },
  },
  対々和: {
    kana: "トイトイホウ", category: "刻子系", closed: 2, open: 2,
    condition: "4組の面子すべてを刻子か槓子にする。",
    example: { kind: "和了形", groups: "m222 p444 s777 z555 p99", note: "白はポン。九筒でロン。" },
  },
  三暗刻: {
    kana: "サンアンコー", category: "刻子系", closed: 2, open: 2,
    condition: "暗刻・暗槓を合わせて3組作る。ロンで完成した刻子は明刻として数える。",
    example: { kind: "和了形", groups: "m222 p444 s777 m345 p99", note: "二萬・四筒・七索は暗刻。五萬でロン。" },
  },
  三槓子: {
    kana: "サンカンツ", category: "刻子系", closed: 2, open: 2,
    condition: "槓子を3組作る。",
    example: { kind: "和了形", groups: "m2222 p4444 s7777 m345 p99", note: "二萬・四筒・七索は槓子。五萬でロン。" },
  },
  三色同刻: {
    kana: "サンショクドウコー", category: "刻子系", closed: 2, open: 2,
    condition: "萬子・筒子・索子で同じ数字の刻子か槓子を作る。",
    example: { kind: "和了形", groups: "m777 p777 s777 m234 z55", note: "四萬でロン。" },
  },
  混老頭: {
    kana: "ホンロウトウ", category: "幺九牌系", closed: 2, open: 2,
    condition: "一・九の数牌と字牌だけでそろえる。両方を使う。",
    example: { kind: "和了形", groups: "m111 p999 s111 z555 z22", note: "白はポン。南でロン。" },
  },
  小三元: {
    kana: "ショウサンゲン", category: "刻子系", closed: 2, open: 2,
    condition: "三元牌2種類を刻子か槓子、残り1種類を雀頭にする。役牌の2翻も加わる。",
    example: { kind: "和了形", groups: "m123 p456 z555 z666 z77", note: "中でロン。" },
  },
  混一色: {
    kana: "ホンイツ", category: "染め手系", closed: 3, open: 2,
    condition: "萬子・筒子・索子のいずれか1種類と字牌だけでそろえる。",
    example: { kind: "和了形", groups: "p123 p456 p789 z555 z11" },
  },
  純全帯幺九: {
    kana: "ジュンチャンタイヤオチュウ", category: "幺九牌系", closed: 3, open: 2,
    condition: "各面子と雀頭に一か九を含め、順子も使う。字牌は使わない。",
    example: { kind: "和了形", groups: "m123 p789 s111 p111 m99" },
  },
  二盃口: {
    kana: "リャンペーコー", category: "順子系", closed: 3, open: null,
    condition: "同じ順子2組の組み合わせを2セット作る。",
    example: { kind: "和了形", groups: "m234 m234 p678 p678 z22", note: "門前で南をロン。" },
  },
  清一色: {
    kana: "チンイツ", category: "染め手系", closed: 6, open: 5,
    condition: "萬子・筒子・索子のいずれか1種類だけでそろえる。",
    example: { kind: "和了形", groups: "p123 p234 p567 p789 p88" },
  },
  国士無双: {
    kana: "コクシムソウ", category: "特殊形", closed: "役満", open: null,
    condition: "13種類の一・九・字牌を各1枚そろえ、そのうち1種類を対子にする。",
    example: { kind: "和了形", groups: "m19 p19 s19 z1123 z4567", note: "東が対子の状態から中で和了。" },
  },
  国士無双十三面: {
    kana: "コクシムソウジュウサンメン", category: "特殊形", closed: "ダブル役満", open: null,
    condition: "13種類の一・九・字牌を1枚ずつそろえ、どの牌でも対子を作って和了できる形。",
    example: { kind: "和了形", groups: "m19 p19 s19 z1123 z4567", note: "13種類を1枚ずつそろえた十三面待ちから東でロン。" },
  },
  四暗刻: {
    kana: "スーアンコー", category: "刻子系", closed: "役満", open: null,
    condition: "暗刻・暗槓を合わせて4組作る。双碰待ちではツモで成立する。",
    example: { kind: "和了形", groups: "m111 p222 s333 s999 z55", note: "九索と白の双碰待ちから九索をツモ。" },
  },
  四暗刻単騎: {
    kana: "スーアンコータンキ", category: "刻子系", closed: "ダブル役満", open: null,
    condition: "暗刻・暗槓を合わせて4組そろえ、単騎待ちで雀頭を完成させる。",
    example: { kind: "和了形", groups: "m111 p222 s333 s999 z55", note: "4組とも暗刻。白の単騎待ちでロン。" },
  },
  大三元: {
    kana: "ダイサンゲン", category: "刻子系", closed: "役満", open: "役満",
    condition: "白・發・中をすべて刻子か槓子にする。",
    example: { kind: "和了形", groups: "m123 z555 z666 z777 p99", note: "九筒でロン。" },
  },
  小四喜: {
    kana: "ショウスーシー", category: "刻子系", closed: "役満", open: "役満",
    condition: "風牌3種類を刻子か槓子、残り1種類を雀頭にする。",
    example: { kind: "和了形", groups: "m123 z111 z222 z333 z44", note: "北でロン。" },
  },
  大四喜: {
    kana: "ダイスーシー", category: "刻子系", closed: "ダブル役満", open: "ダブル役満",
    condition: "東・南・西・北をすべて刻子か槓子にする。",
    example: { kind: "和了形", groups: "z111 z222 z333 z444 p99", note: "九筒でロン。" },
  },
  字一色: {
    kana: "ツーイーソー", category: "染め手系", closed: "役満", open: "役満",
    condition: "字牌だけでそろえる。",
    example: { kind: "和了形", groups: "z111 z222 z555 z666 z77", note: "中でロン。" },
  },
  緑一色: {
    kana: "リューイーソー", category: "染め手系", closed: "役満", open: "役満",
    condition: "二・三・四・六・八索と發のうち、緑色の牌だけでそろえる。發はなくても成立する。",
    example: { kind: "和了形", groups: "s234 s234 s666 s888 z66", note: "發でロン。" },
  },
  清老頭: {
    kana: "チンロウトウ", category: "幺九牌系", closed: "役満", open: "役満",
    condition: "一・九の数牌だけで4組の刻子・槓子と雀頭を作る。",
    example: { kind: "和了形", groups: "m111 m999 p111 s999 p99", note: "九筒でロン。" },
  },
  四槓子: {
    kana: "スーカンツ", category: "刻子系", closed: "役満", open: "役満",
    condition: "槓子を4組作る。",
    example: { kind: "和了形", groups: "m1111 p2222 s3333 z5555 p99", note: "4組とも槓子。九筒の単騎待ちでロン。" },
  },
  九蓮宝燈: {
    kana: "チューレンポートー", category: "特殊形", closed: "役満", open: null,
    condition: "1種類の数牌で一一一二三四五六七八九九九に、同じ種類の1枚を足して和了する。",
    example: { kind: "和了形", groups: "m111 m2234 m5678 m999", note: "二萬が2枚ある状態から一萬で和了。" },
  },
  純正九蓮宝燈: {
    kana: "ジュンセイチューレンポートー", category: "特殊形", closed: "ダブル役満", open: null,
    condition: "九蓮宝燈の基本形をそろえ、一から九までどの牌でも和了できる形。",
    example: { kind: "和了形", groups: "m111 m2345 m5678 m999", note: "一一一二三四五六七八九九九の九面待ちから五萬でロン。" },
  },
  天和: {
    kana: "テンホー", category: "状況役", closed: "役満", open: null,
    condition: "親が配牌の時点で和了している。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "親の配牌がこの形。" },
  },
  地和: {
    kana: "チーホー", category: "状況役", closed: "役満", open: null,
    condition: "子がチー・ポン・槓の入っていない第一ツモで和了する。",
    example: { kind: "和了形", groups: "m123 m456 p234 s678 p99", note: "子が鳴き・槓のない第一ツモで八索を引く。" },
  },
};
