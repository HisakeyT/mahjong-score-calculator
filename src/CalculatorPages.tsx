import { useEffect, useRef, useSyncExternalStore } from "react";
import { App } from "./App";
import { FuReference } from "./FuReference";
import "./reference.css";

const sheetHash = "#fu-reference";
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

export function CalculatorPages() {
  const showingSheet = useSyncExternalStore(subscribe, () => location.hash === sheetHash);
  const sheetLink = useRef<HTMLAnchorElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const visitedSheet = useRef(false);
  useEffect(() => {
    document.title = showingSheet ? "符計算早見表｜麻雀の点数計算" : "麻雀の点数計算";
    if (showingSheet) {
      visitedSheet.current = true;
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (visitedSheet.current) {
      sheetLink.current?.focus();
    }
  }, [showingSheet]);
  return <>
    <div hidden={showingSheet}>
      <nav className="reference-nav" aria-label="資料"><a ref={sheetLink} href={sheetHash}>符計算早見表</a></nav>
      <App />
    </div>
    {showingSheet && <FuReference heading={heading} />}
  </>;
}
