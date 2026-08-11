import { CastSafetyConstraint } from './cast-safety-constraint.model';

export type CastEventType = 'GAP' | 'FAILURE' | 'LOSS';

export interface CastTechnicalFailure {
    id: number;
    name: string;
    description?: string;
    eventId: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CastProximateEvent {
    id: number;
    name: string;
    description?: string;
    phase: string;
    order: number;
    type?: CastEventType;
    projectId: number;
    createdAt: Date;
    updatedAt: Date;
    violatedConstraints?: CastSafetyConstraint[];
    technicalFailures?: CastTechnicalFailure[];
}

export interface CastTechnicalFailureInput {
    name: string;
    description?: string;
}

export interface CastProximateEventCreateInput {
    name: string;
    description?: string;
    phase: string;
    order?: number;
    type?: CastEventType | null;
    projectId: number;
    constraintIds?: number[];
    technicalFailures?: CastTechnicalFailureInput[];
}

export interface CastProximateEventUpdateInput {
    id: number;
    name?: string;
    description?: string;
    phase?: string;
    order?: number;
    type?: CastEventType | null;
    projectId?: number;
    constraintIds?: number[];
    technicalFailures?: CastTechnicalFailureInput[];
}