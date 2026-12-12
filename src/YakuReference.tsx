import { useState, type RefObject } from "react";
import { MahjongTile } from "./MahjongTile";
import { meldTiles } from "./score";
import { referenceYaku, yakuCategories, type TileExample } from "./yakuCatalog";

const groups = [1, 2, 3, 6, "役満"] as const;
type Group = typeof groups[number];
const filters = ["すべて", ...groups, "門前限定", "副露可能"] as const;
type Filter = typeof filters[number];

function formatValue(value: number | string) {
  return typeof value === "number" ? value + "翻" : value;
}

function Example({ example }: { example: TileExample }) {
  return <figure className="yaku-example">
    <figcaption><strong>{example.kind}</strong>{example.note && <span>{example.note}</span>}</figcaption>
    <div className="yaku-example-tiles">
      {example.groups.split(" ").map((group, index) => <span key={index}>
        {meldTiles(group).map((tile, i) => <MahjongTile key={i} tile={tile} size="small" />)}
      </span>)}
    </div>
  </figure>;
}

export function YakuReference({ heading }: { heading: RefObject<HTMLHeadingElement | null> }) {
  const [filter, setFilter] = useState<Filter>("すべて");
  const [category, setCategory] = useState("");
  const visibleYaku = Object.entries(referenceYaku).filter(([, yaku]) => {
    if (category && yaku.category !== category) return false;
    if (filter === "すべて") return true;
    if (filter === "門前限定") return yaku.open === null;
    if (filter === "副露可能") return yaku.open !== null;
    return belongsTo(filter, yaku.closed);
  });
  return <main className="fu-sheet yaku-sheet">
    <nav className="sheet-links" aria-label="資料">
      <a className="sheet-return" href="#calculator">‹ 計算に戻る</a>
      <a href="#fu-reference">符計算早見表</a>
      <a href="#score-reference">得点早見表</a>
    </nav>
    <h1 ref={heading} tabIndex={-1}>役一覧表</h1>
    <p className="rounding">門前の翻数で分類しています。副露はチー・ポン・明槓など、鳴いて面子を作ることです。</p>
    <div className="yaku-controls">
      <div className="score-controls" role="group" aria-label="役の絞り込み">
        {filters.map(value => <button key={value} type="button"
          aria-pressed={filter === value} onClick={() => setFilter(value)}>{formatValue(value)}</button>)}
      </div>
      <div className="yaku-category-control">
        <label>役の特徴
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">すべての特徴</option>
            {yakuCategories.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <span role="status">{visibleYaku.length}件</span>
      </div>
    </div>
    {groups.map(group => {
      const entries = visibleYaku.filter(([, yaku]) => belongsTo(group, yaku.closed));
      if (!entries.length) return null;
      const id = "yaku-group-" + group;
      return <section className="yaku-group" key={group} aria-labelledby={id}>
        <h2 id={id}>{typeof group === "number" ? formatValue(group) + "役" : group}</h2>
        <ul className="yaku-list" role="list">
          {entries.map(([name, yaku]) => <li key={name}>
            <div className="yaku-card-heading">
              <h3><ruby>{name}<rt>{yaku.kana}</rt></ruby></h3>
              <span>{yaku.category}</span>
            </div>
            <div className="yaku-values">
              <dl>
                <div><dt>門前</dt><dd>{formatValue(yaku.closed)}</dd></div>
                {yaku.open === null
                  ? <div className="yaku-rule"><dt>副露</dt><dd>門前限定</dd></div>
                  : <div><dt>副露</dt><dd>{formatValue(yaku.open)}</dd></div>}
              </dl>
              {yaku.open !== null && yaku.open !== yaku.closed && <span className="yaku-rule">食い下がり</span>}
            </div>
            <p>{yaku.condition}</p>
            {yaku.example && <Example example={yaku.example} />}
          </li>)}
        </ul>
      </section>;
    })}
    {visibleYaku.length === 0 && <p>条件に合う役はありません。</p>}
    <details className="yaku-notes">
      <summary>ドラ・流し満貫について</summary>
      <p>ドラ・赤ドラ・裏ドラは翻数を加算します。和了には別に役が必要です。</p>
      <p>流し満貫は、流局時に捨て牌がすべて一・九・字牌で、一枚も鳴かれていない場合の特別な精算です。このアプリの手牌計算は和了時の点数に対応しています。</p>
    </details>
  </main>;
}

function belongsTo(group: Group, value: number | string) {
  return group === "役満" ? typeof value === "string" : value === group;
}
