"use client";

import { AlertTriangle, Bug, Activity } from "lucide-react";
import type { DiseaseInfo } from "../types/water";

interface Props {
  disease: DiseaseInfo;
  index: number;
}

const SEV_STYLES = {
  HIGH: {
    border: "border-red-500/30",
    bg: "bg-red-950/20",
    badge: "tag-high",
    icon: "text-red-400",
    glow: "hover:border-red-500/50",
  },
  MEDIUM: {
    border: "border-yellow-500/30",
    bg: "bg-yellow-950/15",
    badge: "tag-medium",
    icon: "text-yellow-400",
    glow: "hover:border-yellow-500/50",
  },
  LOW: {
    border: "border-emerald-500/20",
    bg: "bg-emerald-950/10",
    badge: "tag-low",
    icon: "text-emerald-400",
    glow: "hover:border-emerald-500/30",
  },
};

export default function DiseaseCard({ disease, index }: Props) {
  const style = SEV_STYLES[disease.severity];
  const delay = index * 80;

  return (
    <div
      className={`rounded-xl p-4 border ${style.border} ${style.bg} ${style.glow} transition-all duration-200 animate-fade-in-up`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${style.icon}`} />
          <h4 className="text-sm font-semibold text-slate-200 leading-tight">{disease.name}</h4>
        </div>
        <span className={style.badge}>{disease.severity}</span>
      </div>

      <div className="space-y-1.5 mt-3">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <Bug className="w-3 h-3 flex-shrink-0 mt-0.5 text-slate-500" />
          <span><span className="text-slate-500">Pathogen:</span> {disease.pathogen}</span>
        </div>
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <Activity className="w-3 h-3 flex-shrink-0 mt-0.5 text-slate-500" />
          <span><span className="text-slate-500">Symptoms:</span> {disease.symptoms}</span>
        </div>
        <div className="text-xs text-slate-600 font-mono mt-1">
          Triggered by: {disease.param}
        </div>
      </div>
    </div>
  );
}
