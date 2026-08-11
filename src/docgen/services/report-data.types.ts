import { ReportStepKey } from '../dtos/generate-report.dto';

export interface ControlStructureNode {
    id: string;
    name: string;
    type: string;
    controlAlgorithm?: string;
    processVariables?: { name: string; description?: string }[];
}

export interface ControlStructureLink {
    id: string;
    label?: string;
    source: string | { id: string };
    target: string | { id: string };
    type: string;
}

export interface ControlStructureData {
    nodes?: ControlStructureNode[];
    links?: ControlStructureLink[];
}

export interface ReportData {
    project: any;
    system: any;
    generatedAt: Date;
    steps: ReportStepKey[];
    step1?: {
        losses: any[];
        hazards: any[];
        safetyConstraints: any[];
        proximateEvents: any[];
    };
    controlStructure?: { id: string; data: ControlStructureData } | null;
    controlStructureDiagram?: string;
    componentAnalyses?: any[];
    systemicCategories?: any[];
    recommendations?: any[];
}
