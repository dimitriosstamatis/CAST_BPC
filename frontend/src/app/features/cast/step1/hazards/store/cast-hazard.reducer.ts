import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as HazardActions from './cast-hazard.actions';
import { CastHazard } from '../../../../../shared/models/cast/cast-hazard.model';

export interface CastHazardState extends EntityState<CastHazard> {
    loading: boolean;
    error: any;
    selectedHazard: CastHazard | null;
    editingHazard: CastHazard | null;
    searchQuery: string;
    sortOption: string;
    showModal: boolean;
    showDetailsModal: boolean;
    showToast: boolean;
    toastMessage: string;
}

export const castHazardAdapter: EntityAdapter<CastHazard> = createEntityAdapter<CastHazard>();

export const selectAll = castHazardAdapter.getSelectors().selectAll;

export const initialState: CastHazardState = castHazardAdapter.getInitialState({
    loading: false,
    error: null,
    selectedHazard: null,
    editingHazard: null,
    searchQuery: '',
    sortOption: 'newest',
    showModal: false,
    showDetailsModal: false,
    showToast: false,
    toastMessage: ''
});

export const castHazardReducer = createReducer(
    initialState,

    // Load Hazards
    on(HazardActions.loadHazards, HazardActions.loadHazardsByProject, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(HazardActions.loadHazardsSuccess, (state, { hazards }) => {
        return castHazardAdapter.setAll(hazards, {
            ...state,
            loading: false,
            error: null
        });
    }),

    on(HazardActions.loadHazardsFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Create Hazard
    on(HazardActions.createHazard, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(HazardActions.createHazardSuccess, (state, { hazard }) => {
        return castHazardAdapter.addOne(hazard, {
            ...state,
            loading: false,
            error: null,
            editingHazard: null
        });
    }),

    on(HazardActions.createHazardFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Update Hazard
    on(HazardActions.updateHazard, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(HazardActions.updateHazardSuccess, (state, { hazard }) => {
        return castHazardAdapter.updateOne(
            { id: hazard.id, changes: hazard },
            {
                ...state,
                loading: false,
                error: null,
                editingHazard: null
            }
        );
    }),

    on(HazardActions.updateHazardFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Delete Hazard
    on(HazardActions.deleteHazard, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(HazardActions.deleteHazardSuccess, (state, { id }) => {
        return castHazardAdapter.removeOne(id, {
            ...state,
            loading: false,
            error: null
        });
    }),

    on(HazardActions.deleteHazardFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // UI State Actions
    on(HazardActions.setSearchQuery, (state, { query }) => ({
        ...state,
        searchQuery: query
    })),

    on(HazardActions.setSortOption, (state, { sortOption }) => ({
        ...state,
        sortOption
    })),

    on(HazardActions.setSelectedHazard, (state, { hazard }) => ({
        ...state,
        selectedHazard: hazard
    })),

    on(HazardActions.setEditingHazard, (state, { hazard }) => ({
        ...state,
        editingHazard: hazard
    })),

    on(HazardActions.showToast, (state, { message }) => ({
        ...state,
        showToast: true,
        toastMessage: message
    })),

    on(HazardActions.hideToast, (state) => ({
        ...state,
        showToast: false,
        toastMessage: ''
    })),

    on(HazardActions.toggleModal, (state, { show }) => ({
        ...state,
        showModal: show,
        editingHazard: show ? state.editingHazard : null
    })),

    on(HazardActions.toggleDetailsModal, (state, { show }) => ({
        ...state,
        showDetailsModal: show,
        selectedHazard: show ? state.selectedHazard : null
    }))
); 