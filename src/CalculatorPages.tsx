import { useEffect, useRef, useSyncExternalStore } from "react";
import { App } from "./App";
import { ScoreReference } from "./ScoreReference";
import { FuReference } from "./FuReference";
import { YakuReference } from "./YakuReference";
import "./reference.css";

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
  const showingSheet = useSyncExternalStore(subscribe, currentSheet);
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
      links[lastSheet.current].current?.focus();
    }
  }, [showingSheet]);
  return <>
    <div hidden={Boolean(showingSheet)}>
      <nav className="reference-nav" aria-label="資料">
        <a ref={sheetLink} href="#fu-reference">符計算早見表</a>
        <a ref={scoreLink} href="#score-reference">得点早見表</a>
        <a ref={yakuLink} href="#yaku-reference">役一覧表</a>
      </nav>
      <App />
    </div>
    {showingSheet === "符計算早見表" && <FuReference heading={heading} />}
    {showingSheet === "得点早見表" && <ScoreReference heading={heading} />}
    {showingSheet === "役一覧表" && <YakuReference heading={heading} />}
  </>;
}
