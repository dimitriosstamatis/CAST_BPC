import { createAction, props } from '@ngrx/store';
import { CastHazard, CastHazardCreateInput, CastHazardUpdateInput } from '../../../../../shared/models/cast/cast-hazard.model';

// Load Hazards
export const loadHazards = createAction(
    '[CastHazard] Load Hazards'
);

export const loadHazardsSuccess = createAction(
    '[CastHazard] Load Hazards Success',
    props<{ hazards: CastHazard[] }>()
);

export const loadHazardsFailure = createAction(
    '[CastHazard] Load Hazards Failure',
    props<{ error: any }>()
);

// Load Hazards by Project
export const loadHazardsByProject = createAction(
    '[CastHazard] Load Hazards by Project',
    props<{ projectId: number }>()
);

// Create Hazard
export const createHazard = createAction(
    '[CastHazard] Create Hazard',
    props<{ input: CastHazardCreateInput }>()
);

export const createHazardSuccess = createAction(
    '[CastHazard] Create Hazard Success',
    props<{ hazard: CastHazard }>()
);

export const createHazardFailure = createAction(
    '[CastHazard] Create Hazard Failure',
    props<{ error: any }>()
);

// Update Hazard
export const updateHazard = createAction(
    '[CastHazard] Update Hazard',
    props<{ input: CastHazardUpdateInput }>()
);

export const updateHazardSuccess = createAction(
    '[CastHazard] Update Hazard Success',
    props<{ hazard: CastHazard }>()
);

export const updateHazardFailure = createAction(
    '[CastHazard] Update Hazard Failure',
    props<{ error: any }>()
);

// Delete Hazard
export const deleteHazard = createAction(
    '[CastHazard] Delete Hazard',
    props<{ id: number; projectId: number }>()
);

export const deleteHazardSuccess = createAction(
    '[CastHazard] Delete Hazard Success',
    props<{ id: number }>()
);

export const deleteHazardFailure = createAction(
    '[CastHazard] Delete Hazard Failure',
    props<{ error: any }>()
);

// UI State Actions
export const setSearchQuery = createAction(
    '[CastHazard] Set Search Query',
    props<{ query: string }>()
);

export const setSortOption = createAction(
    '[CastHazard] Set Sort Option',
    props<{ sortOption: string }>()
);

export const selectHazardForDetails = createAction(
    '[CastHazard] Select Hazard for Details',
    props<{ hazard: CastHazard }>()
);

export const selectHazardForEdit = createAction(
    '[CastHazard] Select Hazard for Edit',
    props<{ hazard: CastHazard }>()
);

export const setSelectedHazard = createAction(
    '[CastHazard] Set Selected Hazard',
    props<{ hazard: CastHazard | null }>()
);

export const setEditingHazard = createAction(
    '[CastHazard] Set Editing Hazard',
    props<{ hazard: CastHazard | null }>()
);

export const toggleModal = createAction(
    '[CastHazard] Toggle Modal',
    props<{ show: boolean }>()
);

export const toggleDetailsModal = createAction(
    '[CastHazard] Toggle Details Modal',
    props<{ show: boolean }>()
);

export const showToast = createAction(
    '[CastHazard] Show Toast',
    props<{ message: string }>()
);

export const hideToast = createAction(
    '[CastHazard] Hide Toast'
); 