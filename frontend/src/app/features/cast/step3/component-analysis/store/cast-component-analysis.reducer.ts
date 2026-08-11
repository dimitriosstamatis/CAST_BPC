import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { CastComponentAnalysis } from '../../../../../shared/models/cast/cast-component-analysis.model';
import * as CastComponentAnalysisActions from './cast-component-analysis.actions';

export interface CastComponentAnalysisState extends EntityState<CastComponentAnalysis> {
    loading: boolean;
    error: string | null;
    selectedComponentId: string | null;
    searchQuery: string;
}

export const adapter: EntityAdapter<CastComponentAnalysis> = createEntityAdapter<CastComponentAnalysis>();

export const initialState: CastComponentAnalysisState = adapter.getInitialState({
    loading: false,
    error: null,
    selectedComponentId: null,
    searchQuery: '',
});

export const castComponentAnalysisReducer = createReducer(
    initialState,

    on(CastComponentAnalysisActions.loadAnalyses, (state) => ({ ...state, loading: true, error: null })),
    on(CastComponentAnalysisActions.loadAnalysesSuccess, (state, { analyses }) =>
        adapter.setAll(analyses, { ...state, loading: false }),
    ),
    on(CastComponentAnalysisActions.loadAnalysesFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error: error?.message ?? String(error),
    })),

    on(CastComponentAnalysisActions.createAnalysisSuccess, (state, { analysis }) =>
        adapter.upsertOne(analysis, state),
    ),
    on(CastComponentAnalysisActions.updateAnalysisSuccess, (state, { analysis }) =>
        adapter.upsertOne(analysis, state),
    ),
    on(CastComponentAnalysisActions.deleteAnalysisSuccess, (state, { id }) =>
        adapter.removeOne(id, state),
    ),

    on(CastComponentAnalysisActions.selectComponent, (state, { componentId }) => ({
        ...state,
        selectedComponentId: componentId,
    })),
    on(CastComponentAnalysisActions.setSearchQuery, (state, { query }) => ({
        ...state,
        searchQuery: query,
    })),
);

export const { selectAll, selectEntities } = adapter.getSelectors();
