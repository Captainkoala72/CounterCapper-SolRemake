"use client";

import { useState } from "react";
import { ArrowRight, Target } from "@/components/icons";

const MARKETS = [
  "Moneyline",
  "Map 1 winner",
  "Map 2 winner",
  "Total maps",
  "Map handicap",
  "Map 1 total rounds",
  "Map 2 total rounds",
  "Player props",
];

const riskLabel = (risk: number) => (risk < 35 ? "Conservative" : risk > 68 ? "Aggressive" : "Balanced");

export function StructuredPrompt({ onSubmit, disabled }: { onSubmit: (prompt: string) => void; disabled?: boolean }) {
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [markets, setMarkets] = useState<string[]>(["Moneyline"]);
  const [risk, setRisk] = useState(50);

  function toggleMarket(market: string) {
    setMarkets((current) => {
      if (current.includes(market)) return current.filter((item) => item !== market);
      return current.length >= 2 ? [current[1], market] : [...current, market];
    });
  }

  function submit() {
    if (!teamA.trim() || !teamB.trim()) return;
    onSubmit(
      `Research ${teamA.trim()} vs ${teamB.trim()} and recommend the best currently available CS2 bet. ` +
        `Focus on ${markets.length ? markets.join(" and ") : "the best-value market"}. ` +
        `My risk preference is ${riskLabel(risk).toLowerCase()}. Use live web research to verify the match, roster context, and current odds. ` +
        `Include the available price, implied probability, your confidence, estimated edge, key risks, and a safer alternative—or clearly say PASS if there is no value.`,
    );
  }

  return (
    <div className="bet-builder">
      <div className="builder-title">
        <span><Target /></span>
        <div><h3>Build a matchup request</h3><p>Give the AI the matchup and markets you care about.</p></div>
      </div>
      <div className="team-grid">
        <label>
          Team A
          <input value={teamA} onChange={(event) => setTeamA(event.target.value)} placeholder="e.g. FaZe" />
        </label>
        <span className="versus">VS</span>
        <label>
          Team B
          <input value={teamB} onChange={(event) => setTeamB(event.target.value)} placeholder="e.g. Vitality" />
        </label>
      </div>
      <div className="market-picker">
        <div className="picker-label"><span>Markets</span><span>{markets.length}/2 selected</span></div>
        <div className="market-chips">
          {MARKETS.map((market) => (
            <button
              type="button"
              className={markets.includes(market) ? "selected" : ""}
              key={market}
              onClick={() => toggleMarket(market)}
            >
              {market}
            </button>
          ))}
        </div>
      </div>
      <label className="risk-control">
        <span><span>Risk preference</span><strong>{riskLabel(risk)}</strong></span>
        <input type="range" min="0" max="100" value={risk} onChange={(event) => setRisk(Number(event.target.value))} />
        <small><span>Safer</span><span>More upside</span></small>
      </label>
      <button
        type="button"
        className="button button-primary builder-submit"
        disabled={disabled || !teamA.trim() || !teamB.trim()}
        onClick={submit}
      >
        Research this matchup <ArrowRight size={17} />
      </button>
    </div>
  );
}
