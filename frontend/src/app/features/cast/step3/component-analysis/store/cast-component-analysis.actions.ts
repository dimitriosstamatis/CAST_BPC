import { createAction, props } from '@ngrx/store';
import { CastComponentAnalysis, CastComponentAnalysisCreateInput, CastComponentAnalysisUpdateInput, } from '../../../../../shared/models/cast/cast-component-analysis.model';

// Load
export const loadAnalyses = createAction(
    '[CastComponentAnalysis] Load Analyses',
    props<{ projectId: number }>(),
);

export const loadAnalysesSuccess = createAction(
    '[CastComponentAnalysis] Load Analyses Success',
    props<{ analyses: CastComponentAnalysis[] }>(),
);

export const loadAnalysesFailure = createAction(
    '[CastComponentAnalysis] Load Analyses Failure',
    props<{ error: any }>(),
);

// Create
export const createAnalysis = createAction(
    '[CastComponentAnalysis] Create Analysis',
    props<{ input: CastComponentAnalysisCreateInput }>(),
);

export const createAnalysisSuccess = createAction(
    '[CastComponentAnalysis] Create Analysis Success',
    props<{ analysis: CastComponentAnalysis }>(),
);

export const createAnalysisFailure = createAction(
    '[CastComponentAnalysis] Create Analysis Failure',
    props<{ error: any }>(),
);

// Update
export const updateAnalysis = createAction(
    '[CastComponentAnalysis] Update Analysis',
    props<{ input: CastComponentAnalysisUpdateInput }>(),
);

export const updateAnalysisSuccess = createAction(
    '[CastComponentAnalysis] Update Analysis Success',
    props<{ analysis: CastComponentAnalysis }>(),
);

export const updateAnalysisFailure = createAction(
    '[CastComponentAnalysis] Update Analysis Failure',
    props<{ error: any }>(),
);

// Delete
export const deleteAnalysis = createAction(
    '[CastComponentAnalysis] Delete Analysis',
    props<{ id: string; projectId: number }>(),
);

export const deleteAnalysisSuccess = createAction(
    '[CastComponentAnalysis] Delete Analysis Success',
    props<{ id: string }>(),
);

export const deleteAnalysisFailure = createAction(
    '[CastComponentAnalysis] Delete Analysis Failure',
    props<{ error: any }>(),
);

// UI state
export const selectComponent = createAction(
    '[CastComponentAnalysis] Select Component',
    props<{ componentId: string | null }>(),
);

export const setSearchQuery = createAction(
    '[CastComponentAnalysis] Set Search Query',
    props<{ query: string }>(),
);
