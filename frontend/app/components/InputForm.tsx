"use client";

import { useState, useRef } from "react";
import { FlaskConical, RotateCcw, Zap, Info } from "lucide-react";
import type { WaterInput } from "../types/water";
import { PARAM_CONFIG, DEFAULT_INPUT } from "../types/water";

const UNSAFE_EXAMPLE: WaterInput = {
  ph: 5.8,
  Hardness: 280,
  Solids: 22000,
  Chloramines: 8.5,
  Sulfate: 340,
  Conductivity: 750,
  Organic_carbon: 18,
  Trihalomethanes: 115,
  Turbidity: 6.8,
};

const SAFE_EXAMPLE: WaterInput = {
  ph: 7.2,
  Hardness: 150,
  Solids: 320,
  Chloramines: 2.5,
  Sulfate: 180,
  Conductivity: 380,
  Organic_carbon: 3.2,
  Trihalomethanes: 45,
  Turbidity: 2.1,
};

interface Props {
  defaultValues: WaterInput;
  onSubmit: (input: WaterInput) => void;
  loading: boolean;
}

type Param = keyof WaterInput;

function getParamColor(value: number, whoMin: number, whoMax: number): string {
  if (value > whoMax || value < whoMin) return "text-red-400";
  const ratio = (value - whoMin) / (whoMax - whoMin);
  if (ratio > 0.85 || ratio < 0.1) return "text-yellow-400";
  return "text-emerald-400";
}

function getSliderPercent(value: number, min: number, max: number): number {
  return Math.round(((value - min) / (max - min)) * 100);
}

export default function InputForm({ defaultValues, onSubmit, loading }: Props) {
  const [values, setValues] = useState<WaterInput>(defaultValues);
  const [tooltip, setTooltip] = useState<Param | null>(null);

  const params = Object.keys(PARAM_CONFIG) as Param[];

  const updateValue = (param: Param, raw: string | number) => {
    const num = typeof raw === "string" ? parseFloat(raw) : raw;
    if (!isNaN(num)) {
      setValues((prev) => ({ ...prev, [param]: num }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  const violations = params.filter((p) => {
    const cfg = PARAM_CONFIG[p];
    return values[p] > cfg.whoMax || values[p] < cfg.whoMin;
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top bar */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Water Parameters</h2>
          <p className="text-xs text-slate-500 mt-0.5">Adjust sliders or type values directly</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setValues(SAFE_EXAMPLE)}
            className="btn-ghost text-xs py-1.5 px-3 border-emerald-700/40 text-emerald-400 hover:bg-emerald-950/20"
          >
            <FlaskConical className="w-3 h-3 inline mr-1.5" />
            Safe Sample
          </button>
          <button
            type="button"
            onClick={() => setValues(UNSAFE_EXAMPLE)}
            className="btn-ghost text-xs py-1.5 px-3 border-red-700/40 text-red-400 hover:bg-red-950/20"
          >
            <FlaskConical className="w-3 h-3 inline mr-1.5" />
            Unsafe Sample
          </button>
          <button
            type="button"
            onClick={() => setValues(DEFAULT_INPUT)}
            className="btn-ghost text-xs py-1.5 px-3"
          >
            <RotateCcw className="w-3 h-3 inline mr-1.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Violation warning banner */}
      {violations.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/8 border border-amber-500/25 text-amber-400 text-xs animate-fade-in">
          <Info className="w-3.5 h-3.5 flex-shrink-0" />
          <span>
            <strong>{violations.length}</strong> parameter
            {violations.length !== 1 ? "s" : ""} outside WHO safe ranges:{" "}
            {violations.map((p) => PARAM_CONFIG[p].label).join(", ")}
          </span>
        </div>
      )}

      {/* Parameter grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {params.map((param) => {
          const cfg = PARAM_CONFIG[param];
          const val = values[param];
          const pct = getSliderPercent(val, cfg.min, cfg.max);
          const color = getParamColor(val, cfg.whoMin, cfg.whoMax);
          const isViolating = val > cfg.whoMax || val < cfg.whoMin;

          return (
            <div
              key={param}
              className={`glass rounded-xl p-4 transition-all duration-200 hover:border-aqua-700/40 ${
                isViolating ? "border-red-500/30 bg-red-950/10" : ""
              }`}
            >
              {/* Label row */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-300 truncate">
                    {cfg.label}
                  </span>
                  <button
                    type="button"
                    onMouseEnter={() => setTooltip(param)}
                    onMouseLeave={() => setTooltip(null)}
                    className="text-slate-600 hover:text-aqua-400 transition-colors relative"
                  >
                    <Info className="w-3 h-3" />
                    {tooltip === param && (
                      <div className="absolute left-0 top-5 z-50 w-52 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300 shadow-xl pointer-events-none">
                        {cfg.description}
                      </div>
                    )}
                  </button>
                </div>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    value={val}
                    min={cfg.min}
                    max={cfg.max}
                    step={cfg.step}
                    onChange={(e) => updateValue(param, e.target.value)}
                    className={`w-24 text-right text-sm font-mono bg-transparent border-b border-slate-700 focus:outline-none focus:border-aqua-500 pb-0.5 transition-colors ${color}`}
                  />
                  {cfg.unit && (
                    <span className="text-slate-600 text-xs font-mono">{cfg.unit}</span>
                  )}
                </div>
              </div>

              {/* Slider */}
              <div className="relative mt-3">
                <input
                  type="range"
                  min={cfg.min}
                  max={cfg.max}
                  step={cfg.step}
                  value={val}
                  onChange={(e) => updateValue(param, e.target.value)}
                  style={{ "--val": `${pct}%` } as React.CSSProperties}
                  className="param-slider w-full"
                />
                {/* WHO range indicator */}
                <div className="relative h-1 mt-1">
                  <div
                    className="absolute h-full bg-emerald-500/25 rounded-full"
                    style={{
                      left: `${getSliderPercent(cfg.whoMin, cfg.min, cfg.max)}%`,
                      right: `${100 - getSliderPercent(cfg.whoMax, cfg.min, cfg.max)}%`,
                    }}
                  />
                </div>
              </div>

              {/* WHO hint */}
              <div className="flex justify-between mt-2 text-xs text-slate-600 font-mono">
                <span>WHO: {cfg.whoMin}</span>
                <span className={isViolating ? "text-red-500" : "text-slate-600"}>
                  {isViolating ? "⚠ OUT OF RANGE" : "✓ in range"}
                </span>
                <span>{cfg.whoMax}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit */}
      <div className="flex justify-center pt-4">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary text-base px-12 py-4 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <span className="flex items-center gap-2">
            <Zap className="w-5 h-5 group-hover:animate-bounce" />
            {loading ? "Analysing..." : "Analyse Water Quality"}
          </span>
        </button>
      </div>
    </form>
  );
}
