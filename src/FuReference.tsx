import type { RefObject } from "react";
import { meldFu, type GroupKind } from "./fu";
import { MahjongTile } from "./MahjongTile";

const melds: { name: string; kind: GroupKind }[] = [
  { name: "順子", kind: "チー" }, { name: "明刻", kind: "ポン" },
  { name: "暗刻", kind: "暗刻" }, { name: "明槓・加槓", kind: "大明槓" },
  { name: "暗槓", kind: "暗槓" },
];

function Entries({ title, items }: { title: string; items: [string,string][] }) {
  return <section className="fu-entries"><h2>{title}</h2><dl>
    {items.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
  </dl></section>;
}

export function FuReference({ heading }: { heading: RefObject<HTMLHeadingElement | null> }) {
  return <main className="fu-sheet">
    <nav className="sheet-links" aria-label="資料">
      <a className="sheet-return" href="#calculator">‹ 計算に戻る</a>
      <a href="#score-reference">得点早見表</a>
      <a href="#yaku-reference">役一覧表</a>
    </nav>
    <h1 ref={heading} tabIndex={-1}>符計算早見表</h1>
    <p className="rounding"><strong>基本20符</strong> ＋ 加符 → 10符単位に切り上げ</p>
    <div className="recall"><b>中張牌の明刻は2符</b>
      <p>一・九・字牌なら <strong>×2</strong>　暗刻なら <strong>×2</strong></p>
      <p>同じ牌種・明暗で、刻子から槓子になると <strong>×4</strong></p>
    </div>
    <table><caption>面子の符</caption><thead><tr>
      <th scope="col">面子</th>
      <th scope="col">中張牌<small>数牌の二〜八</small>
        <span className="fu-tile-examples"><MahjongTile tile="p2" size="small"/> <MahjongTile tile="s8" size="small"/></span>
      </th>
      <th scope="col">幺九牌<small>一・九・字牌</small>
        <span className="fu-tile-examples"><MahjongTile tile="m1" size="small"/> <MahjongTile tile="p9" size="small"/> <MahjongTile tile="z1" size="small"/></span>
      </th>
    </tr></thead><tbody>
      {melds.map(({name, kind}) => <tr key={name}><th scope="row">{name}</th>
        <td>{meldFu(kind,"中張牌")}符</td><td>{meldFu(kind,"幺九牌")}符</td></tr>)}
    </tbody></table>
    <p className="wait-note">双碰の刻子：ロンは明刻、ツモは暗刻。</p>
    <Entries title="和了" items={[["門前ロン","＋10符"],["ツモ","＋2符"],["副露ロン","0符"]]}/>
    <Entries title="雀頭" items={[["三元牌・自風牌・場風牌","＋2符"],["連風牌","＋4符"],["その他","0符"]]}/>
    <Entries title="待ち" items={[["単騎・嵌張・辺張","＋2符"],["両面・双碰","0符"]]}/>
    <Entries title="例外" items={[["平和ツモ","20符"],["七対子","25符"],["副露平和形のロン","30符"]]}/>
  </main>;
}
