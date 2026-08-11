import { createAction, props } from '@ngrx/store';
import { CastLoss, CastLossCreateInput, CastLossUpdateInput } from '../../../../../shared/models/cast/cast-loss.model';

// Load Losses
export const loadLosses = createAction('[CastLoss] Load Losses');
export const loadLossesSuccess = createAction(
    '[CastLoss] Load Losses Success',
    props<{ losses: CastLoss[] }>()
);
export const loadLossesFailure = createAction(
    '[CastLoss] Load Losses Failure',
    props<{ error: any }>()
);

// Load Losses By Project
export const loadLossesByProject = createAction(
    '[CastLoss] Load Losses By Project',
    props<{ projectId: number }>()
);
export const loadLossesByProjectSuccess = createAction(
    '[CastLoss] Load Losses By Project Success',
    props<{ losses: CastLoss[] }>()
);
export const loadLossesByProjectFailure = createAction(
    '[CastLoss] Load Losses By Project Failure',
    props<{ error: any }>()
);

// Create Loss
export const createLoss = createAction(
    '[CastLoss] Create Loss',
    props<{ input: CastLossCreateInput }>()
);
export const createLossSuccess = createAction(
    '[CastLoss] Create Loss Success',
    props<{ loss: CastLoss }>()
);
export const createLossFailure = createAction(
    '[CastLoss] Create Loss Failure',
    props<{ error: any }>()
);

// Update Loss
export const updateLoss = createAction(
    '[CastLoss] Update Loss',
    props<{ input: CastLossUpdateInput }>()
);
export const updateLossSuccess = createAction(
    '[CastLoss] Update Loss Success',
    props<{ loss: CastLoss }>()
);
export const updateLossFailure = createAction(
    '[CastLoss] Update Loss Failure',
    props<{ error: any }>()
);

// Delete Loss
export const deleteLoss = createAction(
    '[CastLoss] Delete Loss',
    props<{ id: number; projectId: number }>()
);
export const deleteLossSuccess = createAction(
    '[CastLoss] Delete Loss Success',
    props<{ id: number }>()
);
export const deleteLossFailure = createAction(
    '[CastLoss] Delete Loss Failure',
    props<{ error: any }>()
);

// View Loss Details
export const selectLossForDetails = createAction(
    '[CastLoss] Select Loss For Details',
    props<{ loss: CastLoss }>()
);
export const clearSelectedLoss = createAction('[CastLoss] Clear Selected Loss');

// Edit Loss
export const selectLossForEdit = createAction(
    '[CastLoss] Select Loss For Edit',
    props<{ loss: CastLoss }>()
);

// UI State Actions
export const setSearchQuery = createAction(
    '[CastLoss] Set Search Query',
    props<{ query: string }>()
);
export const setSortOption = createAction(
    '[CastLoss] Set Sort Option',
    props<{ sortOption: string }>()
);
export const showToastMessage = createAction(
    '[CastLoss] Show Toast Message',
    props<{ message: string }>()
);
export const hideToastMessage = createAction('[CastLoss] Hide Toast Message');
export const setLoading = createAction(
    '[CastLoss] Set Loading',
    props<{ loading: boolean }>()
);
export const toggleModal = createAction(
    '[CastLoss] Toggle Modal',
    props<{ show: boolean }>()
);
export const toggleDetailsModal = createAction(
    '[CastLoss] Toggle Details Modal',
    props<{ show: boolean }>()
);