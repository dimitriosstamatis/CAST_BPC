import { createAction, props } from '@ngrx/store';
import { Project } from '../../../shared/models/project.model';

// Load Projects
export const loadProjects = createAction('[Project] Load Projects');
export const loadProjectsSuccess = createAction(
    '[Project] Load Projects Success',
    props<{ projects: Project[] }>()
);
export const loadProjectsFailure = createAction(
    '[Project] Load Projects Failure',
    props<{ error: any }>()
);

// Create Project
export const createProject = createAction(
    '[Project] Create Project',
    props<{ name: string; description: string; systemId: number }>()
);
export const createProjectSuccess = createAction(
    '[Project] Create Project Success',
    props<{ project: Project }>()
);
export const createProjectFailure = createAction(
    '[Project] Create Project Failure',
    props<{ error: any }>()
);

// Update Project
export const updateProject = createAction(
    '[Project] Update Project',
    props<{ id: number; name: string; description: string; systemId: number }>()
);
export const updateProjectSuccess = createAction(
    '[Project] Update Project Success',
    props<{ project: Project }>()
);
export const updateProjectFailure = createAction(
    '[Project] Update Project Failure',
    props<{ error: any }>()
);

// Delete Project
export const deleteProject = createAction(
    '[Project] Delete Project',
    props<{ id: number }>()
);
export const deleteProjectSuccess = createAction(
    '[Project] Delete Project Success',
    props<{ id: number }>()
);
export const deleteProjectFailure = createAction(
    '[Project] Delete Project Failure',
    props<{ error: any }>()
); 