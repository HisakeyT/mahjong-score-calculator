import { useEffect, useRef, useSyncExternalStore } from "react";
import { App } from "./App";
import { ScoreReference } from "./ScoreReference";
import { FuReference } from "./FuReference";
import { YakuReference } from "./YakuReference";
import "./reference.css";

function currentRoute() { return location.hash; }
function currentSheet() {
  if (location.hash === "#fu-reference") return "符計算早見表";
  if (location.hash === "#score-reference") return "得点早見表";
  if (location.hash === "#yaku-reference") return "役一覧表";
  return null;
}
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

export function CalculatorPages() {
  const route = useSyncExternalStore(subscribe, currentRoute);
  const showingSheet = useSyncExternalStore(subscribe, currentSheet);
  const calculatorRoute = useRef(["#hand", "#fu", "#home"].includes(route) ? route : "#home");
  if (!showingSheet && route) calculatorRoute.current = route;
  const activeRoute = showingSheet ? route : calculatorRoute.current;
  const sheetLink = useRef<HTMLAnchorElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastSheet = useRef<ReturnType<typeof currentSheet>>(null);
  const scoreLink = useRef<HTMLAnchorElement>(null);
  const yakuLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    document.title = showingSheet ? showingSheet + "｜麻雀の点数計算" : "麻雀の点数計算";
    if (showingSheet) {
      lastSheet.current = showingSheet;
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (lastSheet.current) {
      const links = { 符計算早見表: sheetLink, 得点早見表: scoreLink, 役一覧表: yakuLink };
      const desktopLink = links[lastSheet.current].current;
      const href = desktopLink?.getAttribute("href");
      const returnLink = Array.from(document.querySelectorAll<HTMLAnchorElement>(`a[href="${href}"]`))
        .find(link => link.getClientRects().length > 0);
      returnLink?.focus();
    }
  }, [showingSheet]);
  return <>
    <div hidden={Boolean(showingSheet)}>
      <nav className="reference-nav" aria-label="資料">
        <a ref={sheetLink} href="#fu-reference">符計算早見表</a>
        <a ref={scoreLink} href="#score-reference">得点早見表</a>
        <a ref={yakuLink} href="#yaku-reference">役一覧表</a>
      </nav>
      <App route={calculatorRoute.current} />
    </div>
    <nav className="bottom-nav" aria-label="メインナビゲーション">
      {[
        ["#home", "⌂", "ホーム"], ["#hand", "▦", "点数計算"], ["#fu", "＋", "符計算"],
        ["#score-reference", "▤", "得点表"], ["#yaku-reference", "▥", "役一覧"],
      ].map(([href, icon, label]) => <a key={href} href={href}
        aria-current={activeRoute === href ? "page" : undefined}>
        <span aria-hidden="true">{icon}</span>{label}
      </a>)}
    </nav>
    {showingSheet === "符計算早見表" && <FuReference heading={heading} />}
    {showingSheet === "得点早見表" && <ScoreReference heading={heading} />}
    {showingSheet === "役一覧表" && <YakuReference heading={heading} />}
  </>;
}
