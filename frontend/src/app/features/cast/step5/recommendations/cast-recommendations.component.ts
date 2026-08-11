import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { CastRecommendation } from '../../../../shared/models/cast/cast-recommendation.model';
import { CastSystemicCategory } from '../../../../shared/models/cast/cast-systemic-factor.model';
import { CastControlStructureBackendService } from '../../step2/control-structure/services/cast-control-structure-backend.service';
import * as RecommendationActions from './store/cast-recommendation.actions';
import * as RecommendationSelectors from './store/cast-recommendation.selectors';
import { RecommendationGroup } from './store/cast-recommendation.selectors';
import * as SystemicActions from '../../step4/systemic-factors/store/cast-systemic.actions';
import * as SystemicSelectors from '../../step4/systemic-factors/store/cast-systemic.selectors';

import { StepStatusComponent } from '../../step-status/step-status.component';
import { CastStep } from '../../../../shared/models/cast/cast-overview.model';

@Component({
    selector: 'app-cast-recommendations',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, StepStatusComponent],
    templateUrl: './cast-recommendations.component.html',
    styleUrls: ['./cast-recommendations.component.scss'],
})
export class CastRecommendationsComponent implements OnInit, OnDestroy {
    groups$: Observable<RecommendationGroup[]>;
    count$: Observable<number>;
    categories$: Observable<CastSystemicCategory[]>;
    showModal$: Observable<boolean>;
    showToast$: Observable<boolean>;
    toastMessage$: Observable<string>;

    projectId: number | null = null;
    readonly castStep = CastStep.RECOMMENDATIONS;
    private destroy$ = new Subject<void>();

    form: FormGroup;
    editingId: number | null = null;
    selectedFactorIds = new Set<number>();

    components: { id: string; name: string }[] = [];
    private componentNames = new Map<string, string>();

    constructor(
        private store: Store,
        private route: ActivatedRoute,
        private fb: FormBuilder,
        private controlStructureService: CastControlStructureBackendService,
    ) {
        this.groups$ = this.store.select(RecommendationSelectors.selectGroupedRecommendations).pipe(
            map((groups) => [...groups].sort((a, b) => {
                if (a.componentId === null) return 1;
                if (b.componentId === null) return -1;
                return this.componentName(a.componentId).localeCompare(this.componentName(b.componentId));
            }))
        );
        this.count$ = this.store.select(RecommendationSelectors.selectAllRecommendations).pipe(map((r) => r.length));
        this.categories$ = this.store.select(SystemicSelectors.selectAllCategories);
        this.showModal$ = this.store.select(RecommendationSelectors.selectShowModal);
        this.showToast$ = this.store.select(RecommendationSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(RecommendationSelectors.selectToastMessage);

        this.form = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            componentId: [''],
        });
    }

    ngOnInit(): void {
        this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
            const projectId = Number(params.get('projectId'));
            this.projectId = projectId || null;
            if (this.projectId) {
                this.store.dispatch(RecommendationActions.loadRecommendations({ projectId: this.projectId }));
                this.store.dispatch(SystemicActions.loadSystemicCategories({ projectId: this.projectId }));
                this.loadComponents(this.projectId);
            }
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private loadComponents(projectId: number): void {
        this.controlStructureService
            .getByProject(projectId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((cs) => {
                const nodes = cs?.data?.nodes ?? [];
                this.components = nodes.map((n: any) => ({ id: n.id, name: n.name }));
                this.componentNames = new Map(this.components.map((c) => [c.id, c.name]));
            });
    }

    componentName(componentId: string | null): string {
        if (componentId === null) return 'General';
        return this.componentNames.get(componentId) ?? componentId;
    }

    // --- Buttons ---
    openAdd(): void {
        this.editingId = null;
        this.selectedFactorIds = new Set<number>();
        this.form.reset({ name: '', description: '', componentId: '' });
        this.store.dispatch(RecommendationActions.openRecommendationModal());
    }

    edit(rec: CastRecommendation): void {
        this.editingId = rec.id;
        this.selectedFactorIds = new Set((rec.systemicFactors ?? []).map((f) => f.id));
        this.form.reset({
            name: rec.name,
            description: rec.description ?? '',
            componentId: rec.componentId ?? '',
        });
        this.store.dispatch(RecommendationActions.openEditRecommendationModal({ recommendation: rec }));
    }

    delete(rec: CastRecommendation): void {
        if (this.projectId == null) return;
        this.store.dispatch(RecommendationActions.deleteRecommendation({ id: rec.id, projectId: this.projectId }));
    }

    // --- Factor-Checkboxen ---
    toggleFactor(id: number): void {
        if (this.selectedFactorIds.has(id)) {
            this.selectedFactorIds.delete(id);
        } else {
            this.selectedFactorIds.add(id);
        }
    }

    isFactorSelected(id: number): boolean {
        return this.selectedFactorIds.has(id);
    }

    save(): void {
        if (this.form.invalid || this.projectId == null) return;
        const { name, description, componentId } = this.form.value;
        const normalizedComponentId = componentId || null;   // '' -> null
        const factorIds = [...this.selectedFactorIds];

        if (this.editingId != null) {
            this.store.dispatch(RecommendationActions.updateRecommendation({
                input: { id: this.editingId, name, description, componentId: normalizedComponentId, projectId: this.projectId, factorIds },
            }));
        } else {
            this.store.dispatch(RecommendationActions.createRecommendation({
                input: { name, description, componentId: normalizedComponentId, projectId: this.projectId, factorIds },
            }));
        }
    }

    closeModal(): void {
        this.store.dispatch(RecommendationActions.closeRecommendationModal());
    }

    trackByGroup(_: number, group: RecommendationGroup): string | null {
        return group.componentId;
    }
    trackByRec(_: number, rec: CastRecommendation): number {
        return rec.id;
    }
}