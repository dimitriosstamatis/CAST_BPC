import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
    ContextRule,
    ContextRuleCreateInput,
    ContextRuleType,
    ModelVariableSummary,
    UcaCategory,
} from '../../../../../../shared/models/context-rule.model';
import { ControlActionBackendService } from '../../services/control-action.service';
import { ContextRuleService } from '../../services/context-rule.service';
import { CastControlStructureBackendService } from '../../services/cast-control-structure-backend.service';
import { ModelVariableService } from '../../services/model-variable.service';

type ControllerSummary = {
    id: number;
    frontendId?: string;
    name: string;
    componentType: string;
};

type ControlActionSummary = {
    id: number;
    name: string;
    description?: string;
    sourceId?: number;
    targetId?: number;
};

type RuleConditionDraft = {
    modelVariableId: number | null;
    value: string | null;
};

type UcaTypeOption = {
    value: UcaCategory;
    label: string;
};

@Component({
    selector: 'app-context-rules-panel',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './context-rules-panel.component.html',
    styleUrls: ['./context-rules-panel.component.scss'],
})
export class ContextRulesPanelComponent implements OnChanges, OnDestroy {
    @Input() projectId: number | null = null;
    @Input() selectedControllerFrontendId: string | null = null;
    @Input() selectedControllerName: string | null = null;

    controllers: ControllerSummary[] = [];
    controlActions: ControlActionSummary[] = [];
    modelVariables: ModelVariableSummary[] = [];
    rules: ContextRule[] = [];

    selectedControllerId: number | null = null;
    selectedControlActionId: number | null = null;
    selectedRuleType: ContextRuleType = 'SAFE';
    selectedUcaType: UcaCategory | null = null;

    conditions: RuleConditionDraft[] = [{ modelVariableId: null, value: null }];

    isLoading = false;
    isLoadingRules = false;
    isSubmitting = false;
    errorMessage: string | null = null;
    pendingDeleteRuleId: number | null = null;

    private readonly destroy$ = new Subject<void>();

    readonly ucaTypeOptions: UcaTypeOption[] = [
        { value: 'NOT_PROVIDED', label: 'Not Provided' },
        { value: 'PROVIDED', label: 'Provided Incorrectly' },
        { value: 'TEOTL', label: 'Provided Wrong Timing' },
        { value: 'STSOATL', label: 'Stopped Too Soon' },
    ];

    constructor(
        private readonly controlStructureService: CastControlStructureBackendService,
        private readonly controlActionService: ControlActionBackendService,
        private readonly modelVariableService: ModelVariableService,
        private readonly contextRuleService: ContextRuleService,
    ) {}

    /**
     * Reloads data when the project changes.
     */
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['projectId']) {
            this.loadProjectData();
            return;
        }

        if (changes['selectedControllerFrontendId']) {
            this.syncSelectedController();
        }
    }

    /**
     * Cleans up subscriptions.
     */
    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    /**
     * Returns control actions filtered by the selected controller.
     */
    get filteredControlActions(): ControlActionSummary[] {
        if (!this.selectedControllerId) {
            return [];
        }
        return this.controlActions.filter((action) => action.sourceId === this.selectedControllerId);
    }

    /**
     * Loads controllers and control actions for the current project.
     */
    private loadProjectData(): void {
        if (!this.projectId) {
            return;
        }

        this.isLoading = true;
        this.errorMessage = null;

        forkJoin({
            controllers: this.controlStructureService.getSystemComponentsByProject(this.projectId),
            controlActions: this.controlActionService.getControlActionsByProject(this.projectId),
        })
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ controllers, controlActions }) => {
                    const controllerList = (controllers as ControllerSummary[]) || [];
                    const actionList = (controlActions as ControlActionSummary[]) || [];

                    this.controllers = controllerList
                        .filter((component) => component.componentType === 'CONTROLLER')
                        .map((component) => ({
                            ...component,
                            id: Number(component.id),
                        }));
                    this.controlActions = actionList.map((action) => ({
                        ...action,
                        id: Number(action.id),
                        sourceId:
                            action.sourceId !== undefined && action.sourceId !== null
                                ? Number(action.sourceId)
                                : undefined,
                        targetId:
                            action.targetId !== undefined && action.targetId !== null
                                ? Number(action.targetId)
                                : undefined,
                    }));
                    this.resetSelections();
                    this.syncSelectedController();
                    this.isLoading = false;
                },
                error: (error: Error) => {
                    this.errorMessage = error.message;
                    this.isLoading = false;
                },
            });
    }

    /**
     * Handles control action selection changes.
     */
    onControlActionChange(controlActionId: number | null): void {
        this.errorMessage = null;
        this.selectedControlActionId = controlActionId;
        this.rules = [];
        this.modelVariables = [];
        this.resetConditions();

        if (!controlActionId || !this.projectId) {
            return;
        }

        this.loadModelVariables(controlActionId);
        this.loadRules(controlActionId);
    }

    /**
     * Adds a new empty condition row.
     */
    addCondition(): void {
        this.conditions = [...this.conditions, { modelVariableId: null, value: null }];
    }

    /**
     * Removes a condition row by index.
     */
    removeCondition(index: number): void {
        this.conditions = this.conditions.filter((_, conditionIndex) => conditionIndex !== index);
    }

    /**
     * Updates a condition when its variable changes.
     */
    onConditionVariableChange(condition: RuleConditionDraft, variableId: number | null): void {
        condition.modelVariableId = variableId;
        condition.value = null;
    }

    /**
     * Updates the selected rule type.
     */
    onRuleTypeChange(ruleType: ContextRuleType): void {
        this.selectedRuleType = ruleType;
        if (ruleType === 'SAFE') {
            this.selectedUcaType = null;
        }
    }

    /**
     * Submits a new context rule.
     */
    createRule(): void {
        if (!this.projectId || !this.selectedControlActionId || this.isSubmitting) {
            return;
        }

        const conditions = this.buildConditionInputs();
        if (!conditions.length) {
            this.errorMessage = 'Add at least one complete condition before saving.';
            return;
        }

        if (this.selectedRuleType === 'HAZARDOUS' && !this.selectedUcaType) {
            this.errorMessage = 'Select a UCA type for hazardous rules.';
            return;
        }

        const input: ContextRuleCreateInput = {
            ruleType: this.selectedRuleType,
            ucaType: this.selectedRuleType === 'HAZARDOUS' ? this.selectedUcaType : null,
            controlActionId: this.selectedControlActionId,
            conditions,
            projectId: this.projectId,
        };

        this.isSubmitting = true;
        this.errorMessage = null;

        this.contextRuleService
            .createContextRule(input)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (rule) => {
                    this.rules = [rule, ...this.rules];
                    this.resetConditions();
                    this.isSubmitting = false;
                },
                error: (error: Error) => {
                    this.errorMessage = error.message;
                    this.isSubmitting = false;
                },
            });
    }

    /**
     * Prepares a rule for deletion confirmation.
     */
    promptDelete(ruleId: number): void {
        this.pendingDeleteRuleId = ruleId;
    }

    /**
     * Cancels the delete confirmation state.
     */
    cancelDelete(): void {
        this.pendingDeleteRuleId = null;
    }

    /**
     * Deletes a rule after confirmation.
     */
    confirmDelete(ruleId: number): void {
        if (!this.projectId) {
            return;
        }

        this.contextRuleService
            .deleteContextRule(ruleId, this.projectId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.rules = this.rules.filter((rule) => rule.id !== ruleId);
                    this.pendingDeleteRuleId = null;
                },
                error: (error: Error) => {
                    this.errorMessage = error.message;
                    this.pendingDeleteRuleId = null;
                },
            });
    }

    /**
     * Returns options for a given model variable selection.
     */
    getVariableOptions(variableId: number | null): string[] {
        const variable = this.modelVariables.find((item) => item.id === variableId);
        if (!variable) {
            return [];
        }
        return variable.possibleValues?.length ? variable.possibleValues : variable.possibleRanges || [];
    }

    /**
     * Returns a user-facing label for the UCA type.
     */
    getUcaTypeLabel(type: UcaCategory | null | undefined): string {
        const option = this.ucaTypeOptions.find((ucaType) => ucaType.value === type);
        return option ? option.label : 'UCA';
    }

    /**
     * Resolves a model variable name by ID.
     */
    getVariableName(variableId: number): string {
        return this.modelVariables.find((variable) => variable.id === variableId)?.name || `Var ${variableId}`;
    }

    /**
     * Tracks list items by index.
     */
    trackByIndex(index: number): number {
        return index;
    }

    /**
     * Determines whether rule submission is allowed.
     */
    isSubmitDisabled(): boolean {
        if (!this.projectId || !this.selectedControlActionId) {
            return true;
        }

        if (this.selectedRuleType === 'HAZARDOUS' && !this.selectedUcaType) {
            return true;
        }

        const conditions = this.buildConditionInputs();
        if (conditions.length === 0) {
            return true;
        }

        const variableIds = new Set<number>();
        for (const condition of conditions) {
            if (variableIds.has(condition.modelVariableId)) {
                return true;
            }
            variableIds.add(condition.modelVariableId);
        }

        return this.isSubmitting;
    }

    /**
     * Loads rule data for the selected control action.
     */
    private loadRules(controlActionId: number): void {
        if (!this.projectId) {
            return;
        }

        this.isLoadingRules = true;
        this.contextRuleService
            .getContextRulesByControlAction(controlActionId, this.projectId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (rules) => {
                    this.rules = rules;
                    this.isLoadingRules = false;
                },
                error: (error: Error) => {
                    this.errorMessage = error.message;
                    this.isLoadingRules = false;
                },
            });
    }

    /**
     * Loads model variables for the selected control action.
     */
    private loadModelVariables(controlActionId: number): void {
        if (!this.projectId) {
            return;
        }

        this.modelVariableService
            .getModelVariablesByControlAction(controlActionId, this.projectId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (variables) => {
                    this.modelVariables = variables;
                },
                error: (error: Error) => {
                    this.errorMessage = error.message;
                },
            });
    }

    /**
     * Resets selection-dependent state.
     */
    private resetSelections(): void {
        this.selectedControllerId = null;
        this.selectedControlActionId = null;
        this.rules = [];
        this.modelVariables = [];
        this.resetConditions();
    }

    /**
     * Resets the rule condition draft list.
     */
    private resetConditions(): void {
        this.conditions = [{ modelVariableId: null, value: null }];
        this.selectedRuleType = 'SAFE';
        this.selectedUcaType = null;
    }

    /**
     * Syncs the selected controller input to backend IDs and resets dependent state.
     */
    private syncSelectedController(): void {
        this.errorMessage = null;
        if (!this.selectedControllerFrontendId) {
            this.resetSelections();
            return;
        }

        const matchingController = this.controllers.find(
            (controller) => controller.frontendId === this.selectedControllerFrontendId,
        );

        this.selectedControllerId = matchingController ? matchingController.id : null;
        this.selectedControlActionId = null;
        this.rules = [];
        this.modelVariables = [];
        this.resetConditions();
    }

    /**
     * Converts draft conditions into a validated input list.
     */
    private buildConditionInputs(): ContextRuleCreateInput['conditions'] {
        if (!this.projectId) {
            return [];
        }

        return this.conditions
            .filter((condition) => condition.modelVariableId !== null && condition.value)
            .map((condition) => ({
                modelVariableId: condition.modelVariableId as number,
                value: condition.value as string,
                projectId: this.projectId as number,
            }));
    }
}
