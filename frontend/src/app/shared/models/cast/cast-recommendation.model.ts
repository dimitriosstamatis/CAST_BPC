import { CastSystemicFactor } from './cast-systemic-factor.model';

export interface CastRecommendation {
  id: number;
  name: string;
  description?: string;
  componentId?: string;
  projectId: number;
  createdAt: Date;
  updatedAt: Date;
  systemicFactors?: CastSystemicFactor[];
}

export interface CastRecommendationCreateInput {
  name: string;
  description?: string;
  componentId?: string | null;
  projectId: number;
  factorIds?: number[];
}

export interface CastRecommendationUpdateInput {
  id: number;
  name?: string;
  description?: string;
  componentId?: string | null;
  projectId: number;
  factorIds?: number[];
}