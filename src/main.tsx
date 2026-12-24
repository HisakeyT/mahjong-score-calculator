import { AnalyticsConsent } from './AnalyticsConsent';
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CalculatorPages } from "./CalculatorPages";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("表示先の要素が見つかりません。");

createRoot(root).render(
  <StrictMode>
    <CalculatorPages />
    <AnalyticsConsent />
  </StrictMode>,
);
