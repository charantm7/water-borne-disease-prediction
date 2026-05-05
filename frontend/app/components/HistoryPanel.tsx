"use client";

import { Clock, Droplets } from "lucide-react";
import type { PredictionHistoryItem } from "../types/water";

interface Props {
  history: PredictionHistoryItem[];
  onSelect: (item: PredictionHistoryItem) => void;
}

export default function HistoryPanel({ history, onSelect }: Props) {
  return (
    <div className="glass rounded-2xl p-4 sticky top-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-aqua-400" />
        <h3 className="text-sm font-semibold text-slate-300">History</h3>
        <span className="ml-auto text-xs font-mono text-slate-600">{history.length}</span>
      </div>

      <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
        {history.map((item) => {
          const isSafe = item.result.potability === "Safe";
          const time   = new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

          return (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full text-left p-3 rounded-xl border border-slate-800 hover:border-aqua-700/40 bg-slate-900/40 hover:bg-slate-800/40 transition-all duration-150 group"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <Droplets className={`w-3 h-3 ${isSafe ? "text-emerald-400" : "text-red-400"}`} />
                  <span className={`text-xs font-semibold ${isSafe ? "text-emerald-400" : "text-red-400"}`}>
                    {item.result.potability}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-600">{time}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${item.result.risk_score}%`,
                      background: item.result.risk_level === "HIGH" ? "#ef4444" :
                                  item.result.risk_level === "MEDIUM" ? "#eab308" : "#22c55e",
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-slate-600">{item.result.risk_score}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
