import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastLossState, selectAll } from './cast-loss.reducer';

export const selectCastLossState = createFeatureSelector<CastLossState>('castLosses');

export const selectAllCastLosses = createSelector(
    selectCastLossState,
    selectAll
);

export const selectCastLossesLoading = createSelector(
    selectCastLossState,
    state => state.loading
);

export const selectCastLossesError = createSelector(
    selectCastLossState,
    state => state.error
);

export const selectSelectedCastLoss = createSelector(
    selectCastLossState,
    state => state.selectedLoss
);

export const selectEditingCastLoss = createSelector(
    selectCastLossState,
    state => state.editingLoss
);

export const selectSearchQuery = createSelector(
    selectCastLossState,
    state => state.searchQuery
);

export const selectSortOption = createSelector(
    selectCastLossState,
    state => state.sortOption
);

export const selectShowModal = createSelector(
    selectCastLossState,
    state => state.showModal
);

export const selectShowDetailsModal = createSelector(
    selectCastLossState,
    state => state.showDetailsModal
);

export const selectShowToast = createSelector(
    selectCastLossState,
    state => state.showToast
);

export const selectToastMessage = createSelector(
    selectCastLossState,
    state => state.toastMessage
);

export const selectFilteredAndSortedLosses = createSelector(
    selectAllCastLosses,
    selectSearchQuery,
    selectSortOption,
    (losses, searchQuery, sortOption) => {
        let filtered = losses;

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(loss =>
                loss.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                // ?.toString() added
                loss.description?.toString().toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Apply sorting
        return filtered.sort((a, b) => {
            switch (sortOption) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'created':
                    const dateA = new Date(a.createdAt).getTime();
                    const dateB = new Date(b.createdAt).getTime();
                    return dateB - dateA;
                case 'updated':
                    const updatedA = new Date(a.updatedAt).getTime();
                    const updatedB = new Date(b.updatedAt).getTime();
                    return updatedB - updatedA;
                case 'newest':
                default:
                    const newestA = new Date(a.createdAt).getTime();
                    const newestB = new Date(b.createdAt).getTime();
                    return newestB - newestA;
            }
        });
    }
);
