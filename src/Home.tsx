import { MahjongTile } from "./MahjongTile";
import "./home.css";

export function Home({ onHand, onFu }: { onHand: () => void; onFu: () => void }) {
  return <main className="home">
    <header className="home-hero">
      <h1>麻雀の点数計算</h1>
      <div className="home-tiles" aria-hidden="true">
        {["m1", "m2", "m3", "p5", "s1"].map(tile => <MahjongTile key={tile} tile={tile} decorative />)}
      </div>
      <h2>麻雀の点数計算を、<br />もっと簡単に。</h2>
      <p>アガった手牌を選ぶだけ。<br />点数・役・符の内訳を、わかりやすく確認できます。</p>
    </header>
    <section className="home-section" aria-labelledby="home-purpose">
      <h2 id="home-purpose">何をしたいですか？</h2>
      <button className="home-card home-primary" aria-label="手牌から計算" onClick={onHand}>
        <span className="home-badge">初心者にもおすすめ</span>
        <strong>手牌から点数を計算する</strong>
        <span>牌を入力して、点数・役・符をまとめて確認。</span>
        <span className="home-cta">点数計算をはじめる <span aria-hidden="true">→</span></span>
      </button>
      <button className="home-card" aria-label="符だけ確認" onClick={onFu}>
        <strong>符だけ計算する <span aria-hidden="true">→</span></strong>
        <span>役や翻数が分かっている方へ。<br />面子や待ち形を選んで符を確認します。</span>
      </button>
    </section>
    <section className="home-section" aria-labelledby="home-learning">
      <h2 id="home-learning">早見表・麻雀の学習</h2>
      <div className="home-resources">
        {[
          ["fu-reference", "＋", "符計算早見表", "面子・待ち形の符を確認"],
          ["score-reference", "▤", "得点早見表", "符と翻から支払いを確認"],
          ["yaku-reference", "▥", "役一覧表", "牌の例で役を覚える"],
        ].map(([href, icon, title, description]) => <a className="home-card" key={href} href={`#${href}`} aria-label={title}>
          <span className="home-resource-icon" aria-hidden="true">{icon}</span><strong>{title}</strong><span>{description}</span>
        </a>)}
      </div>
    </section>
    <details className="home-guide">
      <summary>はじめての方へ・使い方</summary>
      <ol>
        <li><strong>アガった手牌を入力</strong><p>手牌から計算を開き、牌をタップ。ポン・チー・カンも登録できます。</p>
          <div aria-hidden="true">{["m2", "m3", "m4"].map(tile => <MahjongTile key={tile} tile={tile} size="small" decorative />)}</div></li>
        <li><strong>和了方法・条件を選択</strong><p>場風・自風から親・子が決まります。条件を確認して、ロンまたはツモを選びます。</p></li>
        <li><strong>点数・役・符の内訳を確認</strong><p>支払い額と役を確認し、符の内訳を開くと計算の根拠が分かります。</p>
          <p className="home-example">表示例：子のロン · 30符3翻<br /><strong>3,900点</strong></p></li>
      </ol>
    </details>
  </main>;
}
