export enum CastAnalysisStatus {
    OPEN = 'OPEN',
    ANALYZED = 'ANALYZED',
}

export interface CastResponsibility {
    id: string,
    name: string,
    description?: string,
}

export interface CastFlaw {
    title: string,
    description?: string,
}

export interface CastComponentAnalysis {
    id: string,
    componentId: string,
    status: CastAnalysisStatus,
    responsibilities?: CastResponsibility[],
    contributions?: CastFlaw[],
    processModelFlaws?: CastFlaw[],
    contextualFactors?: string,
    projectId: number,
    createdAt: Date,
    updatedAt: Date,
}

export interface CastComponentAnalysisCreateInput {
    projectId: number,
    componentId: string,
    status?: CastAnalysisStatus,
    responsibilities?: CastResponsibility[],
    contributions?: CastFlaw[],
    processModelFlaws?: CastFlaw[],
    contextualFactors?: string,
}

export interface CastComponentAnalysisUpdateInput {
    id: string,
    projectId?: number,
    status?: CastAnalysisStatus,
    responsibilities?: CastResponsibility[],
    contributions?: CastFlaw[],
    processModelFlaws?: CastFlaw[],
    contextualFactors?: string,
}