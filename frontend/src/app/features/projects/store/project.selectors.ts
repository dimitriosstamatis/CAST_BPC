import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectState, selectAll } from './project.reducer';

export const selectProjectState = createFeatureSelector<ProjectState>('projects');

export const selectAllProjects = createSelector(
    selectProjectState,
    selectAll
);

export const selectProjectsLoading = createSelector(
    selectProjectState,
    state => state.loading
);

export const selectProjectsError = createSelector(
    selectProjectState,
    state => state.error
);

export const selectSelectedProjectId = createSelector(
    selectProjectState,
    state => state.selectedProjectId
);

export const selectProjectById = (id: number) => createSelector(
    selectProjectState,
    (state: ProjectState) => state.entities[id]
); 