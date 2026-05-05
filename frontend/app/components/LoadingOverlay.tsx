"use client";

import { Droplets } from "lucide-react";

const MESSAGES = [
  "Running XGBoost ensemble inference...",
  "Checking WHO parameter thresholds...",
  "Mapping disease risk vectors...",
  "Generating recommendations...",
];

export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl p-8 flex flex-col items-center gap-5 max-w-sm w-full mx-4 border-aqua-700/30">
        {/* Animated icon */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-aqua-400 to-cyan-500 flex items-center justify-center animate-pulse-slow">
            <Droplets className="w-8 h-8 text-slate-950" />
          </div>
          <div className="absolute inset-0 rounded-2xl border-2 border-aqua-400 animate-ping opacity-20" />
        </div>

        <div className="text-center">
          <h3 className="font-semibold text-slate-200 mb-1">Analysing Water Sample</h3>
          <p className="text-xs text-slate-500 font-mono animate-pulse">
            XGBoost + Random Forest + Gradient Boost
          </p>
        </div>

        {/* Animated steps */}
        <div className="w-full space-y-2">
          {MESSAGES.map((msg, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-xs text-slate-500 animate-fade-in"
              style={{ animationDelay: `${i * 400}ms`, opacity: 0 }}
            >
              <span className="w-4 h-4 rounded-full border border-aqua-700 flex-shrink-0 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-aqua-400 animate-pulse" />
              </span>
              {msg}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-aqua-400 to-cyan-300 rounded-full shimmer" />
        </div>
      </div>
    </div>
  );
}
