import { CastHazard } from './cast-hazard.model';

export interface CastLoss {
    id: number;
    name: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    projectId: number;
    hazards?: CastHazard[];
}

export interface CastLossCreateInput {
    name: string;
    description?: string;
    projectId: number;
    hazardIds?: number[];
}

export interface CastLossUpdateInput {
    id: number;
    name?: string;
    description?: string;
    projectId?: number;
    hazardIds?: number[];
} 