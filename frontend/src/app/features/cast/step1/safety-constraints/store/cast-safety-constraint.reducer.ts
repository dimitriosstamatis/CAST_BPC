import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as SafetyConstraintActions from './cast-safety-constraint.actions';
import { CastSafetyConstraint } from '../../../../../shared/models/cast/cast-safety-constraint.model';

export interface CastSafetyConstraintState extends EntityState<CastSafetyConstraint> {
    loading: boolean;
    error: any;
    selectedSafetyConstraint: CastSafetyConstraint | null;
    editingSafetyConstraint: CastSafetyConstraint | null;
    searchQuery: string;
    sortOption: string;
    showModal: boolean;
    showDetailsModal: boolean;
    showToast: boolean;
    toastMessage: string;
}

export const castSafetyConstraintAdapter: EntityAdapter<CastSafetyConstraint> =
    createEntityAdapter<CastSafetyConstraint>();

export const selectAll = castSafetyConstraintAdapter.getSelectors().selectAll;

export const initialState: CastSafetyConstraintState = castSafetyConstraintAdapter.getInitialState({
    loading: false,
    error: null,
    selectedSafetyConstraint: null,
    editingSafetyConstraint: null,
    searchQuery: '',
    sortOption: 'newest',
    showModal: false,
    showDetailsModal: false,
    showToast: false,
    toastMessage: ''
});

export const castSafetyConstraintReducer = createReducer(
    initialState,

    // Load
    on(SafetyConstraintActions.loadSafetyConstraints, SafetyConstraintActions.loadSafetyConstraintsByProject, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(SafetyConstraintActions.loadSafetyConstraintsSuccess, (state, { safetyConstraints }) => {
        return castSafetyConstraintAdapter.setAll(safetyConstraints, {
            ...state,
            loading: false,
            error: null
        });
    }),

    on(SafetyConstraintActions.loadSafetyConstraintsFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),


    // Create
    on(SafetyConstraintActions.createSafetyConstraint, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(SafetyConstraintActions.createSafetyConstraintSuccess, (state, { safetyConstraint }) => {
        return castSafetyConstraintAdapter.addOne(safetyConstraint, {
            ...state,
            loading: false,
            error: null,
            editingSafetyConstraint: null
        });
    }),

    on(SafetyConstraintActions.createSafetyConstraintFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),


    // Update
    on(SafetyConstraintActions.updateSafetyConstraint, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(SafetyConstraintActions.updateSafetyConstraintSuccess, (state, { safetyConstraint }) => {
        return castSafetyConstraintAdapter.updateOne(
            { id: safetyConstraint.id, changes: safetyConstraint },
            {
                ...state,
                loading: false,
                error: null,
                editingSafetyConstraint: null
            }
        );
    }),

    on(SafetyConstraintActions.updateSafetyConstraintFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),


    // Delete
    on(SafetyConstraintActions.deleteSafetyConstraint, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(SafetyConstraintActions.deleteSafetyConstraintSuccess, (state, { id }) => {
        return castSafetyConstraintAdapter.removeOne(id, {
            ...state,
            loading: false,
            error: null
        });
    }),

    on(SafetyConstraintActions.deleteSafetyConstraintFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    
    // UI State
    on(SafetyConstraintActions.setSearchQuery, (state, { query }) => ({
        ...state,
        searchQuery: query
    })),

    on(SafetyConstraintActions.setSortOption, (state, { sortOption }) => ({
        ...state,
        sortOption
    })),

    on(SafetyConstraintActions.setSelectedSafetyConstraint, (state, { safetyConstraint }) => ({
        ...state,
        selectedSafetyConstraint: safetyConstraint
    })),

    on(SafetyConstraintActions.setEditingSafetyConstraint, (state, { safetyConstraint }) => ({
        ...state,
        editingSafetyConstraint: safetyConstraint
    })),

    on(SafetyConstraintActions.showToast, (state, { message }) => ({
        ...state,
        showToast: true,
        toastMessage: message
    })),

    on(SafetyConstraintActions.hideToast, (state) => ({
        ...state,
        showToast: false,
        toastMessage: ''
    })),

    on(SafetyConstraintActions.toggleModal, (state, { show }) => ({
        ...state,
        showModal: show,
        editingSafetyConstraint: show ? state.editingSafetyConstraint : null
    })),

    on(SafetyConstraintActions.toggleDetailsModal, (state, { show }) => ({
        ...state,
        showDetailsModal: show,
        selectedSafetyConstraint: show ? state.selectedSafetyConstraint : null
    }))
);