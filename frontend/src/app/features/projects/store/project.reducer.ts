import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as ProjectActions from './project.actions';
import { Project } from '../../../shared/models/project.model';

export interface ProjectState extends EntityState<Project> {
    loading: boolean;
    error: any;
    selectedProjectId: number | null;
}

export const projectAdapter: EntityAdapter<Project> = createEntityAdapter<Project>();

export const initialState: ProjectState = projectAdapter.getInitialState({
    loading: false,
    error: null,
    selectedProjectId: 1 // Default to project ID 1
});

export const projectReducer = createReducer(
    initialState,

    // Load Projects
    on(ProjectActions.loadProjects, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(ProjectActions.loadProjectsSuccess, (state, { projects }) =>
        projectAdapter.setAll(projects as Project[], {
            ...state,
            loading: false
        })
    ),
    on(ProjectActions.loadProjectsFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Create Project
    on(ProjectActions.createProject, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(ProjectActions.createProjectSuccess, (state, { project }) =>
        projectAdapter.addOne(project, {
            ...state,
            loading: false
        })
    ),
    on(ProjectActions.createProjectFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Update Project
    on(ProjectActions.updateProject, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(ProjectActions.updateProjectSuccess, (state, { project }) =>
        projectAdapter.updateOne(
            { id: project.id, changes: project },
            {
                ...state,
                loading: false
            }
        )
    ),
    on(ProjectActions.updateProjectFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Delete Project
    on(ProjectActions.deleteProject, state => ({
        ...state,
        loading: true,
        error: null
    })),
    on(ProjectActions.deleteProjectSuccess, (state, { id }) =>
        projectAdapter.removeOne(id, {
            ...state,
            loading: false
        })
    ),
    on(ProjectActions.deleteProjectFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    }))
);

// Export the entity adapter selectors
export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal
} = projectAdapter.getSelectors(); 