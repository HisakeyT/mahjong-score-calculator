import { useReducer, useState } from "react";
import { ScoreResult } from "./ScoreResult";
import { ConditionsEditor } from "./ConditionsEditor";
import { defaultConditions, isClosed, calculate, meldTiles, type Tiles, type Win } from "./score";
import { example, initialHistory, insert, modes, required, rows, tileName, toggleRed, type History, type Mode } from "./tiles";
import "./tiles.css";

function historyReducer(history: History, action: Tiles | "undo" | "reset") {
  if (action === "reset") return initialHistory;
  if (action === "undo") return history.length > 1 ? history.slice(0,-1) : history;
  return [...history, action];
}
export function TileEditor({ onExit }: { onExit: () => void }) {
  const [history, dispatch] = useReducer(historyReducer, initialHistory);
  const hand = history[history.length - 1];
  const [mode, setMode] = useState<Mode>("手牌");
  const [chi, setChi] = useState<Tiles | null>(null);
  const [message, setMessage] = useState("");
  const [win, setWin] = useState<Win | null>(null);
  const [conditions, setConditions] = useState(defaultConditions);
  function apply(next: Tiles | string) {
    if (typeof next === "string") { setMessage(next); return; }
    if (!isClosed(next.melds) && conditions.riichi) setConditions({ ...conditions, riichi: 0, ippatsu: false, ura: [] });
    dispatch(next); setChi(null); setMode("手牌"); setMessage(""); setWin(null);
  }
  function restart() {
    dispatch("reset"); setChi(null); setWin(null); setMessage(""); setMode("手牌");
    setConditions({ ...defaultConditions, round: conditions.round, seat: conditions.seat, honba: conditions.honba, sticks: conditions.sticks });
  }
  const result = win && calculate(hand, win, conditions);
  if (win && result && result.ok) return <ScoreResult score={result} win={win} c={conditions} edit={() => setWin(null)} restart={restart}/>;
  return <main className="tile-editor">
    <button onClick={onExit}>‹ モード選択</button><h1>手牌から計算</h1>
    <ConditionsEditor value={conditions} closed={isClosed(hand.melds)} change={c => { setConditions(c); setWin(null); }}/>
    <section><h2>手牌 <small>あと{required(hand)}枚</small></h2>
      <p>あがった牌を最後に入力。選び直すときは手牌をタップ。</p>
      <div className="rack">{hand.tiles.map((t,i) => <button key={i} className="tile" aria-pressed={hand.winner === i}
        aria-label={tileName(t) + "を和了牌に指定"} onClick={() => apply({ ...hand, winner: i })}>{tileName(t)}</button>)}</div>
      {hand.tiles[hand.winner] && <p>和了牌　{tileName(hand.tiles[hand.winner])}</p>}
      {hand.melds.map((m,i) => <div key={i} className="meld">
        <span>{meldTiles(m).map(tileName).join(" ")}　{m.includes("-") ? "チー" : m.includes("+") ? meldTiles(m).length === 3 ? "ポン" : "明槓" : "暗槓"}</span>
        {m[0] !== "z" && /[05]/.test(m) && <button onClick={() => apply(toggleRed(hand,i))}>赤五切替</button>}
      </div>)}
      <button disabled={history.length < 2} onClick={() => {dispatch("undo"); setChi(null); setMessage(""); setMode("手牌"); setWin(null);}}>1操作戻す</button>
      {hand.tiles.length + hand.melds.length === 0 && <button onClick={() => apply(example)}>白ポンの例</button>}
    </section>
    <div aria-label="入力方法" className="choices">{modes.map(m => <button key={m} aria-pressed={mode === m} onClick={() => {setMode(m); setChi(null); setMessage("");}}>{m}</button>)}</div>
    {mode === "チー" && <p>完成する順子の先頭牌を選択</p>}
    <div className="pad">{[...rows, ["m0","p0","s0"]].map((row,i) => <div key={i}>{row.map(t => <button key={t} className={'tile suit-' + t[0]} aria-label={tileName(t)}
      onClick={() => {
        const next = insert(hand,t,mode);
        if (mode === "チー" && typeof next !== "string") { setChi(next); setMessage(""); }
        else { setChi(null); apply(next); }
      }}>{tileName(t)}</button>)}</div>)}</div>
    {chi && <p>{meldTiles(chi.melds[chi.melds.length - 1]).map(tileName).join("・")}　
      <button onClick={() => apply(chi)}>チーを登録</button></p>}
    {message && <p role="alert">{message}</p>}
    <div className="choices">{(["ロン","ツモ"] as const).map(w => <button className="primary" key={w}
      disabled={required(hand) !== 0} onClick={() => setWin(w)}>{w}（{w === "ロン" ? "相手の捨て牌" : "自分で引いた"}）</button>)}</div>
    {result && !result.ok && <p role="alert">{result.message}</p>}
    <button onClick={restart}>新しい手牌</button>
  </main>;
}
