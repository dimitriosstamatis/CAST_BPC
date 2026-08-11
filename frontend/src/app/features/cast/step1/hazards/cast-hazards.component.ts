import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject, combineLatest, defer } from 'rxjs';
import { takeUntil, take, map, startWith } from 'rxjs/operators';

import { CastHazard, CastHazardCreateInput, CastHazardUpdateInput } from '../../../../shared/models/cast/cast-hazard.model';
import { CastLoss } from '../../../../shared/models/cast/cast-loss.model';
import { Project } from '../../../../shared/models/project.model';
import * as CastHazardActions from './store/cast-hazard.actions';
import * as CastHazardSelectors from './store/cast-hazard.selectors';
import * as CastLossActions from '../losses/store/cast-loss.actions';
import * as CastLossSelectors from '../losses/store/cast-loss.selectors';
import * as ProjectActions from '../../../projects/store/project.actions';
import * as ProjectSelectors from '../../../projects/store/project.selectors';

@Component({
    selector: 'app-cast-hazards',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
    ],
    templateUrl: './cast-hazards.component.html',
    styleUrls: ['./cast-hazards.component.scss']
})
export class CastHazardsComponent implements OnInit, OnDestroy {
    // Observables from store
    filteredHazards$: Observable<CastHazard[]>;
    projects$: Observable<Project[]>;
    loading$: Observable<boolean>;
    showModal$: Observable<boolean>;
    showDetailsModal$: Observable<boolean>;
    showToast$: Observable<boolean>;
    toastMessage$: Observable<string>;
    selectedHazard$: Observable<CastHazard | null>;
    editingHazard$: Observable<CastHazard | null>;
    searchQuery$: Observable<string>;
    sortOption$: Observable<string>;
    losses$: Observable<CastLoss[]>;
    projectLosses$!: Observable<CastLoss[]>;
    hazards$: Observable<CastHazard[]>;
    parentCandidates$!: Observable<CastHazard[]>;

    // Local state
    hazardForm!: FormGroup;
    private destroy$ = new Subject<void>();

    // Local variables for template binding
    searchQuery: string = '';
    sortOption: string = 'newest';
    selectedHazard: CastHazard | null = null;
    showDeleteModal = false;
    hazardToDelete: CastHazard | null = null;

    constructor(
        private fb: FormBuilder,
        private store: Store
    ) {
        this.filteredHazards$ = this.store.select(CastHazardSelectors.selectFilteredAndSortedHazards);
        this.projects$ = this.store.select(ProjectSelectors.selectAllProjects);
        this.loading$ = this.store.select(CastHazardSelectors.selectCastHazardsLoading);
        this.showModal$ = this.store.select(CastHazardSelectors.selectShowModal);
        this.showDetailsModal$ = this.store.select(CastHazardSelectors.selectShowDetailsModal);
        this.showToast$ = this.store.select(CastHazardSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(CastHazardSelectors.selectToastMessage);
        this.selectedHazard$ = this.store.select(CastHazardSelectors.selectSelectedCastHazard);
        this.editingHazard$ = this.store.select(CastHazardSelectors.selectEditingCastHazard);
        this.searchQuery$ = this.store.select(CastHazardSelectors.selectSearchQuery);
        this.sortOption$ = this.store.select(CastHazardSelectors.selectSortOption);
        this.losses$ = this.store.select(CastLossSelectors.selectAllCastLosses);
        this.hazards$ = this.store.select(CastHazardSelectors.selectAllCastHazards);
    }

    ngOnInit(): void {
        // Initialize form
        this.initForm();

        // Project-scoped losses stream — defer so startWith re-reads the
        // form's current projectId on every subscription (modal open).
        const projectId$ = defer(() =>
            this.hazardForm.get('projectId')!.valueChanges.pipe(
                startWith(this.hazardForm.get('projectId')?.value),
            ),
        );
        this.projectLosses$ = combineLatest([this.losses$, projectId$]).pipe(
            map(([losses, projectId]) =>
                projectId ? losses.filter(l => l.projectId === Number(projectId)) : [],
            ),
        );

        this.parentCandidates$ = combineLatest([
            this.hazards$,
            projectId$,
            this.editingHazard$,
        ]).pipe(
            map(([hazards, projectId, editing]) => {
                if (!projectId) return [];
                const sameProject = hazards.filter(h => h.projectId === Number(projectId));
                if (!editing) return sameProject;
                const excluded = this.getDescendantIds(editing.id, hazards);
                excluded.add(editing.id);
                return sameProject.filter(h => !excluded.has(h.id));
            }),
        );

        // Load data
        this.store.dispatch(CastHazardActions.loadHazards());
        this.store.dispatch(CastLossActions.loadLosses());
        this.store.dispatch(ProjectActions.loadProjects());

        // Subscribe to search and sort changes
        this.searchQuery$.pipe(takeUntil(this.destroy$)).subscribe(query => {
            this.searchQuery = query;
        });

        this.sortOption$.pipe(takeUntil(this.destroy$)).subscribe(sortOption => {
            this.sortOption = sortOption;
        });

        // Reset form when editing hazard changes
        this.editingHazard$.pipe(takeUntil(this.destroy$)).subscribe(hazard => {
            if (hazard) {
                this.hazardForm.patchValue({
                    name: hazard.name,
                    description: hazard.description || '',
                    projectId: hazard.projectId,
                    lossIds: hazard.losses?.map(l => l.id) ?? [],
                    parentId: hazard.parentId ?? null,
                });
            } else {
                this.resetForm();
            }
        });

        // Handle selected hazard for details
        this.selectedHazard$.pipe(takeUntil(this.destroy$)).subscribe(hazard => {
            this.selectedHazard = hazard;
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    // Form initialization
    initForm(): void {
        this.hazardForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            projectId: [null, Validators.required],
            lossIds: [[] as number[]],
            parentId: [null as number | null],
        });
    }

    resetForm(): void {
        this.hazardForm.reset({
            name: '',
            description: '',
            projectId: null,
            lossIds: [],
            parentId: null,
        });
    }

    // UI actions
    updateSearchQuery(query: string): void {
        this.store.dispatch(CastHazardActions.setSearchQuery({ query }));
    }

    updateSortOption(sortOption: string): void {
        this.store.dispatch(CastHazardActions.setSortOption({ sortOption }));
    }

    loadHazardsByProject(projectId: number): void {
        this.store.dispatch(CastHazardActions.loadHazardsByProject({ projectId }));
    }

    openModal(): void {
        this.resetForm();
        this.store.dispatch(CastHazardActions.toggleModal({ show: true }));
    }

    closeModal(): void {
        this.store.dispatch(CastHazardActions.toggleModal({ show: false }));
    }

    viewHazardDetails(hazard: CastHazard): void {
        this.store.dispatch(CastHazardActions.selectHazardForDetails({ hazard }));
        this.store.dispatch(CastHazardActions.toggleDetailsModal({ show: true }));
    }

    closeDetailsModal(): void {
        this.store.dispatch(CastHazardActions.toggleDetailsModal({ show: false }));
    }

    editHazard(hazard: CastHazard): void {
        this.store.dispatch(CastHazardActions.selectHazardForEdit({ hazard }));
    }

    // New method to handle edit button in details modal
    onEditSelectedHazard(): void {
        this.selectedHazard$.pipe(take(1)).subscribe(hazard => {
            if (hazard) {
                this.editHazard(hazard);
                this.closeDetailsModal();
            }
        });
    }

    deleteHazard(hazard: CastHazard): void {
        this.hazardToDelete = hazard;
        this.showDeleteModal = true;
    }

    /**
     * Close the delete confirmation modal for hazards.
     */
    cancelDeleteHazard(): void {
        this.showDeleteModal = false;
        this.hazardToDelete = null;
    }

    /**
     * Confirm deletion for the selected hazard.
     */
    confirmDeleteHazard(): void {
        if (!this.hazardToDelete) {
            this.cancelDeleteHazard();
            return;
        }

        this.store.dispatch(CastHazardActions.deleteHazard({
            id: this.hazardToDelete.id,
            projectId: this.hazardToDelete.projectId
        }));
        this.cancelDeleteHazard();
    }

    // Form submission
    saveHazard(): void {
        if (this.hazardForm.invalid) {
            this.hazardForm.markAllAsTouched();
            return;
        }

        const formData = this.hazardForm.value;

        this.editingHazard$.pipe(take(1)).subscribe(editingHazard => {
            if (editingHazard) {
                const input: CastHazardUpdateInput = {
                    id: editingHazard.id,
                    name: formData.name,
                    description: formData.description,
                    projectId: Number(formData.projectId),
                    lossIds: formData.lossIds ?? [],
                    parentId: formData.parentId ?? null,
                };
                this.store.dispatch(CastHazardActions.updateHazard({ input }));
            } else {
                const input: CastHazardCreateInput = {
                    name: formData.name,
                    description: formData.description,
                    projectId: Number(formData.projectId),
                    lossIds: formData.lossIds ?? [],
                    parentId: formData.parentId ?? null,
                };
                this.store.dispatch(CastHazardActions.createHazard({ input }));
            }
        });
    }

    toggleLossId(id: number, event: Event): void {
        const checked = (event.target as HTMLInputElement).checked;
        const current: number[] = this.hazardForm.get('lossIds')?.value ?? [];
        const next = checked ? [...current, id] : current.filter(x => x !== id);
        this.hazardForm.get('lossIds')?.setValue(next);
    }

    isLossSelected(id: number): boolean {
        const current: number[] = this.hazardForm.get('lossIds')?.value ?? [];
        return current.includes(id);
    }

    private getDescendantIds(rootId: number, allHazards: CastHazard[]): Set<number> {
        const descendants = new Set<number>();
        const queue: number[] = [rootId];
        while (queue.length > 0) {
            const currentId = queue.shift()!;
            for (const h of allHazards) {
                if (h.parentId === currentId && !descendants.has(h.id)) {
                    descendants.add(h.id);
                    queue.push(h.id);
                }
            }
        }
        return descendants;
    }

    getParentName(parentId: number | null | undefined, hazards: CastHazard[] | null): string {
        if (parentId == null || !hazards) return '';
        return hazards.find(h => h.id === parentId)?.name ?? '';
    }

    getProjectName(projectId: number): string {
        let projectName = 'Unknown Project';
        this.projects$.pipe(take(1)).subscribe(projects => {
            const project = projects.find(p => p.id === projectId);
            if (project) {
                projectName = project.name;
            }
        });
        return projectName;
    }
}
