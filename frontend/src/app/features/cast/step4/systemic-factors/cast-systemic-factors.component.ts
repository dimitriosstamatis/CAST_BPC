import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import {
    CastSystemicCategory,
    CastSystemicFactor,
} from '../../../../shared/models/cast/cast-systemic-factor.model';
import * as SystemicActions from './store/cast-systemic.actions';
import * as SystemicSelectors from './store/cast-systemic.selectors';

import { StepStatusComponent } from '../../step-status/step-status.component';
import { CastStep } from '../../../../shared/models/cast/cast-overview.model';

@Component({
    selector: 'app-cast-systemic-factors',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, StepStatusComponent],
    templateUrl: './cast-systemic-factors.component.html',
    styleUrls: ['./cast-systemic-factors.component.scss'],
})
export class CastSystemicFactorsComponent implements OnInit, OnDestroy {
    categories$: Observable<CastSystemicCategory[]>;
    loading$: Observable<boolean>;

    projectId: number | null = null;
    readonly castStep = CastStep.SYSTEMIC_FACTORS;
    private destroy$ = new Subject<void>();

    categoryForm: FormGroup;
    factorForm: FormGroup;

    showCategoryModal$: Observable<boolean>;
    showFactorModal$: Observable<boolean>;

    editingCategoryId: number | null = null;
    editingFactorId: number | null = null;
    factorTargetCategoryId: number | null = null;

    showToast$: Observable<boolean>;
    toastMessage$: Observable<string>;

    constructor(private store: Store, private route: ActivatedRoute, private fb: FormBuilder) {
        this.categories$ = this.store.select(SystemicSelectors.selectAllCategories);
        this.loading$ = this.store.select(SystemicSelectors.selectLoading);

        this.showCategoryModal$ = this.store.select(SystemicSelectors.selectShowCategoryModal);
        this.showFactorModal$ = this.store.select(SystemicSelectors.selectShowFactorModal);

        this.categoryForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
        });
        this.factorForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
        });

        this.showToast$ = this.store.select(SystemicSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(SystemicSelectors.selectToastMessage);
    }

    ngOnInit(): void {
        this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
            const projectId = Number(params.get('projectId'));
            this.projectId = projectId || null;
            if (this.projectId) {
                this.store.dispatch(SystemicActions.loadSystemicCategories({ projectId: this.projectId }));
            }
        });

    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    // --- Category-Buttons ---
    openAddCategory(): void {
        this.editingCategoryId = null;
        this.categoryForm.reset({ name: '', description: '' });
        this.store.dispatch(SystemicActions.openCategoryModal());
    }

    editCategory(category: CastSystemicCategory): void {
        this.editingCategoryId = category.id;
        this.categoryForm.reset({ name: category.name, description: category.description ?? '' });
        this.store.dispatch(SystemicActions.openEditCategoryModal({ category }));
    }

    deleteCategory(category: CastSystemicCategory): void {
        if (this.projectId == null) return;
        this.store.dispatch(SystemicActions.deleteCategory({ id: category.id, projectId: this.projectId }));
    }

    // --- Factor-Buttons ---
    openAddFactor(categoryId: number): void {
        this.editingFactorId = null;
        this.factorTargetCategoryId = categoryId;
        this.factorForm.reset({ name: '', description: '' });
        this.store.dispatch(SystemicActions.openFactorModal({ categoryId }));
    }

    editFactor(factor: CastSystemicFactor): void {
        this.editingFactorId = factor.id;
        this.factorTargetCategoryId = factor.categoryId;
        this.factorForm.reset({ name: factor.name, description: factor.description ?? '' });
        this.store.dispatch(SystemicActions.openEditFactorModal({ factor, categoryId: factor.categoryId }));
    }

    deleteFactor(factor: CastSystemicFactor): void {
        if (this.projectId == null) return;
        this.store.dispatch(
            SystemicActions.deleteFactor({ id: factor.id, projectId: this.projectId, categoryId: factor.categoryId })
        );
    }

    trackByCategory(_: number, category: CastSystemicCategory): number {
        return category.id;
    }
    trackByFactor(_: number, factor: CastSystemicFactor): number {
        return factor.id;
    }

    saveCategory(): void {
        if (this.categoryForm.invalid || this.projectId == null) return;
        const { name, description } = this.categoryForm.value;

        if (this.editingCategoryId != null) {
            this.store.dispatch(SystemicActions.updateCategory({
                input: { id: this.editingCategoryId, name, description, projectId: this.projectId },
            }));
        } else {
            this.store.dispatch(SystemicActions.createCategory({
                input: { name, description, projectId: this.projectId },
            }));
        }
    }

    saveFactor(): void {
        if (this.factorForm.invalid || this.projectId == null || this.factorTargetCategoryId == null) return;
        const { name, description } = this.factorForm.value;

        if (this.editingFactorId != null) {
            this.store.dispatch(SystemicActions.updateFactor({
                input: { id: this.editingFactorId, name, description, categoryId: this.factorTargetCategoryId, projectId: this.projectId },
            }));
        } else {
            this.store.dispatch(SystemicActions.createFactor({
                input: { name, description, categoryId: this.factorTargetCategoryId, projectId: this.projectId },
            }));
        }
    }

    closeCategoryModal(): void {
        this.store.dispatch(SystemicActions.closeCategoryModal());
    }
    closeFactorModal(): void {
        this.store.dispatch(SystemicActions.closeFactorModal());
    }
}