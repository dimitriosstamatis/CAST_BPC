import { createAction, props } from '@ngrx/store';
import {
    CastSafetyConstraint,
    CastSafetyConstraintCreateInput,
    CastSafetyConstraintUpdateInput,
} from '../../../../../shared/models/cast/cast-safety-constraint.model';

// Load Safety Constraints
export const loadSafetyConstraints = createAction(
    '[CastSafetyConstraint] Load Safety Constraints'
);

export const loadSafetyConstraintsSuccess = createAction(
    '[CastSafetyConstraint] Load Safety Constraints Success',
    props<{ safetyConstraints: CastSafetyConstraint[] }>()
);

export const loadSafetyConstraintsFailure = createAction(
    '[CastSafetyConstraint] Load Safety Constraints Failure',
    props<{ error: any }>()
);


// Load Safety Constraints by Project
export const loadSafetyConstraintsByProject = createAction(
    '[CastSafetyConstraint] Load Safety Constraints by Project',
    props<{ projectId: number }>()
);


// Create Safety Constraint
export const createSafetyConstraint = createAction(
    '[CastSafetyConstraint] Create Safety Constraint',
    props<{ input: CastSafetyConstraintCreateInput }>()
);

export const createSafetyConstraintSuccess = createAction(
    '[CastSafetyConstraint] Create Safety Constraint Success',
    props<{ safetyConstraint: CastSafetyConstraint }>()
);

export const createSafetyConstraintFailure = createAction(
    '[CastSafetyConstraint] Create Safety Constraint Failure',
    props<{ error: any }>()
);


// Update Safety Constraint
export const updateSafetyConstraint = createAction(
    '[CastSafetyConstraint] Update Safety Constraint',
    props<{ input: CastSafetyConstraintUpdateInput }>()
);

export const updateSafetyConstraintSuccess = createAction(
    '[CastSafetyConstraint] Update Safety Constraint Success',
    props<{ safetyConstraint: CastSafetyConstraint }>()
);

export const updateSafetyConstraintFailure = createAction(
    '[CastSafetyConstraint] Update Safety Constraint Failure',
    props<{ error: any }>()
);


// Delete Safety Constraint
export const deleteSafetyConstraint = createAction(
    '[CastSafetyConstraint] Delete Safety Constraint',
    props<{ id: number; projectId: number }>()
);

export const deleteSafetyConstraintSuccess = createAction(
    '[CastSafetyConstraint] Delete Safety Constraint Success',
    props<{ id: number }>()
);

export const deleteSafetyConstraintFailure = createAction(
    '[CastSafetyConstraint] Delete Safety Constraint Failure',
    props<{ error: any }>()
);


// UI State Actions
export const setSearchQuery = createAction(
    '[CastSafetyConstraint] Set Search Query',
    props<{ query: string }>()
);

export const setSortOption = createAction(
    '[CastSafetyConstraint] Set Sort Option',
    props<{ sortOption: string }>()
);

export const selectSafetyConstraintForDetails = createAction(
    '[CastSafetyConstraint] Select Safety Constraint for Details',
    props<{ safetyConstraint: CastSafetyConstraint }>()
);

export const selectSafetyConstraintForEdit = createAction(
    '[CastSafetyConstraint] Select Safety Constraint for Edit',
    props<{ safetyConstraint: CastSafetyConstraint }>()
);

export const setSelectedSafetyConstraint = createAction(
    '[CastSafetyConstraint] Set Selected Safety Constraint',
    props<{ safetyConstraint: CastSafetyConstraint | null }>()
);

export const setEditingSafetyConstraint = createAction(
    '[CastSafetyConstraint] Set Editing Safety Constraint',
    props<{ safetyConstraint: CastSafetyConstraint | null }>()
);

export const toggleModal = createAction(
    '[CastSafetyConstraint] Toggle Modal',
    props<{ show: boolean }>()
);

export const toggleDetailsModal = createAction(
    '[CastSafetyConstraint] Toggle Details Modal',
    props<{ show: boolean }>()
);

export const showToast = createAction(
    '[CastSafetyConstraint] Show Toast',
    props<{ message: string }>()
);

export const hideToast = createAction(
    '[CastSafetyConstraint] Hide Toast'
);