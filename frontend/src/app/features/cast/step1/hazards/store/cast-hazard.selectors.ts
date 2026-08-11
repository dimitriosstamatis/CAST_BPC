import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastHazardState, selectAll } from './cast-hazard.reducer';

export const selectCastHazardsState = createFeatureSelector<CastHazardState>('castHazards');

export const selectAllCastHazards = createSelector(
    selectCastHazardsState,
    selectAll
);

export const selectCastHazardsLoading = createSelector(
    selectCastHazardsState,
    state => state.loading
);

export const selectCastHazardsError = createSelector(
    selectCastHazardsState,
    state => state.error
);

export const selectSelectedCastHazard = createSelector(
    selectCastHazardsState,
    state => state.selectedHazard
);

export const selectEditingCastHazard = createSelector(
    selectCastHazardsState,
    state => state.editingHazard
);

export const selectSearchQuery = createSelector(
    selectCastHazardsState,
    state => state.searchQuery
);

export const selectSortOption = createSelector(
    selectCastHazardsState,
    state => state.sortOption
);

export const selectShowModal = createSelector(
    selectCastHazardsState,
    state => state.showModal
);

export const selectShowDetailsModal = createSelector(
    selectCastHazardsState,
    state => state.showDetailsModal
);

export const selectShowToast = createSelector(
    selectCastHazardsState,
    state => state.showToast
);

export const selectToastMessage = createSelector(
    selectCastHazardsState,
    state => state.toastMessage
);

export const selectFilteredAndSortedHazards = createSelector(
    selectAllCastHazards,
    selectSearchQuery,
    selectSortOption,
    (hazards, searchQuery, sortOption) => {
        let filtered = hazards;

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(hazard =>
                hazard.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (hazard.description && hazard.description?.toString().toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        // Apply sorting
        return filtered.sort((a, b) => {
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