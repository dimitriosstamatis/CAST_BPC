import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { ProjectService } from '../../../shared/services/project.service';
import * as ProjectActions from './project.actions';

@Injectable()
export class ProjectEffects {
    loadProjects$;
    createProject$;
    updateProject$;
    deleteProject$;

    constructor(
        private actions$: Actions,
        private projectService: ProjectService
    ) {
        this.loadProjects$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ProjectActions.loadProjects),
                mergeMap(() => this.projectService.getAllProjects()
                    .pipe(
                        map(projects => ProjectActions.loadProjectsSuccess({ projects })),
                        catchError(error => of(ProjectActions.loadProjectsFailure({ error })))
                    ))
            )
        );

        this.createProject$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ProjectActions.createProject),
                mergeMap(action => this.projectService.createProject(
                    action.name,
                    action.description,
                    action.systemId,
                )
                    .pipe(
                        map(newProject => ProjectActions.createProjectSuccess({ project: newProject })),
                        catchError(error => of(ProjectActions.createProjectFailure({ error })))
                    ))
            )
        );

        this.updateProject$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ProjectActions.updateProject),
                mergeMap(action => this.projectService.updateProject(
                    action.id,
                    action.name,
                    action.description,
                    action.systemId
                )
                    .pipe(
                        map(updatedProject => ProjectActions.updateProjectSuccess({ project: updatedProject })),
                        catchError(error => of(ProjectActions.updateProjectFailure({ error })))
                    ))
            )
        );

        this.deleteProject$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ProjectActions.deleteProject),
                mergeMap(action => this.projectService.deleteProject(action.id)
                    .pipe(
                        map(() => ProjectActions.deleteProjectSuccess({ id: action.id })),
                        catchError(error => of(ProjectActions.deleteProjectFailure({ error })))
                    ))
            )
        );
    }
} 