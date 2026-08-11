import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject, combineLatest } from 'rxjs';
import { takeUntil, map, take } from 'rxjs/operators';

import { CastComponentAnalysis, CastAnalysisStatus, CastResponsibility, CastFlaw, CastComponentAnalysisCreateInput, CastComponentAnalysisUpdateInput } from '../../../../shared/models/cast/cast-component-analysis.model';
import { ExtendedNode } from '../../step2/control-structure/store/control-structure.state';
import * as CastComponentAnalysisActions from './store/cast-component-analysis.actions';
import * as CastComponentAnalysisSelectors from './store/cast-component-analysis.selectors';
import * as ControlStructureActions from '../../step2/control-structure/store/control-structure.actions';
import * as ControlStructureSelectors from '../../step2/control-structure/store/control-structure.selectors';
import { CastControlStructureBackendService } from '../../step2/control-structure/services/cast-control-structure-backend.service';

import { StepStatusComponent } from '../../step-status/step-status.component';
import { CastStep } from '../../../../shared/models/cast/cast-overview.model';

export interface ComponentAnalysisListItem {
    node: ExtendedNode;
    analysis: CastComponentAnalysis | null;
    status: CastAnalysisStatus;
}

@Component({
    selector: 'app-cast-component-analysis',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, StepStatusComponent],
    templateUrl: './cast-component-analysis.component.html',
    styleUrls: ['./cast-component-analysis.component.scss'],
})

export class CastComponentAnalysisComponent implements OnInit, OnDestroy {
    analyses$: Observable<CastComponentAnalysis[]>;
    nodes$: Observable<ExtendedNode[]>;
    loading$: Observable<boolean>;
    selectedComponentId$: Observable<string | null>;
    selectedAnalysis$: Observable<CastComponentAnalysis | null>;
    components$: Observable<ComponentAnalysisListItem[]>;
    selectedItem$: Observable<ComponentAnalysisListItem | null>;

    private destroy$ = new Subject<void>();
    projectId!: number;
    readonly castStep = CastStep.COMPONENT_ANALYSIS;

    selectedComponentId: string | null = null;
    showEditModal = false;
    analysisForm!: FormGroup;

    constructor(
        private route: ActivatedRoute,
        private fb: FormBuilder,
        private store: Store,
        private controlStructureBackendService: CastControlStructureBackendService,
    ) {
        this.analyses$ = this.store.select(CastComponentAnalysisSelectors.selectAllAnalyses);
        this.nodes$ = this.store.select(ControlStructureSelectors.selectAllNodes);
        this.loading$ = combineLatest([
            this.store.select(ControlStructureSelectors.selectLoading),
            this.store.select(CastComponentAnalysisSelectors.selectLoading),
        ]).pipe(map(([nodesLoading, analysesLoading]) => nodesLoading || analysesLoading));
        this.selectedComponentId$ = this.store.select(CastComponentAnalysisSelectors.selectSelectedComponentId);
        this.selectedAnalysis$ = this.store.select(CastComponentAnalysisSelectors.selectSelectedAnalysis);
        this.components$ = combineLatest([this.nodes$, this.analyses$]).pipe(
            map(([nodes, analyses]) => nodes.map(node => {
                const analysis = analyses.find(a => a.componentId === node.id) ?? null;
                return { node, analysis, status: analysis?.status ?? CastAnalysisStatus.OPEN };
            })),
        );
        this.selectedItem$ = combineLatest([this.components$, this.selectedComponentId$]).pipe(
            map(([components, selectedComponentId]) => components.find(a => a.node.id === selectedComponentId) ?? null,
            )
        );
    }

    ngOnInit(): void {
        this.initForm();

        this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((paramMap) => {
            const projectIdParam = paramMap.get('projectId');
            if (projectIdParam) {
                const id = parseInt(projectIdParam, 10);
                if (!isNaN(id)) {
                    this.projectId = id;
                    this.controlStructureBackendService.getByProject(id).subscribe({
                        next: (result) => {
                            this.store.dispatch(ControlStructureActions.loadControlStructureSuccess({
                                nodes: result?.data?.nodes ?? [],
                                links: result?.data?.links ?? [],
                            }));
                        },
                        error: (error) => {
                            this.store.dispatch(ControlStructureActions.loadControlStructureFailure({ error }));
                        },
                    });
                    this.store.dispatch(CastComponentAnalysisActions.loadAnalyses({ projectId: id }));
                }
            }
        });
        this.selectedComponentId$.pipe(takeUntil(this.destroy$)).subscribe((selectedComponentId) => {
            this.selectedComponentId = selectedComponentId;
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    selectComponent(componentId: string): void {
        this.store.dispatch(CastComponentAnalysisActions.selectComponent({ componentId }));
    }

    initForm(): void {
        this.analysisForm = this.fb.group({
            status: [CastAnalysisStatus.OPEN],
            contextualFactors: [''],
            responsibilities: this.fb.array([]),
            contributions: this.fb.array([]),
            processModelFlaws: this.fb.array([]),
        });
    }

    get responsibilities(): FormArray {
        return this.analysisForm.get('responsibilities') as FormArray;
    }

    get contributions(): FormArray {
        return this.analysisForm.get('contributions') as FormArray;
    }

    get processModelFlaws(): FormArray {
        return this.analysisForm.get('processModelFlaws') as FormArray;
    }

    private createResponsibilityGroup(r?: CastResponsibility): FormGroup {
        return this.fb.group({
            id: [r?.id ?? crypto.randomUUID()],
            name: [r?.name ?? '', Validators.required],
            description: [r?.description ?? ''],
        });
    }

    private createFlawGroup(f?: CastFlaw): FormGroup {
        return this.fb.group({
            title: [f?.title ?? '', Validators.required],
            description: [f?.description ?? ''],
        });
    }

    addResponsibility(): void {
        this.responsibilities.push(this.createResponsibilityGroup());
    }

    removeResponsibility(index: number): void {
        this.responsibilities.removeAt(index);
    }

    addContribution(): void {
        this.contributions.push(this.createFlawGroup());
    }

    removeContribution(index: number): void {
        this.contributions.removeAt(index);
    }

    addProcessModelFlaw(): void {
        this.processModelFlaws.push(this.createFlawGroup());
    }

    removeProcessModelFlaw(index: number): void {
        this.processModelFlaws.removeAt(index);
    }

    openEditModal(item: ComponentAnalysisListItem): void {
        this.initForm();

        if (item.analysis) {
            this.analysisForm.patchValue({
                status: item.analysis.status,
                contextualFactors: item.analysis.contextualFactors ?? '',
            });
            (item.analysis.responsibilities ?? []).forEach((a) => {
                this.responsibilities.push(this.createResponsibilityGroup(a));
            });
            (item.analysis.contributions ?? []).forEach((b) => {
                this.contributions.push(this.createFlawGroup(b));
            });
            (item.analysis.processModelFlaws ?? []).forEach((c) => {
                this.processModelFlaws.push(this.createFlawGroup(c));
            });
        }

        this.showEditModal = true;
    }

    closeEditModal(): void {
        this.showEditModal = false;
    }

    saveAnalysis(): void {
        if (this.analysisForm.invalid) {
            this.analysisForm.markAllAsTouched();
            return;
        }

        const formData = this.analysisForm.value;

        this.selectedItem$.pipe(take(1)).subscribe((item) => {
            if (!item) return;

            if (item.analysis) {
                const input: CastComponentAnalysisUpdateInput = {
                    id: item.analysis.id,
                    projectId: this.projectId,
                    status: formData.status,
                    responsibilities: formData.responsibilities,
                    contributions: formData.contributions,
                    processModelFlaws: formData.processModelFlaws,
                    contextualFactors: formData.contextualFactors,
                };
                this.store.dispatch(CastComponentAnalysisActions.updateAnalysis({ input }));
            } else {
                const input: CastComponentAnalysisCreateInput = {
                    projectId: this.projectId,
                    componentId: item.node.id,
                    status: formData.status,
                    responsibilities: formData.responsibilities,
                    contributions: formData.contributions,
                    processModelFlaws: formData.processModelFlaws,
                    contextualFactors: formData.contextualFactors,
                };
                this.store.dispatch(CastComponentAnalysisActions.createAnalysis({ input }));
            }

            this.closeEditModal();
        });
    }
}