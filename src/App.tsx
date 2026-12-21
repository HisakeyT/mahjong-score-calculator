import { TileEditor } from "./TileEditor";
import { Home } from "./Home";
import { useEffect, useState } from "react";
import { initialHand, scoreFu, type GroupKind, type Hand, type TileClass, type Wind } from "./fu";

const questions = ["和了方法は？", "副露・暗槓は？", "暗刻は？", "雀頭は？", "待ち形は？"];
const winds: Wind[] = ["東", "南", "西", "北"];
const tileClasses: TileClass[] = ["中張牌", "幺九牌"];
const help = [
  "七対子はロン・ツモとも25符です。",
  "幺九牌は一・九・字牌、中張牌は二〜八の数牌です。加槓は1組として入力します。",
  "和了前から手中にあった暗刻を登録します。双碰で完成した刻子は待ち形で指定します。",
  "連風牌の雀頭は4符として計算します。",
  "両面（りゃんめん）は六七に五・八、嵌張（かんちゃん）は二四に三、辺張（ぺんちゃん）は一二に三。単騎は雀頭、双碰は刻子が完成する待ちです。",
];

export function App({ route = "" }: { route?: string }) {
  const [editing, setEditing] = useState(false);
  const [step, setStep] = useState(-1);
  const [hand, setHand] = useState<Hand>(initialHand);
  const [pending, setPending] = useState<GroupKind | null>(null);
  const [windPair, setWindPair] = useState(false);
  const [doubleWait, setDoubleWait] = useState(false);
  useEffect(() => {
    if (route === "#hand") { setEditing(true); setStep(-1); }
    if (route === "#fu") { setEditing(false); setStep(0); }
    if (route === "#home") { setEditing(false); setStep(-1); }
  }, [route]);
  function navigate(mode: "hand" | "fu" | "home") {
    location.hash = mode;
    setEditing(mode === "hand");
    if (mode === "fu") restart();
    if (mode === "home") move(-1);
  }
  function update(patch: Partial<Hand>) { setHand(h => ({ ...h, ...patch })); }
  function move(next: number) {
    setPending(null);
    setDoubleWait(false);
    setWindPair(false);
    setStep(next);
  }
  function restart() { setHand(initialHand); move(0); }
  function groupList(index: number) {
    return hand.groups.filter(g => (g.kind === "暗刻") === (index === 2))
      .map(g => g.kind === "チー" ? g.kind : g.tiles + "の" + g.kind).join("、") || "なし";
  }
  function addGroup(kind: GroupKind, tiles: TileClass) {
    update({ groups: [...hand.groups, { kind, tiles }] });
    setPending(null);
  }
  function options<T extends string>(items: readonly T[], select: (value: T) => void) {
    return <div className="choices">{items.map(item =>
      <button key={item} onClick={() => select(item)}>{item}</button>)}</div>;
  }
  const summaries = [hand.win, groupList(1), groupList(2), hand.pair, hand.wait];
  const result = step === 5 ? scoreFu(hand) : null;
  if (editing) return <><a className="mobile-fu-link" href="#fu-reference">符計算早見表</a><TileEditor onExit={() => navigate("home")} /></>;
  if (step < 0) return <Home onHand={() => navigate("hand")} onFu={() => navigate("fu")} />;
  return <main>
    <h1>麻雀の点数計算</h1>
      <button onClick={() => navigate("home")}>‹ モード選択</button><h2>符だけ確認</h2>
      {questions.map((question, index) => {
        if (index > step || (hand.win === "七対子" && index > 0)) return null;
        if (index < step) return <button className="summary" key={question} onClick={() => move(index)}>
          {question} <strong>{summaries[index]}</strong><span>変更</span></button>;
        return <section key={question}>
          <h3>{question}</h3>
          <details><summary>用語と牌例</summary>{help[index]}</details>
          {index === 0 && options(["ロン", "ツモ", "七対子"] as const, win => {
            update({ win }); move(win === "七対子" ? 5 : 1);
          })}
          {(index === 1 || index === 2) && <>
            {hand.groups.map((g, i) => (g.kind === "暗刻") === (index === 2) &&
              <button key={i} onClick={() => update({ groups: hand.groups.filter((_, n) => i !== n) })}>
                {g.kind === "チー" ? "チー" : g.tiles + "の" + g.kind}を削除</button>)}
            {hand.groups.length < 4 && (pending ? <>
              <p>{pending}の牌種</p>{options(tileClasses, tiles => addGroup(pending, tiles))}
              <button onClick={() => setPending(null)}>戻る</button>
            </> : options(index === 1 ? ["チー", "ポン", "大明槓", "加槓", "暗槓"] as const : ["暗刻"] as const,
              kind => kind === "チー" ? addGroup(kind, "中張牌") : setPending(kind)))}
            {!pending && <button className="primary" onClick={() => move(index + 1)}>
              {groupList(index) === "なし" ? "なし" : "次へ"}</button>}
          </>}
          {index === 3 && <>
            {options(["数牌", "三元牌", "風牌"] as const, pair => {
              if (pair === "風牌") { setWindPair(true); return; }
              update({ pair }); move(4);
            })}
            {windPair && <>{(["round", "seat"] as const).map(key => <label key={key}>
              {key === "round" ? "場風" : "自風"} <select value={hand[key]} onChange={e => update({ [key]: e.target.value })}>
                {winds.map(w => <option key={w}>{w}</option>)}</select></label>)}
              <p>雀頭の風牌</p>{options(winds, pair => { update({ pair }); move(4); })}</>}
          </>}
          {index === 4 && <>
            {hand.groups.length === 4 && <p>4面子が確定しているため、雀頭を完成させる単騎待ちです。</p>}
            {options(hand.groups.length === 4 ? ["単騎"] as const : ["両面", "嵌張", "辺張", "単騎", "双碰"] as const, wait => {
              if (wait === "双碰") { setDoubleWait(true); return; }
              update({ wait }); move(5);
            })}
            {doubleWait && (
              <><p>双碰で完成した刻子の牌種</p>{options(tileClasses, winningClass => {
                update({ wait: "双碰", winningClass }); move(5);
              })}</>)}
          </>}
        </section>;
      })}
      {result && <section aria-label="計算結果"><h2>{result.total}符</h2>
        <dl>{result.lines.map((line, i) => <div key={i}><dt>{line.label}</dt><dd>{line.fu}符</dd></div>)}</dl>
        {result.raw !== result.total && <p>{result.raw}符を切り上げて{result.total}符</p>}
        <button onClick={restart}>新しく計算する</button>
      </section>}
  </main>;
}
