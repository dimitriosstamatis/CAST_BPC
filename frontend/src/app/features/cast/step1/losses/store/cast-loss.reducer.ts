import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as LossActions from './cast-loss.actions';
import { CastLoss } from '../../../../../shared/models/cast/cast-loss.model';

export interface CastLossState extends EntityState<CastLoss> {
    selectedLoss: CastLoss | null;
    editingLoss: CastLoss | null;
    loading: boolean;
    error: any;
    searchQuery: string;
    sortOption: string;
    showModal: boolean;
    showDetailsModal: boolean;
    showToast: boolean;
    toastMessage: string;
}

export const castLossAdapter: EntityAdapter<CastLoss> = createEntityAdapter<CastLoss>({
    selectId: (loss: CastLoss) => loss.id
});

export const initialState: CastLossState = castLossAdapter.getInitialState({
    selectedLoss: null,
    editingLoss: null,
    loading: false,
    error: null,
    searchQuery: '',
    sortOption: 'newest',
    showModal: false,
    showDetailsModal: false,
    showToast: false,
    toastMessage: ''
});

export const castLossReducer = createReducer(
    initialState,

    // Load Losses
    on(LossActions.loadLosses, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(LossActions.loadLossesSuccess, (state, { losses }) => {
        return castLossAdapter.setAll(losses, {
            ...state,
            loading: false
        });
    }),
    on(LossActions.loadLossesFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Load Losses By Project
    on(LossActions.loadLossesByProject, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(LossActions.loadLossesByProjectSuccess, (state, { losses }) => {
        return castLossAdapter.setAll(losses, {
            ...state,
            loading: false
        });
    }),
    on(LossActions.loadLossesByProjectFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Create Loss
    on(LossActions.createLoss, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(LossActions.createLossSuccess, (state, { loss }) =>
        castLossAdapter.addOne(loss, {
            ...state,
            loading: false,
            showModal: false,
            showToast: true,
            toastMessage: 'Loss created successfully'
        })
    ),
    on(LossActions.createLossFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
        showToast: true,
        toastMessage: 'Error creating loss. Please try again.'
    })),

    // Update Loss
    on(LossActions.updateLoss, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(LossActions.updateLossSuccess, (state, { loss }) =>
        castLossAdapter.updateOne(
            { id: loss.id, changes: loss },
            {
                ...state,
                loading: false,
                showModal: false,
                editingLoss: null,
                showToast: true,
                toastMessage: 'Loss updated successfully'
            }
        )
    ),
    on(LossActions.updateLossFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
        showToast: true,
        toastMessage: 'Error updating loss. Please try again.'
    })),

    // Delete Loss
    on(LossActions.deleteLoss, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(LossActions.deleteLossSuccess, (state, { id }) =>
        castLossAdapter.removeOne(id, {
            ...state,
            loading: false,
            showToast: true,
            toastMessage: 'Loss deleted successfully'
        })
    ),
    on(LossActions.deleteLossFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
        showToast: true,
        toastMessage: 'Error deleting loss. Please try again.'
    })),

    // View Loss Details
    on(LossActions.selectLossForDetails, (state, { loss }) => ({
        ...state,
        selectedLoss: loss,
        showDetailsModal: true
    })),
    on(LossActions.clearSelectedLoss, state => ({
        ...state,
        selectedLoss: null
    })),

    // Edit Loss
    on(LossActions.selectLossForEdit, (state, { loss }) => ({
        ...state,
        editingLoss: loss,
        showModal: true
    })),

    // UI State Actions
    on(LossActions.setSearchQuery, (state, { query }) => ({
        ...state,
        searchQuery: query
    })),
    on(LossActions.setSortOption, (state, { sortOption }) => ({
        ...state,
        sortOption
    })),
    on(LossActions.showToastMessage, (state, { message }) => ({
        ...state,
        showToast: true,
        toastMessage: message
    })),
    on(LossActions.hideToastMessage, state => ({
        ...state,
        showToast: false
    })),
    on(LossActions.setLoading, (state, { loading }) => ({
        ...state,
        loading
    })),
    on(LossActions.toggleModal, (state, { show }) => ({
        ...state,
        showModal: show,
        editingLoss: show ? state.editingLoss : null
    })),
    on(LossActions.toggleDetailsModal, (state, { show }) => ({
        ...state,
        showDetailsModal: show,
        selectedLoss: show ? state.selectedLoss : null
    }))
);

// Export the entity adapter selectors
export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal
} = castLossAdapter.getSelectors();
