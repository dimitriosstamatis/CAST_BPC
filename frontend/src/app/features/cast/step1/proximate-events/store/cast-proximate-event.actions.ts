import { createAction, props } from '@ngrx/store';
import {
    CastProximateEvent,
    CastProximateEventCreateInput,
    CastProximateEventUpdateInput,
} from '../../../../../shared/models/cast/cast-proximate-event.model';

// Load by Project
export const loadProximateEventsByProject = createAction(
    '[CastProximateEvent] Load Proximate Events by Project',
    props<{ projectId: number }>()
);
export const loadProximateEventsSuccess = createAction(
    '[CastProximateEvent] Load Proximate Events Success',
    props<{ events: CastProximateEvent[] }>()
);
export const loadProximateEventsFailure = createAction(
    '[CastProximateEvent] Load Proximate Events Failure',
    props<{ error: any }>()
);

// Create
export const createProximateEvent = createAction(
    '[CastProximateEvent] Create Proximate Event',
    props<{ input: CastProximateEventCreateInput }>()
);
export const createProximateEventSuccess = createAction(
    '[CastProximateEvent] Create Proximate Event Success',
    props<{ event: CastProximateEvent }>()
);
export const createProximateEventFailure = createAction(
    '[CastProximateEvent] Create Proximate Event Failure',
    props<{ error: any }>()
);

// Update
export const updateProximateEvent = createAction(
    '[CastProximateEvent] Update Proximate Event',
    props<{ input: CastProximateEventUpdateInput }>()
);
export const updateProximateEventSuccess = createAction(
    '[CastProximateEvent] Update Proximate Event Success',
    props<{ event: CastProximateEvent }>()
);
export const updateProximateEventFailure = createAction(
    '[CastProximateEvent] Update Proximate Event Failure',
    props<{ error: any }>()
);

// Delete
export const deleteProximateEvent = createAction(
    '[CastProximateEvent] Delete Proximate Event',
    props<{ id: number; projectId: number }>()
);
export const deleteProximateEventSuccess = createAction(
    '[CastProximateEvent] Delete Proximate Event Success',
    props<{ id: number }>()
);
export const deleteProximateEventFailure = createAction(
    '[CastProximateEvent] Delete Proximate Event Failure',
    props<{ error: any }>()
);