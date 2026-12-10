export type Payer = "子" | "親";
export type Method = "ロン" | "ツモ";

// Four-player riichi rules, without kiriage mangan. Round each payer independently.
export function referencePayments(fu: number, han: number, seat: Payer, method: Method) {
  if (fu === 20 && (method === "ロン" || han < 2)) return null;
  if (fu === 25 && han < (method === "ツモ" ? 3 : 2)) return null;
  if (fu === 110 && han === 1 && method === "ツモ") return null;
  let base = Math.min(2000, fu * 2 ** (han + 2));
  if (han >= 13) base = 8000;
  else if (han >= 11) base = 6000;
  else if (han >= 8) base = 4000;
  else if (han >= 6) base = 3000;
  const points = (factor: number) => Math.ceil(base * factor / 100) * 100;
  if (method === "ロン") return [points(seat === "親" ? 6 : 4)];
  return seat === "親" ? [points(2)] : [points(1), points(2)];
}
