export type ReportStepKey = 'step1' | 'step2' | 'step3' | 'step4' | 'step5';

export const ALL_REPORT_STEPS: ReportStepKey[] = ['step1', 'step2', 'step3', 'step4', 'step5'];

export class GenerateReportDto {
    mode: 'full' | 'modular';
    selection?: {
        steps?: Partial<Record<ReportStepKey, unknown>>;
    };
}