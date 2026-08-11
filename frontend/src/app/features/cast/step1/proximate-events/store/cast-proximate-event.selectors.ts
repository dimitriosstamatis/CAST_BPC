import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastProximateEventState, selectAll } from './cast-proximate-event.reducer';

export const selectProximateEventState =
    createFeatureSelector<CastProximateEventState>('castProximateEvents');

export const selectAllProximateEvents = createSelector(
    selectProximateEventState,
    selectAll
);

export const selectProximateEventsLoading = createSelector(
    selectProximateEventState,
    (state) => state.loading
);

export const selectProximateEventsError = createSelector(
    selectProximateEventState,
    (state) => state.error
);