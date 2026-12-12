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
  example?: TileExample;
}

// Use the scoring result names. The variable award names (風牌・三元牌) share one row.
export const referenceYaku: Record<ScoringYakuName | "役牌", YakuDetails> = {
  立直: {
    kana: "りーち", category: "基本役", closed: 1, open: null,
    condition: "門前でテンパイし、リーチを宣言する。",
  },
  門前清自摸和: {
    kana: "めんぜんちんつもほう", category: "基本役", closed: 1, open: null,
    condition: "門前で自分で和了牌を引く。",
  },
  断幺九: {
    kana: "たんやおちゅう", category: "基本役", closed: 1, open: 1,
    condition: "二〜八の数牌だけでそろえる。鳴いても成立（喰いタンあり）。",
  },
  役牌: {
    kana: "やくはい", category: "基本役", closed: 1, open: 1,
    condition: "三元牌（白・發・中）・場風牌・自風牌の刻子か槓子を作る。該当するごとに1翻、場風と自風が同じなら1組で2翻。",
    example: { kind: "手牌の一部", groups: "z555", note: "白の刻子。" },
  },
  平和: {
    kana: "ぴんふ", category: "順子系", closed: 1, open: null,
    condition: "順子4組、役牌以外の雀頭で、両面待ちを和了する。",
    example: { kind: "和了形", groups: "m345 p234 p678 s456 z44", note: "北が役牌でない場合。六七筒で五・八筒を待ち、八筒で和了。" },
  },
  一盃口: {
    kana: "いーぺーこー", category: "順子系", closed: 1, open: null,
    condition: "同じ種類・同じ数字の順子を2組作る。",
    example: { kind: "手牌の一部", groups: "m234 m234" },
  },
  一発: {
    kana: "いっぱつ", category: "状況役", closed: 1, open: null,
    condition: "リーチ後、チー・ポン・槓が入らず、次の自分のツモまでに和了する。",
  },
  海底摸月: {
    kana: "はいていもーゆえ", category: "状況役", closed: 1, open: 1,
    condition: "その局の最後の通常のツモ牌で和了する。",
  },
  河底撈魚: {
    kana: "ほうていらおゆい", category: "状況役", closed: 1, open: 1,
    condition: "その局の最後の捨て牌でロンする。",
  },
  嶺上開花: {
    kana: "りんしゃんかいほう", category: "状況役", closed: 1, open: 1,
    condition: "槓の直後に補充した嶺上牌でツモ和了する。",
  },
  槍槓: {
    kana: "ちゃんかん", category: "状況役", closed: 1, open: 1,
    condition: "他家がポンに加えて槓しようとした牌でロンする。",
  },
  三色同順: {
    kana: "さんしょくどうじゅん", category: "順子系", closed: 2, open: 1,
    condition: "萬子・筒子・索子で同じ数字の順子を作る。",
    example: { kind: "手牌の一部", groups: "m234 p234 s234" },
  },
  一気通貫: {
    kana: "いっきつうかん", category: "順子系", closed: 2, open: 1,
    condition: "同じ種類の数牌で一二三・四五六・七八九の順子を作る。",
    example: { kind: "手牌の一部", groups: "m123 m456 m789" },
  },
  ダブル立直: {
    kana: "だぶるりーち", category: "状況役", closed: 2, open: null,
    condition: "チー・ポン・槓が入る前の最初の打牌でリーチする。",
  },
  混全帯幺九: {
    kana: "ほんちゃんたいやおちゅう", category: "幺九牌系", closed: 2, open: 1,
    condition: "各面子と雀頭に一・九・字牌のいずれかを含め、順子と字牌も使う。",
    example: { kind: "和了形", groups: "m123 p789 s111 z555 z22" },
  },
  七対子: {
    kana: "ちーといつ", category: "特殊形", closed: 2, open: null,
    condition: "異なる7種類の対子を作る。",
    example: { kind: "和了形", groups: "m11 m55 p22 p77 s33 s88 z55" },
  },
  対々和: {
    kana: "といといほう", category: "刻子系", closed: 2, open: 2,
    condition: "4組の面子すべてを刻子か槓子にする。",
    example: { kind: "手牌の一部", groups: "m222 p444 s777 z555" },
  },
  三暗刻: {
    kana: "さんあんこー", category: "刻子系", closed: 2, open: 2,
    condition: "暗刻・暗槓を合わせて3組作る。ロンで完成した刻子は明刻として数える。",
  },
  三槓子: {
    kana: "さんかんつ", category: "刻子系", closed: 2, open: 2,
    condition: "槓子を3組作る。",
  },
  三色同刻: {
    kana: "さんしょくどうこー", category: "刻子系", closed: 2, open: 2,
    condition: "萬子・筒子・索子で同じ数字の刻子か槓子を作る。",
    example: { kind: "手牌の一部", groups: "m777 p777 s777" },
  },
  混老頭: {
    kana: "ほんろうとう", category: "幺九牌系", closed: 2, open: 2,
    condition: "一・九の数牌と字牌だけでそろえる。両方を使う。",
  },
  小三元: {
    kana: "しょうさんげん", category: "刻子系", closed: 2, open: 2,
    condition: "三元牌2種類を刻子か槓子、残り1種類を雀頭にする。役牌の2翻も加わる。",
  },
  混一色: {
    kana: "ほんいつ", category: "染め手系", closed: 3, open: 2,
    condition: "萬子・筒子・索子のいずれか1種類と字牌だけでそろえる。",
    example: { kind: "和了形", groups: "p123 p456 p789 z555 z11" },
  },
  純全帯幺九: {
    kana: "じゅんちゃんたいやおちゅう", category: "幺九牌系", closed: 3, open: 2,
    condition: "各面子と雀頭に一か九を含め、順子も使う。字牌は使わない。",
    example: { kind: "和了形", groups: "m123 p789 s111 p111 m99" },
  },
  二盃口: {
    kana: "りゃんぺーこー", category: "順子系", closed: 3, open: null,
    condition: "同じ順子2組の組み合わせを2セット作る。",
    example: { kind: "手牌の一部", groups: "m234 m234 p678 p678" },
  },
  清一色: {
    kana: "ちんいつ", category: "染め手系", closed: 6, open: 5,
    condition: "萬子・筒子・索子のいずれか1種類だけでそろえる。",
    example: { kind: "和了形", groups: "p123 p234 p567 p789 p88" },
  },
  国士無双: {
    kana: "こくしむそう", category: "特殊形", closed: "役満", open: null,
    condition: "13種類の一・九・字牌を各1枚そろえ、そのうち1種類を対子にする。",
    example: { kind: "和了形", groups: "m19 p19 s19 z1123 z4567", note: "東が対子の状態から中で和了。" },
  },
  国士無双十三面: {
    kana: "こくしむそうじゅうさんめん", category: "特殊形", closed: "ダブル役満", open: null,
    condition: "13種類の一・九・字牌を1枚ずつそろえ、どの牌でも対子を作って和了できる形。",
    example: { kind: "和了前の形", groups: "m19 p19 s19 z1234 z567" },
  },
  四暗刻: {
    kana: "すーあんこー", category: "刻子系", closed: "役満", open: null,
    condition: "暗刻・暗槓を合わせて4組作る。双碰待ちではツモで成立する。",
    example: { kind: "和了形", groups: "m111 p222 s333 s999 z55", note: "九索と白の双碰待ちから九索をツモ。" },
  },
  四暗刻単騎: {
    kana: "すーあんこーたんき", category: "刻子系", closed: "ダブル役満", open: null,
    condition: "暗刻・暗槓を合わせて4組そろえ、単騎待ちで雀頭を完成させる。",
  },
  大三元: {
    kana: "だいさんげん", category: "刻子系", closed: "役満", open: "役満",
    condition: "白・發・中をすべて刻子か槓子にする。",
    example: { kind: "手牌の一部", groups: "z555 z666 z777" },
  },
  小四喜: {
    kana: "しょうすーしー", category: "刻子系", closed: "役満", open: "役満",
    condition: "風牌3種類を刻子か槓子、残り1種類を雀頭にする。",
    example: { kind: "手牌の一部", groups: "z111 z222 z333 z44" },
  },
  大四喜: {
    kana: "だいすーしー", category: "刻子系", closed: "ダブル役満", open: "ダブル役満",
    condition: "東・南・西・北をすべて刻子か槓子にする。",
    example: { kind: "手牌の一部", groups: "z111 z222 z333 z444" },
  },
  字一色: {
    kana: "つーいーそー", category: "染め手系", closed: "役満", open: "役満",
    condition: "字牌だけでそろえる。",
  },
  緑一色: {
    kana: "りゅーいーそー", category: "染め手系", closed: "役満", open: "役満",
    condition: "二・三・四・六・八索と發のうち、緑色の牌だけでそろえる。發はなくても成立する。",
  },
  清老頭: {
    kana: "ちんろうとう", category: "幺九牌系", closed: "役満", open: "役満",
    condition: "一・九の数牌だけで4組の刻子・槓子と雀頭を作る。",
  },
  四槓子: {
    kana: "すーかんつ", category: "刻子系", closed: "役満", open: "役満",
    condition: "槓子を4組作る。",
  },
  九蓮宝燈: {
    kana: "ちゅーれんぽーとー", category: "特殊形", closed: "役満", open: null,
    condition: "1種類の数牌で一一一二三四五六七八九九九に、同じ種類の1枚を足して和了する。",
    example: { kind: "和了形", groups: "m111 m2234 m5678 m999", note: "二萬が2枚ある状態から一萬で和了。" },
  },
  純正九蓮宝燈: {
    kana: "じゅんせいちゅーれんぽーとー", category: "特殊形", closed: "ダブル役満", open: null,
    condition: "九蓮宝燈の基本形をそろえ、一から九までどの牌でも和了できる形。",
    example: { kind: "和了前の形", groups: "m111 m2345 m678 m999" },
  },
  天和: {
    kana: "てんほー", category: "状況役", closed: "役満", open: null,
    condition: "親が配牌の時点で和了している。",
  },
  地和: {
    kana: "ちーほー", category: "状況役", closed: "役満", open: null,
    condition: "子がチー・ポン・槓の入っていない第一ツモで和了する。",
  },
};
