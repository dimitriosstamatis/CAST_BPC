export interface CastSystemicFactor {
  id: number;
  name: string;
  description?: string;
  categoryId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CastSystemicCategory {
  id: number;
  name: string;
  description?: string;
  projectId: number;
  createdAt: Date;
  updatedAt: Date;
  factors?: CastSystemicFactor[];
}

export interface CastSystemicCategoryCreateInput {
  name: string;
  description?: string;
  projectId: number;
}

export interface CastSystemicCategoryUpdateInput {
  id: number;
  name?: string;
  description?: string;
  projectId: number;
}

export interface CastSystemicFactorCreateInput {
  name: string;
  description?: string;
  categoryId: number;
  projectId: number;
}

export interface CastSystemicFactorUpdateInput {
  id: number;
  name?: string;
  description?: string;
  categoryId?: number;
  projectId: number;
}