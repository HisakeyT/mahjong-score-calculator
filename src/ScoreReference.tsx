import { useState, type RefObject } from "react";
import { referencePayments, type Method, type Payer } from "./referenceScore";

const fuValues = [20,25,30,40,50,60,70,80,90,100,110];
const limits: [string,number][] = [
  ["満貫 · 5翻",5], ["跳満 · 6〜7翻",6], ["倍満 · 8〜10翻",8],
  ["三倍満 · 11〜12翻",11], ["数え役満 · 13翻以上",13],
];

export function ScoreReference({heading}:{heading:RefObject<HTMLHeadingElement | null>}) {
  const [seat,setSeat] = useState<Payer>("子");
  const [method,setMethod] = useState<Method>("ロン");
  const [fu,setFu] = useState(30);
  const columns = method === "ロン" ? ["ロン点"] : seat === "親" ? ["子3人各","受取合計"] : ["子2人各","親1人","受取合計"];
  function table(caption:string, entries:[string,number][], rowFu = fu) {
    return <table><caption>{caption}</caption><thead><tr><th scope="col">翻数</th>
      {columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
      <tbody>{entries.map(([label,han])=>{
        const payments = referencePayments(rowFu,han,seat,method);
        let values = payments;
        if (payments && method === "ツモ") {
          const total = seat === "親" ? payments[0] * 3 : payments[0] * 2 + payments[1];
          values = [...payments, total];
        }
        return <tr key={label}><th scope="row">{label}</th>{columns.map((c,i)=>
          <td key={c}>{values ? values[i].toLocaleString("ja-JP") : <span aria-label="該当なし">―</span>}</td>)}</tr>;
      })}</tbody></table>;
  }
  return <main className="fu-sheet points-sheet">
    <nav className="sheet-links" aria-label="資料">
      <a className="sheet-return" href="#calculator">‹ 計算に戻る</a>
      <a href="#fu-reference">符計算早見表</a>
      <a href="#yaku-reference">役一覧表</a>
    </nav>
    <h1 ref={heading} tabIndex={-1}>得点早見表</h1>
    {method === "ツモ" ? <div className="recall"><b>{seat === "親" ? "親のツモは子3人が同額" : "子のツモは「子の分・親の分」の順"}</b>
      <p>{seat === "親" ? "「500オール」なら、子3人が500点ずつ渡します。" : "「500・1,000」なら、ほかの子2人が500点ずつ、親が1,000点を渡します。"}</p>
    </div> : <div className="recall"><b>まずは子の30符ロン</b><p>1〜4翻の順に</p><strong>1,000 → 2,000 → 3,900 → 7,700</strong></div>}
    <div className="score-controls"><div role="group" aria-label="和了者">{(["子","親"] as const).map(v=>
      <button key={v} aria-pressed={seat===v} onClick={()=>setSeat(v)}>{v}</button>)}</div>
      <div role="group" aria-label="和了方法">{(["ロン","ツモ"] as const).map(v=>
        <button key={v} aria-pressed={method===v} onClick={()=>setMethod(v)}>{v}</button>)}</div>
      <select aria-label="符数" value={fu} onChange={e=>setFu(Number(e.target.value))}>{fuValues.map(v=><option key={v} value={v}>{v}符</option>)}</select></div>
    {table(seat+"の"+method+" · "+fu+"符（点）",[1,2,3,4].map(h=>[h+"翻",h]))}
    <p className="wait-note">0本場・供託なし。切り上げ満貫なし。{method === "ツモ" && "1本場につき、3人がそれぞれ100点追加します。"}</p>
    <p className="pattern"><b>符が2倍なら、1翻分と同じ。</b><br/>30符2翻 ＝ 60符1翻</p>
    <details><summary>満貫以上の得点</summary>
      <p>3翻は70符以上、4翻は40符以上で満貫。5翻からは符を使いません。</p>
      {table(seat+"の"+method+"（点）",limits,30)}
      <p className="wait-note">満貫を基準に、跳満は1.5倍、倍満は2倍、三倍満は3倍、役満は4倍。通常の役満は数え役満と同額。ダブル役満はその2倍。</p>
    </details>
  </main>;
}
