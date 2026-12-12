import { winds, type Conditions } from "./score";
import { rows, tileName } from "./tiles";
import { MahjongTile } from "./MahjongTile";

function Indicators({ label, tiles, change }: {
  label: string; tiles: string[]; change: (tiles: string[]) => void;
}) {
  return <fieldset><legend>{label}</legend>
    {tiles.length > 0 && <div className="rack">{tiles.map((tile, i) => <button key={i} className="tile-button"
      aria-label={label + " " + tileName(tile) + "を削除"}
      onClick={() => change(tiles.filter((_, n) => n !== i))}>
      <MahjongTile tile={tile} size="small" decorative/><span aria-hidden="true">×</span>
    </button>)}</div>}
    {tiles.length < 5 && <select aria-label={label + "を追加"} value="" onChange={e => change([...tiles, e.target.value])}>
      <option value="" disabled>表示牌を追加</option>
      {[...rows.flat(), "m0", "p0", "s0"].map(t => <option key={t} value={t}>{tileName(t)}</option>)}
    </select>}
  </fieldset>;
}

export function ConditionsEditor({ value: c, closed, change }: {
  value: Conditions; closed: boolean; change: (next: Conditions) => void;
}) {
  function update(patch: Partial<Conditions>) { change({ ...c, ...patch }); }
  return <details className="conditions"><summary>局条件　{winds[c.round]}場・{winds[c.seat]}家・{c.honba}本場・供託{c.sticks}本</summary>
    <div className="choices">{(["round", "seat"] as const).map(key => <label key={key}>{key === "round" ? "場風" : "自風"}
      <select aria-label={key === "round" ? "場風" : "自風"} value={c[key]} onChange={e => update({ [key]: Number(e.target.value) })}>
        {winds.map((wind,i) => <option value={i} key={wind}>{wind}</option>)}
      </select></label>)}</div>
    <div className="choices">{(["honba","sticks"] as const).map(key => <label key={key}>{key === "honba" ? "本場" : "供託棒"}
      <input type="number" min="0" step="1" value={c[key]} onChange={e => {
        const n = Number(e.target.value); if (Number.isSafeInteger(n) && n >= 0) update({ [key]: n });
      }}/></label>)}</div>
    <Indicators label="ドラ表示牌" tiles={c.dora} change={dora => update({ dora })}/>
    {closed && <label>リーチ<select aria-label="リーチ" value={c.riichi} onChange={e => {
      const riichi = Number(e.target.value);
      update(riichi ? { riichi } : { riichi, ippatsu: false, ura: [] });
    }}><option value={0}>なし</option><option value={1}>立直</option><option value={2}>ダブル立直</option></select></label>}
    {closed && c.riichi > 0 && <><label><input type="checkbox" checked={c.ippatsu} onChange={e => update({ ippatsu:e.target.checked })}/>一発</label>
      <Indicators label="裏ドラ表示牌" tiles={c.ura} change={ura => update({ ura })}/></>}
    <label>状況役<select aria-label="状況役" value={c.special} onChange={e => update({ special:e.target.value as Conditions["special"] })}>
      <option value="">なし</option><option value="海底">最後の牌（海底・河底）</option>
      <option value="嶺上">嶺上開花</option><option value="槍槓">槍槓</option>
      <option value="第一ツモ">第一ツモ（天和・地和）</option>
    </select></label>
  </details>;
}
