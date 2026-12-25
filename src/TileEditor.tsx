import { useReducer, useState } from "react";
import { ScoreResult } from "./ScoreResult";
import { ConditionsEditor } from "./ConditionsEditor";
import { MahjongTile } from "./MahjongTile";
import { defaultConditions, isClosed, calculate, meldTiles, type Tiles, type Win } from "./score";
import { samples, initialHistory, insert, modes, required, rows, tileName, toggleRed, replaceTile, removeTile, sortHand, type History, type Mode } from "./tiles";
import "./tiles.css";

function MeldTiles({ meld }: { meld: string }) {
  const tiles = meldTiles(meld);
  const called = meld.search(/[-+]/) - 2;
  const concealed = called < 0;
  const added = meld.includes("+") && called === 2 && tiles.length === 4;
  const label = concealed ? "暗槓" : added ? "加槓" :
    meld.includes("-") ? "チー" : tiles.length === 3 ? "ポン" : "大明槓";
  if (concealed) {
    const red = tiles.findIndex(tile => tile[1] === "0");
    if (red === 0 || red === 3) [tiles[1], tiles[red]] = [tiles[red], tiles[1]];
  }
  const shownTiles = added ? tiles.slice(0, -1) : tiles;
  return <div className="meld-tiles" role="group" aria-label={label}>
    {shownTiles.map((tile, i) =>
      concealed && (i === 0 || i === 3) ? <MahjongTile key={i} faceDown/> :
        added && i === called ? <span key={i} className="added-kan">
          <MahjongTile tile={tiles[3]} sideways/>
          <MahjongTile tile={tile} sideways/>
        </span> : <MahjongTile key={i} tile={tile} sideways={i === called}/>)}
    <span aria-hidden="true">{label}</span>
  </div>;
}

function historyReducer(history: History, action: Tiles | "undo" | "reset") {
  if (action === "reset") return initialHistory;
  if (action === "undo") return history.length > 1 ? history.slice(0,-1) : history;
  return [...history, action];
}
export function TileEditor({ onExit }: { onExit: () => void }) {
  const [history, dispatch] = useReducer(historyReducer, initialHistory);
  const hand = history[history.length - 1];
  const [editing, setEditing] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("手牌");
  const [chi, setChi] = useState<Tiles | null>(null);
  const [message, setMessage] = useState("");
  const [win, setWin] = useState<Win | null>(null);
  const [conditions, setConditions] = useState(defaultConditions);
  function apply(next: Tiles | string) {
    if (typeof next === "string") { setMessage(next); return; }
    if (!isClosed(next.melds) && conditions.riichi) setConditions({ ...conditions, riichi: 0, ippatsu: false, ura: [] });
    dispatch(next); setSelectedIndex(null); setChi(null); setMode("手牌"); setMessage(""); setWin(null);
  }
  function restart() {
    dispatch("reset"); setSelectedIndex(null); setEditing(false); setChi(null); setWin(null); setMessage(""); setMode("手牌");
    setConditions({ ...defaultConditions, round: conditions.round, seat: conditions.seat, honba: conditions.honba, sticks: conditions.sticks });
  }
  const result = win && calculate(hand, win, conditions);
  const winningTile = hand.tiles[hand.winner];
  if (win && result && result.ok) return <ScoreResult score={result} win={win} winningTile={winningTile} c={conditions} edit={() => setWin(null)} restart={restart}/>;
  return <main className="tile-editor">
    <button onClick={onExit}>‹ モード選択</button><h1>手牌から計算</h1>
    <ConditionsEditor value={conditions} closed={isClosed(hand.melds)} change={c => { setConditions(c); setWin(null); }}/>
    <section><h2>手牌 <small>あと{required(hand)}枚</small></h2>
      <p>{editing ? "変更する牌をタップし、牌一覧から入れ替える牌を選択してください。" : "あがった牌を最後に入力。選び直すときは手牌をタップ。"}</p>
      <div className="choices"><button aria-pressed={editing} onClick={() => {setEditing(!editing); setSelectedIndex(null); setMode("手牌"); setChi(null);}}>手牌編集・打牌</button><button onClick={() => apply(sortHand(hand))}>理牌</button></div>
      <div className="rack">{hand.tiles.map((t,i) => <button key={i} className="tile-button" aria-pressed={editing ? selectedIndex === i : hand.winner === i}
        aria-label={tileName(t) + (editing ? "を編集" : "を和了牌に指定")} onClick={() => editing ? setSelectedIndex(selectedIndex === i ? null : i) : apply({ ...hand, winner: i })}>
        <MahjongTile tile={t} selected={editing ? selectedIndex === i : hand.winner === i} decorative/>
      </button>)}</div>
      {editing && selectedIndex !== null && <div className="choices"><button onClick={() => apply(removeTile(hand, selectedIndex))}>{required(hand) === 0 ? "選択牌を打牌" : "選択牌を削除"}</button><button onClick={() => setSelectedIndex(null)}>選択解除</button></div>}
      {winningTile && <p className="winning-tile">{required(hand) === 0 ? "ツモ・和了牌候補" : "最後に入力した牌"} <MahjongTile tile={winningTile} size="small"/></p>}
      {hand.melds.map((m,i) => <div key={i} className="meld">
        <MeldTiles meld={m}/>
        <button onClick={() => apply({...hand, melds: hand.melds.filter((_, j) => j !== i)})}>副露を削除</button>
        {m[0] !== "z" && /[05]/.test(m) && <button onClick={() => apply(toggleRed(hand,i))}>赤五切替</button>}
      </div>)}
      <div className="choices">
      <button onClick={restart}>新しい手牌</button>
      <button disabled={history.length < 2} onClick={() => {dispatch("undo"); setSelectedIndex(null); setChi(null); setMessage(""); setMode("手牌"); setWin(null);}}>1操作戻す</button>
      </div>
      {hand.tiles.length + hand.melds.length === 0 && <div className="sample-hands">
        <h3>サンプルで試す</h3>
        <div className="sample-buttons">{samples.map(sample =>
          <button key={sample.label} onClick={() => apply(sample.hand)}>{sample.label}</button>
        )}</div>
      </div>}
    </section>
    <div aria-label="入力方法" className="choices">{modes.map(m => <button key={m} aria-pressed={mode === m} onClick={() => {setMode(m); setSelectedIndex(null); setChi(null); setMessage("");}}>{m}</button>)}</div>
    {mode === "チー" && <p>完成する順子の先頭牌を選択</p>}
    <div className="pad" role="group" aria-label="牌選択">{[...rows, ["m0","p0","s0"]].map((row,i) => <div key={i}>{row.map(t => {
      const next = editing && selectedIndex !== null && mode === "手牌" ? replaceTile(hand, selectedIndex, t) : insert(hand,t,mode);
      const disabled = typeof next === "string";
      const selected = Boolean(chi?.melds.at(-1)?.startsWith(t));
      return <button key={t} className="tile-button" aria-label={tileName(t)}
        aria-disabled={disabled || undefined} aria-pressed={mode === "チー" ? selected : undefined}
        onClick={() => {
          if (mode === "チー" && !disabled) { setChi(next); setMessage(""); }
          else apply(next);
        }}>
        <MahjongTile tile={t} size="fluid" selected={selected} disabled={disabled} decorative/>
      </button>;
    })}</div>)}</div>
    {chi && <div className="meld"><MeldTiles meld={chi.melds[chi.melds.length - 1]}/>
      <button onClick={() => apply(chi)}>チーを登録</button></div>}
    {message && <p role="alert">{message}</p>}
    <div className="choices">{(["ロン","ツモ"] as const).map(w => <button className="primary" key={w}
      disabled={required(hand) !== 0} onClick={() => setWin(w)}>{w}（{w === "ロン" ? "相手の捨て牌" : "自分で引いた"}）</button>)}</div>
    {result && !result.ok && <p role="alert">{result.message}</p>}
  </main>;
}
