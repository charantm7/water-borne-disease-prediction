"use client";

import { useMemo } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine,
} from "recharts";
import { ArrowLeft, Download, CheckCircle, XCircle, AlertTriangle, Shield, Activity } from "lucide-react";
import type { PredictionResponse, WaterInput } from "../types/water";
import { PARAM_CONFIG } from "../types/water";
import DiseaseCard from "./DiseaseCard";
import GaugeChart from "./GaugeChart";

interface Props {
  result: PredictionResponse;
  input: WaterInput;
  onNewAnalysis: () => void;
}

const SEVERITY_COLOR = { HIGH: "#ef4444", MEDIUM: "#eab308", LOW: "#22c55e" };
const STATUS_COLOR   = { HIGH: "#ef4444", LOW: "#f97316", NORMAL: "#22c55e" };

export default function ResultsDashboard({ result, input, onNewAnalysis }: Props) {
  const isSafe = result.potability === "Safe";

  // ── Radar data: normalize each param 0–100 within [min,max]
  const radarData = useMemo(() =>
    Object.keys(PARAM_CONFIG).map((p) => {
      const cfg = PARAM_CONFIG[p as keyof typeof PARAM_CONFIG];
      const val = input[p as keyof typeof input];
      const normalised = Math.round(((val - cfg.min) / (cfg.max - cfg.min)) * 100);
      const whoNorm = Math.round(((cfg.whoMax - cfg.min) / (cfg.max - cfg.min)) * 100);
      return { param: cfg.label.replace(" (TOC)", "").replace("Dissolved Solids", "TDS").replace("Electrical ", ""), value: normalised, safe: whoNorm };
    }), [input]);

  // ── Deviation bar data
  const barData = useMemo(() =>
    Object.keys(PARAM_CONFIG).map((p) => {
      const cfg = PARAM_CONFIG[p as keyof typeof PARAM_CONFIG];
      const val = input[p as keyof typeof input];
      const pa  = result.parameter_analysis[p];
      const pct = cfg.whoMax > 0 ? ((val / cfg.whoMax) * 100) : 0;
      return {
        name: cfg.label.split(" ")[0],
        pct: Math.round(pct),
        status: pa?.status ?? "NORMAL",
      };
    }), [input, result]);

  const riskColor = result.risk_level === "HIGH" ? "#ef4444" : result.risk_level === "MEDIUM" ? "#eab308" : "#22c55e";

  const handleExport = () => {
    const data = { generated: new Date().toISOString(), result, input };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `aquaguard-report-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Top action bar */}
      <div className="flex items-center justify-between">
        <button onClick={onNewAnalysis} className="btn-ghost flex items-center gap-2 text-sm">
          <ArrowLeft className="w-4 h-4" />
          New Analysis
        </button>
        <button onClick={handleExport} className="btn-ghost flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" />
          Export JSON
        </button>
      </div>

      {/* ── Hero verdict card */}
      <div className={`glass rounded-2xl p-6 gradient-border relative overflow-hidden ${isSafe ? "glow-safe" : "glow-danger"}`}>
        <div className={`absolute inset-0 opacity-5 ${isSafe ? "bg-emerald-400" : "bg-red-500"}`} />
        <div className="relative flex flex-col md:flex-row gap-6 items-center">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isSafe
                ? <CheckCircle className="w-10 h-10 text-emerald-400" />
                : <XCircle className="w-10 h-10 text-red-400" />
              }
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Water Status</p>
                <h2 className={`font-display text-4xl ${isSafe ? "text-emerald-400" : "text-red-400"}`}>
                  {result.potability}
                </h2>
              </div>
            </div>
            <p className="text-slate-400 text-sm mt-3 max-w-md">
              Model confidence: <span className="text-aqua-400 font-mono font-bold">
                {(result.safe_probability * 100).toFixed(1)}%
              </span> probability of being safe.
              {result.diseases.length > 0 && (
                <span className="text-red-400"> {result.diseases.length} potential disease risk{result.diseases.length !== 1 ? "s" : ""} identified.</span>
              )}
            </p>
          </div>

          {/* Risk badge */}
          <div className="flex flex-col items-center gap-2">
            <div className={`px-6 py-3 rounded-2xl border-2 font-bold text-2xl tracking-wide`}
              style={{ borderColor: riskColor, color: riskColor, backgroundColor: `${riskColor}15` }}>
              {result.risk_level}
            </div>
            <p className="text-xs text-slate-500 font-mono">RISK LEVEL</p>
          </div>

          {/* Gauge */}
          <div className="flex-shrink-0">
            <GaugeChart score={result.risk_score} />
          </div>
        </div>
      </div>

      {/* ── Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up delay-100">
          <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
            <Activity className="w-4 h-4 text-aqua-400" /> Parameter Health Radar
          </h3>
          <p className="text-xs text-slate-600 mb-4 font-mono">Normalised values (green = WHO safe boundary)</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="param" tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Radar name="WHO Safe" dataKey="safe" stroke="#22c55e" fill="#22c55e" fillOpacity={0.08} strokeWidth={1.5} strokeDasharray="4 2" />
              <Radar name="Your Sample" dataKey="value" stroke="#00d4c8" fill="#00d4c8" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart deviation */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up delay-200">
          <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
            <Shield className="w-4 h-4 text-aqua-400" /> Deviation from WHO Limits
          </h3>
          <p className="text-xs text-slate-600 mb-4 font-mono">Value as % of WHO maximum (100% = at limit)</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#94a3b8" }}
                formatter={(v: number) => [`${v}%`, "Value (% of limit)"]}
              />
              <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="4 2" strokeWidth={1.5} label={{ value: "WHO Max", fill: "#ef4444", fontSize: 10 }} />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={STATUS_COLOR[entry.status as keyof typeof STATUS_COLOR]} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Parameter analysis table */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up delay-300">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Parameter Analysis vs WHO Standards</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-800">
                <th className="pb-2 text-slate-500 font-medium text-xs">Parameter</th>
                <th className="pb-2 text-slate-500 font-medium text-xs">Your Value</th>
                <th className="pb-2 text-slate-500 font-medium text-xs">WHO Safe Range</th>
                <th className="pb-2 text-slate-500 font-medium text-xs">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {Object.entries(result.parameter_analysis).map(([param, ps]) => (
                <tr key={param} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 text-slate-300 font-medium">{ps.label}</td>
                  <td className="py-2.5 font-mono text-aqua-400">
                    {ps.value.toFixed(2)} <span className="text-slate-600 text-xs">{ps.unit}</span>
                  </td>
                  <td className="py-2.5 font-mono text-slate-500 text-xs">
                    {ps.who_min} – {ps.who_max} {ps.unit}
                  </td>
                  <td className="py-2.5">
                    <span className={
                      ps.status === "NORMAL" ? "tag-low" :
                      ps.status === "HIGH" ? "tag-high" : "tag-medium"
                    }>
                      {ps.status === "NORMAL" ? "✓ NORMAL" : ps.status === "HIGH" ? "↑ HIGH" : "↓ LOW"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Disease risks */}
      {result.diseases.length > 0 && (
        <div className="animate-fade-in-up delay-400">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Potential Disease Risks ({result.diseases.length} identified)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.diseases.map((d, i) => (
              <DiseaseCard key={i} disease={d} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* ── Recommendations */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up delay-500">
        <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-aqua-400" /> Recommendations
        </h3>
        <ul className="space-y-2.5">
          {result.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
              <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-aqua-900/40 border border-aqua-700/30 flex items-center justify-center text-aqua-400 text-xs font-bold">
                {i + 1}
              </span>
              {rec}
            </li>
          ))}
        </ul>
      </div>

      {/* Model info footer */}
      <div className="flex justify-end">
        <div className="text-xs font-mono text-slate-600 flex gap-4">
          <span>Model: {result.model_info.type}</span>
          <span>Accuracy: {result.model_info.accuracy}</span>
          <span>AUC: {result.model_info.auc}</span>
        </div>
      </div>
    </div>
  );
}
