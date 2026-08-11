import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as OverviewActions from './cast-overview.actions';
import { CastProjectOverview } from '../../../../shared/models/cast/cast-overview.model';

export interface CastOverviewState extends EntityState<CastProjectOverview> {
    loading: boolean;
    error: any;
}

export const overviewAdapter: EntityAdapter<CastProjectOverview> =
    createEntityAdapter<CastProjectOverview>({
        selectId: (projectOverview) => projectOverview.projectId,
    });

export const initialState: CastOverviewState = overviewAdapter.getInitialState({
    loading: false,
    error: null,
});

export const castOverviewReducer = createReducer(
    initialState,

    on(OverviewActions.loadCastOverview, (state) => ({
        ...state,
        loading: true,
        error: null,
    })),

    on(OverviewActions.loadCastOverviewSuccess, (state, { overview }) =>
        overviewAdapter.setAll(overview, { ...state, loading: false })
    ),

    on(OverviewActions.loadCastOverviewFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
    })),

    on(OverviewActions.loadCastProjectOverviewSuccess, (state, { overview }) =>
        overviewAdapter.upsertOne(overview, { ...state, loading: false })
    ),

    on(OverviewActions.loadCastProjectOverviewFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
    })),

    on(OverviewActions.setCastStepDoneSuccess, (state, { projectId, step, done }) => {
        const existing = state.entities[projectId];
        if (!existing) return state;
        const steps = existing.steps.map((s) => (s.step === step ? { ...s, done } : s));
        return overviewAdapter.updateOne({ id: projectId, changes: { steps } }, state);
    }),
);

export const { selectEntities, selectAll } = overviewAdapter.getSelectors();