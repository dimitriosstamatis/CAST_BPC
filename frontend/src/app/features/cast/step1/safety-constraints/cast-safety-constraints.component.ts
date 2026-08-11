import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject, combineLatest, defer } from 'rxjs';
import { takeUntil, take, map, startWith } from 'rxjs/operators';

import {
    CastSafetyConstraint,
    CastSafetyConstraintCreateInput,
    CastSafetyConstraintUpdateInput,
} from '../../../../shared/models/cast/cast-safety-constraint.model';
import { CastHazard } from '../../../../shared/models/cast/cast-hazard.model';
import { Project } from '../../../../shared/models/project.model';
import * as SafetyConstraintActions from './store/cast-safety-constraint.actions';
import * as SafetyConstraintSelectors from './store/cast-safety-constraint.selectors';
import * as CastHazardActions from '../hazards/store/cast-hazard.actions';
import * as CastHazardSelectors from '../hazards/store/cast-hazard.selectors';
import * as ProjectActions from '../../../projects/store/project.actions';
import * as ProjectSelectors from '../../../projects/store/project.selectors';

@Component({
    selector: 'app-cast-safety-constraints',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule],
    templateUrl: './cast-safety-constraints.component.html',
    styleUrls: ['./cast-safety-constraints.component.scss']
})
export class CastSafetyConstraintsComponent implements OnInit, OnDestroy {
    // Observables from store (read-only views)
    filteredConstraints$: Observable<CastSafetyConstraint[]>;
    projects$: Observable<Project[]>;
    loading$: Observable<boolean>;
    showModal$: Observable<boolean>;
    showDetailsModal$: Observable<boolean>;
    showToast$: Observable<boolean>;
    toastMessage$: Observable<string>;
    selectedConstraint$: Observable<CastSafetyConstraint | null>;
    editingConstraint$: Observable<CastSafetyConstraint | null>;
    searchQuery$: Observable<string>;
    sortOption$: Observable<string>;
    hazards$: Observable<CastHazard[]>;
    projectHazards$!: Observable<CastHazard[]>;

    // Local component state
    constraintForm!: FormGroup;
    private destroy$ = new Subject<void>();

    searchQuery: string = '';
    sortOption: string = 'newest';
    selectedConstraint: CastSafetyConstraint | null = null;
    showDeleteModal = false;
    constraintToDelete: CastSafetyConstraint | null = null;

    constructor(
        private fb: FormBuilder,
        private store: Store
    ) {
        this.filteredConstraints$ = this.store.select(SafetyConstraintSelectors.selectFilteredAndSortedSafetyConstraints);
        this.projects$ = this.store.select(ProjectSelectors.selectAllProjects);
        this.loading$ = this.store.select(SafetyConstraintSelectors.selectCastSafetyConstraintsLoading);
        this.showModal$ = this.store.select(SafetyConstraintSelectors.selectShowModal);
        this.showDetailsModal$ = this.store.select(SafetyConstraintSelectors.selectShowDetailsModal);
        this.showToast$ = this.store.select(SafetyConstraintSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(SafetyConstraintSelectors.selectToastMessage);
        this.selectedConstraint$ = this.store.select(SafetyConstraintSelectors.selectSelectedCastSafetyConstraint);
        this.editingConstraint$ = this.store.select(SafetyConstraintSelectors.selectEditingCastSafetyConstraint);
        this.searchQuery$ = this.store.select(SafetyConstraintSelectors.selectSearchQuery);
        this.sortOption$ = this.store.select(SafetyConstraintSelectors.selectSortOption);
        this.hazards$ = this.store.select(CastHazardSelectors.selectAllCastHazards);
    }

    ngOnInit(): void {
        this.initForm();

        // Hazards scoped to the project currently chosen in the form,
        // for the multi-select in the modal.
        const projectId$ = defer(() =>
            this.constraintForm.get('projectId')!.valueChanges.pipe(
                startWith(this.constraintForm.get('projectId')?.value),
            ),
        );
        this.projectHazards$ = combineLatest([this.hazards$, projectId$]).pipe(
            map(([hazards, projectId]) =>
                projectId ? hazards.filter(h => h.projectId === Number(projectId)) : [],
            ),
        );

        // Load data needed by this screen.
        this.store.dispatch(SafetyConstraintActions.loadSafetyConstraints());
        this.store.dispatch(CastHazardActions.loadHazards());
        this.store.dispatch(ProjectActions.loadProjects());

        // Mirror store UI-state into local fields for template convenience.
        this.searchQuery$.pipe(takeUntil(this.destroy$)).subscribe(q => (this.searchQuery = q));
        this.sortOption$.pipe(takeUntil(this.destroy$)).subscribe(s => (this.sortOption = s));

        // When an edit starts, fill the form; when it ends, reset it.
        this.editingConstraint$.pipe(takeUntil(this.destroy$)).subscribe(constraint => {
            if (constraint) {
                this.constraintForm.patchValue({
                    name: constraint.name,
                    description: constraint.description || '',
                    violated: constraint.violated,
                    projectId: constraint.projectId,
                    hazardIds: constraint.hazards?.map(h => h.id) ?? [],
                });
            } else {
                this.resetForm();
            }
        });

        this.selectedConstraint$.pipe(takeUntil(this.destroy$)).subscribe(c => (this.selectedConstraint = c));
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    initForm(): void {
        this.constraintForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            violated: [false],
            projectId: [null, Validators.required],
            hazardIds: [[] as number[]],
        });
    }

    resetForm(): void {
        this.constraintForm.reset({
            name: '',
            description: '',
            violated: false,
            projectId: null,
            hazardIds: [],
        });
    }

    // --- UI actions: each one only dispatches ---
    updateSearchQuery(query: string): void {
        this.store.dispatch(SafetyConstraintActions.setSearchQuery({ query }));
    }

    updateSortOption(sortOption: string): void {
        this.store.dispatch(SafetyConstraintActions.setSortOption({ sortOption }));
    }

    openModal(): void {
        this.resetForm();
        this.store.dispatch(SafetyConstraintActions.toggleModal({ show: true }));
    }

    closeModal(): void {
        this.store.dispatch(SafetyConstraintActions.toggleModal({ show: false }));
    }

    viewConstraintDetails(constraint: CastSafetyConstraint): void {
        this.store.dispatch(SafetyConstraintActions.selectSafetyConstraintForDetails({ safetyConstraint: constraint }));
        this.store.dispatch(SafetyConstraintActions.toggleDetailsModal({ show: true }));
    }

    closeDetailsModal(): void {
        this.store.dispatch(SafetyConstraintActions.toggleDetailsModal({ show: false }));
    }

    editConstraint(constraint: CastSafetyConstraint): void {
        this.store.dispatch(SafetyConstraintActions.selectSafetyConstraintForEdit({ safetyConstraint: constraint }));
    }

    onEditSelectedConstraint(): void {
        this.selectedConstraint$.pipe(take(1)).subscribe(constraint => {
            if (constraint) {
                this.editConstraint(constraint);
                this.closeDetailsModal();
            }
        });
    }

    deleteConstraint(constraint: CastSafetyConstraint): void {
        this.constraintToDelete = constraint;
        this.showDeleteModal = true;
    }

    cancelDeleteConstraint(): void {
        this.showDeleteModal = false;
        this.constraintToDelete = null;
    }

    confirmDeleteConstraint(): void {
        if (!this.constraintToDelete) {
            this.cancelDeleteConstraint();
            return;
        }
        this.store.dispatch(SafetyConstraintActions.deleteSafetyConstraint({
            id: this.constraintToDelete.id,
            projectId: this.constraintToDelete.projectId,
        }));
        this.cancelDeleteConstraint();
    }

    saveConstraint(): void {
        if (this.constraintForm.invalid) {
            this.constraintForm.markAllAsTouched();
            return;
        }

        const formData = this.constraintForm.value;

        this.editingConstraint$.pipe(take(1)).subscribe(editing => {
            if (editing) {
                const input: CastSafetyConstraintUpdateInput = {
                    id: editing.id,
                    name: formData.name,
                    description: formData.description,
                    violated: formData.violated,
                    projectId: Number(formData.projectId),
                    hazardIds: formData.hazardIds ?? [],
                };
                this.store.dispatch(SafetyConstraintActions.updateSafetyConstraint({ input }));
            } else {
                const input: CastSafetyConstraintCreateInput = {
                    name: formData.name,
                    description: formData.description,
                    violated: formData.violated,
                    projectId: Number(formData.projectId),
                    hazardIds: formData.hazardIds ?? [],
                };
                this.store.dispatch(SafetyConstraintActions.createSafetyConstraint({ input }));
            }
        });
    }

    toggleHazardId(id: number, event: Event): void {
        const checked = (event.target as HTMLInputElement).checked;
        const current: number[] = this.constraintForm.get('hazardIds')?.value ?? [];
        const next = checked ? [...current, id] : current.filter(x => x !== id);
        this.constraintForm.get('hazardIds')?.setValue(next);
    }

    isHazardSelected(id: number): boolean {
        const current: number[] = this.constraintForm.get('hazardIds')?.value ?? [];
        return current.includes(id);
    }

    getProjectName(projectId: number): string {
        let projectName = 'Unknown Project';
        this.projects$.pipe(take(1)).subscribe(projects => {
            const project = projects.find(p => p.id === projectId);
            if (project) projectName = project.name;
        });
        return projectName;
    }
}