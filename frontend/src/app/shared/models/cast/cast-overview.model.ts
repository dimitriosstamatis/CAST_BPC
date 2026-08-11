export enum CastStep {
  BASIC_INFO = 'BASIC_INFO',
  CONTROL_STRUCTURE = 'CONTROL_STRUCTURE',
  COMPONENT_ANALYSIS = 'COMPONENT_ANALYSIS',
  SYSTEMIC_FACTORS = 'SYSTEMIC_FACTORS',
  RECOMMENDATIONS = 'RECOMMENDATIONS',
}

export interface CastStepSummary {
  step: CastStep;
  done: boolean;
  hasData: boolean;
}

export interface CastProjectOverview {
  projectId: number;
  steps: CastStepSummary[];
}

export interface SetCastStepDoneInput {
  projectId: number;
  step: CastStep;
  done: boolean;
}