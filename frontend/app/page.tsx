"use client";

import { useState, useCallback } from "react";
import { predictWaterQuality } from "./lib/api";
import type { PredictionResponse, PredictionHistoryItem, WaterInput } from "./types/water";
import { DEFAULT_INPUT } from "./types/water";
import Header from "./components/Header";
import InputForm from "./components/InputForm";
import ResultsDashboard from "./components/ResultsDashboard";
import HistoryPanel from "./components/HistoryPanel";
import LoadingOverlay from "./components/LoadingOverlay";

type View = "input" | "results";

export default function Home() {
  const [view, setView] = useState<View>("input");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [currentInput, setCurrentInput] = useState<WaterInput>(DEFAULT_INPUT);
  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);

  const handlePredict = useCallback(async (input: WaterInput) => {
    setLoading(true);
    setError(null);
    setCurrentInput(input);

    try {
      const data = await predictWaterQuality(input);
      setResult(data);

      const historyItem: PredictionHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        input,
        result: data,
      };
      setHistory((prev) => [historyItem, ...prev.slice(0, 19)]);
      setView("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed. Ensure the API is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNewAnalysis = useCallback(() => {
    setView("input");
    setResult(null);
    setError(null);
  }, []);

  const handleHistorySelect = useCallback((item: PredictionHistoryItem) => {
    setCurrentInput(item.input);
    setResult(item.result);
    setView("results");
  }, []);

  return (
    <div className="min-h-screen bg-grid relative">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-aqua-900/20 blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-80 h-80 rounded-full bg-cyan-900/15 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 w-72 h-72 rounded-full bg-blue-900/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 pb-20">
        <Header />

        {loading && <LoadingOverlay />}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
            <span className="font-semibold">Error: </span>{error}
          </div>
        )}

        <div className="flex gap-6 items-start">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {view === "input" && (
              <InputForm
                defaultValues={currentInput}
                onSubmit={handlePredict}
                loading={loading}
              />
            )}
            {view === "results" && result && (
              <ResultsDashboard
                result={result}
                input={currentInput}
                onNewAnalysis={handleNewAnalysis}
              />
            )}
          </div>

          {/* History sidebar */}
          {history.length > 0 && (
            <div className="hidden xl:block w-72 flex-shrink-0">
              <HistoryPanel history={history} onSelect={handleHistorySelect} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
