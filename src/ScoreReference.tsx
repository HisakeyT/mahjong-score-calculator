import { useState, type RefObject } from "react";
import { referencePayments, type Method, type Payer } from "./referenceScore";

const fuValues = [20,25,30,40,50,60,70,80,90,100,110];
const hanValues = [1,2,3,4];
const limits: [string,string,number][] = [
  ["満貫","5翻",5], ["跳満","6〜7翻",6], ["倍満","8〜10翻",8],
  ["三倍満","11〜12翻",11], ["役満","―",13],
];
const number = (value: number) => value.toLocaleString("ja-JP");

function Payments({ values }: { values: number[] | null }) {
  if (!values) return <span className="score-invalid" aria-label="該当なし">―</span>;
  return <span className="score-payment">{values.map((value, i) =>
    <span key={i}>{i > 0 && <span className="payment-separator">・</span>}{number(value)}</span>
  )}</span>;
}

function PointsTable({ seat, method, values = fuValues }: { seat: Payer; method: Method; values?: number[] }) {
  const mangan = referencePayments(30,5,seat,method)!;
  return <table className="score-matrix">
    <caption>{seat}の{method}（点）</caption>
    <thead><tr><th scope="col">符数</th>{hanValues.map(han => <th scope="col" key={han}>{han}翻</th>)}</tr></thead>
    <tbody>{values.map(fu => <tr key={fu}><th scope="row">{fu}符</th>
      {hanValues.map(han => {
        const payments = referencePayments(fu,han,seat,method);
        const isMangan = payments !== null && payments.every((value, index) => value === mangan[index]);
        return <td key={han} className={isMangan ? "score-mangan" : undefined}>
          {isMangan ? "満貫" : <Payments values={payments}/>}
        </td>;
      })}
    </tr>)}</tbody>
  </table>;
}

export function ScoreReference({heading}:{heading:RefObject<HTMLHeadingElement | null>}) {
  const [seat,setSeat] = useState<Payer>("子");
  const [method,setMethod] = useState<Method>("ロン");
  return <main className="fu-sheet points-sheet">
    <nav className="sheet-links" aria-label="資料">
      <a className="sheet-return" href="#calculator">‹ 計算に戻る</a>
      <a href="#fu-reference">符計算早見表</a>
      <a href="#yaku-reference">役一覧表</a>
    </nav>
    <h1 ref={heading} tabIndex={-1}>得点早見表</h1>
    <div className="score-controls">
      <div role="group" aria-label="和了者">{(["子","親"] as const).map(value =>
        <button key={value} aria-pressed={seat === value} onClick={() => setSeat(value)}>{value}</button>)}</div>
      <div role="group" aria-label="和了方法">{(["ロン","ツモ"] as const).map(value =>
        <button key={value} aria-pressed={method === value} onClick={() => setMethod(value)}>{value}</button>)}</div>
    </div>
    {method === "ツモ" && <p className="wait-note">{seat === "子"
      ? "上段は子2人それぞれ、下段は親1人の支払い額。"
      : "各子3人それぞれの支払い額（オール）。"}</p>}
    <PointsTable seat={seat} method={method}/>
    <p className="wait-note">― は成立しない組み合わせ。0本場・供託なし、切り上げ満貫なし。{method === "ツモ" && "1本場につき各家100点を追加。"}</p>

    <h2>満貫以上の早見表</h2>
    <table className="score-limits">
      <caption>満貫以上の支払い額（点）</caption>
      <thead><tr><th scope="col">名称<small>翻数</small></th>
        <th scope="col">子<small>ロン／ツモ</small></th><th scope="col">親<small>ロン／ツモ</small></th>
      </tr></thead>
      <tbody>{limits.map(([name,han,value]) => <tr key={name}>
        <th scope="row">{name}<small>{han}</small></th>
        {(["子","親"] as const).map(payer => <td key={payer}>
          <span className="limit-payment"><small>ロン</small><Payments values={referencePayments(30,value,payer,"ロン")}/></span>
          <span className="limit-payment"><small>ツモ</small><Payments values={referencePayments(30,value,payer,"ツモ")}/></span>
        </td>)}
      </tr>)}</tbody>
    </table>
    <p className="wait-note">子ツモは子・親の順。親ツモは各子の支払い額。3翻70符以上・4翻40符以上も満貫。</p>
    <p className="wait-note">13翻以上は数え役満。ダブル役満は役満の2倍、複数役満は役満の倍数で精算します。</p>

    <details className="score-learning">
      <summary>点数の覚え方</summary>
      <h3>基本は子のロン・1翻</h3>
      <table><caption>30〜50符は10符ごとに300点増える</caption>
        <thead><tr>{[30,40,50].map(fu => <th scope="col" key={fu}>{fu}符</th>)}</tr></thead>
        <tbody><tr>{[30,40,50].map(fu => <td key={fu}>{number(referencePayments(fu,1,"子","ロン")![0])}</td>)}</tr></tbody>
      </table>
      <h3>1翻増えると約2倍</h3>
      <PointsTable seat="子" method="ロン" values={[30,40,50]}/>
      <p>端数の切り上げと満貫の上限があるため、正確に2倍にならない場合があります。</p>
      <h3>符が2倍なら1翻増えた場合と同じ</h3>
      <ul><li>60符1翻 ＝ 30符2翻</li><li>80符1翻 ＝ 40符2翻</li><li>100符1翻 ＝ 50符2翻</li></ul>
      <p>この関係で、覚える点数を減らせます。</p>
      <h3>ツモの共通点</h3>
      <p>同じ符・翻なら、子のツモで親が支払う額と、親のツモで各子が支払う額は同じです。</p>
    </details>
  </main>;
}
