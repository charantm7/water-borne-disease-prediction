"use client";

import { Droplets, Activity } from "lucide-react";

export default function Header() {
  return (
    <header className="py-5 mb-6">
      <div className="flex items-center gap-4 mb-4">
        {/* Logo icon */}
        <div className="relative">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-aqua-400 to-cyan-500 flex items-center justify-center shadow-lg glow-aqua">
            <Droplets className="w-5 h-5 text-slate-950" />
          </div>

        </div>

        <h1 className="font-display text-xl md:text-3xl tracking-tight text-gradient-aqua">
          Aqua Guard
        </h1>


        <p className="text-end">
          Water Quality Inteligence Platform
        </p>


      </div>

      <div className="mt-6 h-px bg-aqua-500/30" />

      <div className="mt-5 glass p-6 rounded-md ">
        <span className="absolute top-2 left-6 mt-1 text-neutral-300 text-sm">Model Config</span>
        <div className="flex mt-5 justify-between ">

          <p className="text-sm">Model Name: Extreme Gradient Boosting (XGBoost)</p>
          <p className="text-sm">Accuracy: 0.9438 (~94.38%)</p>
          <p className="text-sm">AUC: 0.737</p>
          <p className="text-sm">Dataset: 100k rows</p>
        </div>
      </div>
    </header>
  );
}
