export interface WaterInput {
  ph: number;
  Hardness: number;
  Solids: number;
  Chloramines: number;
  Sulfate: number;
  Conductivity: number;
  Organic_carbon: number;
  Trihalomethanes: number;
  Turbidity: number;
}

export interface DiseaseInfo {
  name: string;
  pathogen: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  symptoms: string;
  param: string;
}

export interface ParameterStatus {
  value: number;
  status: "NORMAL" | "LOW" | "HIGH";
  who_min: number | null;
  who_max: number | null;
  unit: string;
  label: string;
}

export interface PredictionResponse {
  potability: "Safe" | "Unsafe";
  potability_code: 0 | 1;
  risk_score: number;
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  safe_probability: number;
  diseases: DiseaseInfo[];
  recommendations: string[];
  parameter_analysis: Record<string, ParameterStatus>;
  model_info: Record<string, string>;
}

export interface PredictionHistoryItem {
  id: string;
  timestamp: string;
  input: WaterInput;
  result: PredictionResponse;
}

export const PARAM_CONFIG: Record<
  keyof WaterInput,
  {
    label: string;
    unit: string;
    min: number;
    max: number;
    whoMin: number;
    whoMax: number;
    step: number;
    description: string;
  }
> = {
  ph: {
    label: "pH Level",
    unit: "",
    min: 0,
    max: 14,
    whoMin: 6.5,
    whoMax: 8.5,
    step: 0.01,
    description: "Acidity/alkalinity. WHO safe: 6.5–8.5",
  },
  Hardness: {
    label: "Hardness",
    unit: "mg/L",
    min: 0,
    max: 600,
    whoMin: 0,
    whoMax: 300,
    step: 1,
    description: "Calcium & magnesium salts. WHO safe: 0–300 mg/L",
  },
  Solids: {
    label: "Total Dissolved Solids",
    unit: "ppm",
    min: 0,
    max: 50000,
    whoMin: 0,
    whoMax: 500,
    step: 10,
    description: "Dissolved organic/inorganic matter. WHO safe: 0–500 ppm",
  },
  Chloramines: {
    label: "Chloramines",
    unit: "mg/L",
    min: 0,
    max: 15,
    whoMin: 0,
    whoMax: 4,
    step: 0.01,
    description: "Disinfectant residual. WHO safe: 0–4 mg/L",
  },
  Sulfate: {
    label: "Sulfate",
    unit: "mg/L",
    min: 0,
    max: 600,
    whoMin: 0,
    whoMax: 250,
    step: 1,
    description: "Mineral salt concentration. WHO safe: 0–250 mg/L",
  },
  Conductivity: {
    label: "Conductivity",
    unit: "μS/cm",
    min: 0,
    max: 2000,
    whoMin: 0,
    whoMax: 800,
    step: 1,
    description: "Ion concentration indicator. WHO safe: 0–800 μS/cm",
  },
  Organic_carbon: {
    label: "Organic Carbon (TOC)",
    unit: "mg/L",
    min: 0,
    max: 30,
    whoMin: 0,
    whoMax: 5,
    step: 0.1,
    description: "Organic compounds. WHO safe: 0–5 mg/L",
  },
  Trihalomethanes: {
    label: "Trihalomethanes",
    unit: "μg/L",
    min: 0,
    max: 200,
    whoMin: 0,
    whoMax: 100,
    step: 0.1,
    description: "Chlorination by-products. WHO safe: 0–100 μg/L",
  },
  Turbidity: {
    label: "Turbidity",
    unit: "NTU",
    min: 0,
    max: 15,
    whoMin: 0,
    whoMax: 5,
    step: 0.01,
    description: "Water clarity. WHO safe: 0–5 NTU",
  },
};

export const DEFAULT_INPUT: WaterInput = {
  ph: 7.0,
  Hardness: 196.0,
  Solids: 350.0,
  Chloramines: 3.5,
  Sulfate: 220.0,
  Conductivity: 420.0,
  Organic_carbon: 4.0,
  Trihalomethanes: 65.0,
  Turbidity: 3.5,
};
