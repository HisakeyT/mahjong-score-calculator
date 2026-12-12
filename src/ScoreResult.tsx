import { useEffect, useRef } from "react";
import { calculate, winds, type Conditions, type Win } from "./score";
import { explainYaku } from "./yaku";
import { MahjongTile } from "./MahjongTile";

type Score = Extract<ReturnType<typeof calculate>, {ok:true}>;
const points = (n:number) => n.toLocaleString("ja-JP") + "点";

export function ScoreResult({ score, win, winningTile, c, edit, restart }: {
  score: Score; win: Win; winningTile: string; c: Conditions; edit: () => void; restart: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const { payments, deposits, breakdown } = score;
  const total = payments?.reduce((sum, n) => sum + n, 0);
  return <main className="tile-editor result">
    <button onClick={edit}>‹ 手牌を訂正</button>
    <h1 tabIndex={-1} ref={heading}>計算結果</h1>
    <div className="payout"><p>{winds[c.round]}場・{winds[c.seat]}家（{c.seat === 0 ? "親" : "子"}）・{c.honba}本場</p>
      <h2 role="status">{win}　{points(total ?? score.basePoints)}</h2>
      {payments ? <ul>{payments.map((n,i) => n > 0 && <li key={i}>
        {win === "ロン" ? "捨てた人" : winds[i] + "家（" + (i === 0 ? "親" : "子") + "）"}から {points(n)}
      </li>)}</ul> : <p>責任払いの可能性があります。上は和了点です。誰が鳴かせたかを確認して支払いを決めてください。</p>}
      {deposits > 0 && <p>供託棒から別に受け取り　{points(deposits)}</p>}
    </div>
    <p className="winning-tile">和了牌 <MahjongTile tile={winningTile} size="small"/></p>
    <section><h2>成立した役 <small>{score.yakuman ? (score.yakuman === 1 ? "役満" : score.yakuman + "倍役満") : score.han + "翻"}</small></h2>
      {score.yaku.map(y => <div className="yaku" key={y.name}>
        <strong>{y.name.replace(/^翻牌 /,"役牌・")}</strong>
        <span>{typeof y.fanshu === "number" ? y.fanshu + "翻" : y.fanshu.length === 1 ? "役満" : "ダブル役満"}</span>
        <p>{explainYaku(y.name)}</p>
      </div>)}
    </section>
    {breakdown ? <details className="fu-details"><summary>{breakdown.total}符の内訳を見る</summary>
      <dl>{breakdown.lines.map((line,i) => <div key={i}><dt>{line.label}</dt><dd>{line.fu}符</dd></div>)}</dl>
      <p>{breakdown.raw === breakdown.total ? "合計 " + breakdown.total + "符" : breakdown.raw + "符を切り上げて" + breakdown.total + "符"}</p>
    </details> : <p>役満は符を使わずに点数を決めます。</p>}
    <button onClick={restart}>新しい手牌</button>
  </main>;
}
