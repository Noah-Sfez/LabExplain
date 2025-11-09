export interface LabTestInput {
  id: string;
  name: string;
  value: string;
  unit: string;
  refRange: string;
}

export enum ResultStatus {
  NORMAL = 'NORMAL',
  LOW = 'LOW',
  HIGH = 'HIGH',
  BORDERLINE_LOW = 'BORDERLINE_LOW',
  BORDERLINE_HIGH = 'BORDERLINE_HIGH',
  INDETERMINATE = 'INDETERMINATE',
}

export interface AnalyzedLabTest {
  testName: string;
  value: string;
  unit: string;
  refRange: string;
  status: ResultStatus;
  interpretation: string;
  recommendation: string;
}

export interface AnalysisResult {
  summary: string;
  results: AnalyzedLabTest[];
}
