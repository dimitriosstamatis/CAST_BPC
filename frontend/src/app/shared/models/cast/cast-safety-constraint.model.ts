import { CastHazard } from './cast-hazard.model';

export interface CastSafetyConstraint {
    id: number;
    name: string;
    description?: string;
    violated: boolean;
    projectId: number;
    createdAt: Date;
    updatedAt: Date;
    hazards?: CastHazard[];
}

export interface CastSafetyConstraintCreateInput {
    name: string;
    description?: string;
    violated?: boolean;
    projectId: number;
    hazardIds?: number[];
}

export interface CastSafetyConstraintUpdateInput {
    id: number;
    name?: string;
    description?: string;
    violated?: boolean;
    projectId?: number;
    hazardIds?: number[];
}