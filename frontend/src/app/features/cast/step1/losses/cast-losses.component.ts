import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject, combineLatest, defer } from 'rxjs';
import { takeUntil, take, map, startWith } from 'rxjs/operators';
import { CastLoss, CastLossCreateInput, CastLossUpdateInput } from '../../../../shared/models/cast/cast-loss.model';
import { CastHazard } from '../../../../shared/models/cast/cast-hazard.model';
import { Project } from '../../../../shared/models/project.model';
import * as CastLossActions from './store/cast-loss.actions';
import * as CastLossSelectors from './store/cast-loss.selectors';
import * as CastHazardActions from '../hazards/store/cast-hazard.actions';
import * as CastHazardSelectors from '../hazards/store/cast-hazard.selectors';
import * as ProjectActions from '../../../projects/store/project.actions';
import * as ProjectSelectors from '../../../projects/store/project.selectors';

@Component({
    selector: 'app-cast-losses',
    templateUrl: './cast-losses.component.html',
    styleUrls: ['./cast-losses.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
    ]
})
export class CastLossesComponent implements OnInit, OnDestroy {
    // Observables from store
    filteredLosses$: Observable<CastLoss[]>;
    projects$: Observable<Project[]>;
    loading$: Observable<boolean>;
    showModal$: Observable<boolean>;
    showDetailsModal$: Observable<boolean>;
    showToast$: Observable<boolean>;
    toastMessage$: Observable<string>;
    selectedLoss$: Observable<CastLoss | null>;
    editingLoss$: Observable<CastLoss | null>;
    searchQuery$: Observable<string>;
    sortOption$: Observable<string>;
    hazards$: Observable<CastHazard[]>;
    projectHazards$!: Observable<CastHazard[]>;

    // Local state
    lossForm!: FormGroup;
    private destroy$ = new Subject<void>();

    // Local variables for template binding
    searchQuery: string = '';
    sortOption: string = 'newest';
    selectedLoss: CastLoss | null = null;
    showDeleteModal = false;
    lossToDelete: CastLoss | null = null;

    constructor(
        private fb: FormBuilder,
        private store: Store
    ) {
        this.filteredLosses$ = this.store.select(CastLossSelectors.selectFilteredAndSortedLosses);
        this.projects$ = this.store.select(ProjectSelectors.selectAllProjects);
        this.loading$ = this.store.select(CastLossSelectors.selectCastLossesLoading);
        this.showModal$ = this.store.select(CastLossSelectors.selectShowModal);
        this.showDetailsModal$ = this.store.select(CastLossSelectors.selectShowDetailsModal);
        this.showToast$ = this.store.select(CastLossSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(CastLossSelectors.selectToastMessage);
        this.selectedLoss$ = this.store.select(CastLossSelectors.selectSelectedCastLoss);
        this.editingLoss$ = this.store.select(CastLossSelectors.selectEditingCastLoss);
        this.searchQuery$ = this.store.select(CastLossSelectors.selectSearchQuery);
        this.sortOption$ = this.store.select(CastLossSelectors.selectSortOption);
        this.hazards$ = this.store.select(CastHazardSelectors.selectAllCastHazards);
    }

    ngOnInit(): void {
        // Initialize form
        this.initForm();

        // Project-scoped hazards stream — defer so startWith re-reads the
        // form's current projectId on every subscription (modal open).
        const projectId$ = defer(() =>
            this.lossForm.get('projectId')!.valueChanges.pipe(
                startWith(this.lossForm.get('projectId')?.value),
            ),
        );
        this.projectHazards$ = combineLatest([this.hazards$, projectId$]).pipe(
            map(([hazards, projectId]) =>
                projectId ? hazards.filter(h => h.projectId === Number(projectId)) : [],
            ),
        );

        // Load data
        this.store.dispatch(CastLossActions.loadLosses());
        this.store.dispatch(CastHazardActions.loadHazards());
        this.store.dispatch(ProjectActions.loadProjects());

        // Subscribe to search and sort changes
        this.searchQuery$.pipe(takeUntil(this.destroy$)).subscribe(query => {
            this.searchQuery = query;
        });

        this.sortOption$.pipe(takeUntil(this.destroy$)).subscribe(sortOption => {
            this.sortOption = sortOption;
        });

        // Reset form when editing loss changes
        this.editingLoss$.pipe(takeUntil(this.destroy$)).subscribe(loss => {
            if (loss) {
                this.lossForm.patchValue({
                    name: loss.name,
                    description: loss.description,
                    projectId: loss.projectId,
                    hazardIds: loss.hazards?.map(h => h.id) ?? [],
                });
            } else {
                this.resetForm();
            }
        });

        // Handle selected loss for details
        this.selectedLoss$.pipe(takeUntil(this.destroy$)).subscribe(loss => {
            this.selectedLoss = loss;
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    // Form initialization
    initForm(): void {
        this.lossForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            projectId: [null, Validators.required],
            hazardIds: [[] as number[]],
        });
    }

    resetForm(): void {
        this.lossForm.reset({
            name: '',
            description: '',
            projectId: null,
            hazardIds: [],
        });
    }

    // UI actions
    updateSearchQuery(query: string): void {
        this.store.dispatch(CastLossActions.setSearchQuery({ query }));
    }

    updateSortOption(sortOption: string): void {
        this.store.dispatch(CastLossActions.setSortOption({ sortOption }));
    }

    loadLossesByProject(projectId: number): void {
        this.store.dispatch(CastLossActions.loadLossesByProject({ projectId }));
    }

    openModal(): void {
        this.resetForm();
        this.store.dispatch(CastLossActions.toggleModal({ show: true }));
    }

    closeModal(): void {
        this.store.dispatch(CastLossActions.toggleModal({ show: false }));
    }

    viewLossDetails(loss: CastLoss): void {
        this.store.dispatch(CastLossActions.selectLossForDetails({ loss }));
        this.store.dispatch(CastLossActions.toggleDetailsModal({ show: true }));
    }

    closeDetailsModal(): void {
        this.store.dispatch(CastLossActions.toggleDetailsModal({ show: false }));
    }

    editLoss(loss: CastLoss): void {
        this.store.dispatch(CastLossActions.selectLossForEdit({ loss }));
    }

    // New method to handle edit button in details modal
    onEditSelectedLoss(): void {
        this.selectedLoss$.pipe(take(1)).subscribe(loss => {
            if (loss) {
                this.editLoss(loss);
                this.closeDetailsModal();
            }
        });
    }

    deleteLoss(loss: CastLoss): void {
        this.lossToDelete = loss;
        this.showDeleteModal = true;
    }

    /**
     * Close the delete confirmation modal for losses.
     */
    cancelDeleteLoss(): void {
        this.showDeleteModal = false;
        this.lossToDelete = null;
    }

    /**
     * Confirm deletion for the selected loss.
     */
    confirmDeleteLoss(): void {
        if (!this.lossToDelete) {
            this.cancelDeleteLoss();
            return;
        }

        this.store.dispatch(CastLossActions.deleteLoss({
            id: this.lossToDelete.id,
            projectId: this.lossToDelete.projectId
        }));
        this.cancelDeleteLoss();
    }

    // Form submission
    saveLoss(): void {
        if (this.lossForm.invalid) {
            this.lossForm.markAllAsTouched();
            return;
        }

        const formData = this.lossForm.value;

        this.editingLoss$.pipe(take(1)).subscribe(editingLoss => {
            if (editingLoss) {
                const input: CastLossUpdateInput = {
                    id: editingLoss.id,
                    name: formData.name,
                    description: formData.description,
                    projectId: Number(formData.projectId),
                    hazardIds: formData.hazardIds ?? [],
                };
                this.store.dispatch(CastLossActions.updateLoss({ input }));
            } else {
                const input: CastLossCreateInput = {
                    name: formData.name,
                    description: formData.description,
                    projectId: Number(formData.projectId),
                    hazardIds: formData.hazardIds ?? [],
                };
                this.store.dispatch(CastLossActions.createLoss({ input }));
            }
        });
    }

    toggleHazardId(id: number, event: Event): void {
        const checked = (event.target as HTMLInputElement).checked;
        const current: number[] = this.lossForm.get('hazardIds')?.value ?? [];
        const next = checked ? [...current, id] : current.filter(x => x !== id);
        this.lossForm.get('hazardIds')?.setValue(next);
    }

    isHazardSelected(id: number): boolean {
        const current: number[] = this.lossForm.get('hazardIds')?.value ?? [];
        return current.includes(id);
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
