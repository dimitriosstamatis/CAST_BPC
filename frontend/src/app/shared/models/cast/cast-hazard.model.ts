import { CastLoss } from './cast-loss.model';
import { CastSafetyConstraint } from './cast-safety-constraint.model';

export interface CastHazard {
    id: number;
    name: string;
    description?: string;
    projectId: number;
    createdAt: Date;
    updatedAt: Date;
    losses?: CastLoss[];
    safetyConstraints?: CastSafetyConstraint[];
    parentId?: number | null;
    parent?: CastHazard;
    children?: CastHazard[];
}

export interface CastHazardCreateInput {
    name: string;
    description?: string;
    projectId: number;
    lossIds?: number[];
    parentId?: number | null;
}

export interface CastHazardUpdateInput {
    id: number;
    name?: string;
    description?: string;
    projectId?: number;
    lossIds?: number[];
    parentId?: number | null;
} 