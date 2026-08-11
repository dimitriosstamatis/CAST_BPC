import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastSafetyConstraintState, selectAll } from './cast-safety-constraint.reducer';

export const selectCastSafetyConstraintsState =
    createFeatureSelector<CastSafetyConstraintState>('castSafetyConstraints');

export const selectAllCastSafetyConstraints = createSelector(
    selectCastSafetyConstraintsState,
    selectAll
);

export const selectCastSafetyConstraintsLoading = createSelector(
    selectCastSafetyConstraintsState,
    state => state.loading
);

export const selectCastSafetyConstraintsError = createSelector(
    selectCastSafetyConstraintsState,
    state => state.error
);

export const selectSelectedCastSafetyConstraint = createSelector(
    selectCastSafetyConstraintsState,
    state => state.selectedSafetyConstraint
);

export const selectEditingCastSafetyConstraint = createSelector(
    selectCastSafetyConstraintsState,
    state => state.editingSafetyConstraint
);

export const selectSearchQuery = createSelector(
    selectCastSafetyConstraintsState,
    state => state.searchQuery
);

export const selectSortOption = createSelector(
    selectCastSafetyConstraintsState,
    state => state.sortOption
);

export const selectShowModal = createSelector(
    selectCastSafetyConstraintsState,
    state => state.showModal
);

export const selectShowDetailsModal = createSelector(
    selectCastSafetyConstraintsState,
    state => state.showDetailsModal
);

export const selectShowToast = createSelector(
    selectCastSafetyConstraintsState,
    state => state.showToast
);

export const selectToastMessage = createSelector(
    selectCastSafetyConstraintsState,
    state => state.toastMessage
);

export const selectFilteredAndSortedSafetyConstraints = createSelector(
    selectAllCastSafetyConstraints,
    selectSearchQuery,
    selectSortOption,
    (constraints, searchQuery, sortOption) => {
        let filtered = constraints;

        if (searchQuery) {
            filtered = filtered.filter(c =>
                c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (c.description && c.description?.toString().toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        return [...filtered].sort((a, b) => {
            switch (sortOption) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'created':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'updated':
                    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                case 'newest':
                default:
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            }
        });
    }
);