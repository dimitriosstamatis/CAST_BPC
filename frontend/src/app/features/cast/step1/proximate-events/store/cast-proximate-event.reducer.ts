import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as ProximateEventActions from './cast-proximate-event.actions';
import { CastProximateEvent } from '../../../../../shared/models/cast/cast-proximate-event.model';

export interface CastProximateEventState extends EntityState<CastProximateEvent> {
    loading: boolean;
    error: any;
}

export const castProximateEventAdapter: EntityAdapter<CastProximateEvent> =
    createEntityAdapter<CastProximateEvent>({
        sortComparer: (a, b) => a.order - b.order,
    });

export const { selectAll } = castProximateEventAdapter.getSelectors();

export const initialState: CastProximateEventState = castProximateEventAdapter.getInitialState({
    loading: false,
    error: null,
});

export const castProximateEventReducer = createReducer(
    initialState,

    // Load
    on(ProximateEventActions.loadProximateEventsByProject, (state) => ({
        ...state, loading: true, error: null,
    })),
    on(ProximateEventActions.loadProximateEventsSuccess, (state, { events }) =>
        castProximateEventAdapter.setAll(events, { ...state, loading: false, error: null })
    ),
    on(ProximateEventActions.loadProximateEventsFailure, (state, { error }) => ({
        ...state, loading: false, error,
    })),

    // Create
    on(ProximateEventActions.createProximateEvent, (state) => ({
        ...state, loading: true, error: null,
    })),
    on(ProximateEventActions.createProximateEventSuccess, (state, { event }) =>
        castProximateEventAdapter.addOne(event, { ...state, loading: false, error: null })
    ),
    on(ProximateEventActions.createProximateEventFailure, (state, { error }) => ({
        ...state, loading: false, error,
    })),

    // Update
    on(ProximateEventActions.updateProximateEvent, (state) => ({
        ...state, loading: true, error: null,
    })),
    on(ProximateEventActions.updateProximateEventSuccess, (state, { event }) =>
        castProximateEventAdapter.updateOne({ id: event.id, changes: event }, { ...state, loading: false, error: null })
    ),
    on(ProximateEventActions.updateProximateEventFailure, (state, { error }) => ({
        ...state, loading: false, error,
    })),

    // Delete
    on(ProximateEventActions.deleteProximateEvent, (state) => ({
        ...state, loading: true, error: null,
    })),
    on(ProximateEventActions.deleteProximateEventSuccess, (state, { id }) =>
        castProximateEventAdapter.removeOne(id, { ...state, loading: false, error: null })
    ),
    on(ProximateEventActions.deleteProximateEventFailure, (state, { error }) => ({
        ...state, loading: false, error,
    })),
);