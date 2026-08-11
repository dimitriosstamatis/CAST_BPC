import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subject, combineLatest} from 'rxjs';
import { takeUntil, map} from 'rxjs/operators';

import { CastProximateEvent, CastTechnicalFailure } from '../../../../shared/models/cast/cast-proximate-event.model';
import * as ProximateEventActions from './store/cast-proximate-event.actions';
import * as ProximateEventSelectors from './store/cast-proximate-event.selectors';

import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CastProximateEventCreateInput, CastProximateEventUpdateInput } from '../../../../shared/models/cast/cast-proximate-event.model';
import { CastSafetyConstraint } from '../../../../shared/models/cast/cast-safety-constraint.model';
import * as SafetyConstraintActions from '../safety-constraints/store/cast-safety-constraint.actions';
import * as SafetyConstraintSelectors from '../safety-constraints/store/cast-safety-constraint.selectors';
import * as ProjectActions from '../../../projects/store/project.actions';
import * as ProjectSelectors from '../../../projects/store/project.selectors';
import { ActivatedRoute } from '@angular/router';

import { StepStatusComponent } from '../../step-status/step-status.component';
import { CastStep } from '../../../../shared/models/cast/cast-overview.model';


@Component({
    selector: 'app-cast-proximate-events',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, StepStatusComponent],
    templateUrl: './cast-proximate-events.component.html',
    styleUrls: ['./cast-proximate-events.component.scss'],
})
export class CastProximateEventsComponent implements OnInit, OnDestroy {
    loading$: Observable<boolean>;

    events: CastProximateEvent[] = [];
    selectedEvent: CastProximateEvent | null = null;
    editingEvent: CastProximateEvent | null = null;
    tfForm!: FormGroup;
    showTfModal = false;
    tfTargetEvent: CastProximateEvent | null = null;
    tfEditing: CastTechnicalFailure | null = null;
    hasValidProject = false;

    projectId: number | null = null;
    readonly castStep = CastStep.BASIC_INFO;

    private destroy$ = new Subject<void>();
    
    eventForm!: FormGroup;
    showAddModal = false;
    availableConstraints$: Observable<CastSafetyConstraint[]>;

    constructor(private store: Store, private fb: FormBuilder, private route: ActivatedRoute) {
        this.loading$ = this.store.select(ProximateEventSelectors.selectProximateEventsLoading);
        this.availableConstraints$ = this.store
            .select(SafetyConstraintSelectors.selectAllCastSafetyConstraints)
            .pipe(map(list => list.filter(c => c.projectId === this.projectId)));
        
    }

    ngOnInit(): void {
        this.initForm();

        this.store.dispatch(ProjectActions.loadProjects());

        combineLatest([
            this.route.paramMap,
            this.store.select(ProjectSelectors.selectAllProjects),
        ])
            .pipe(takeUntil(this.destroy$))
            .subscribe(([params, projects]) => {
                const projectId = Number(params.get('projectId'));
                this.projectId = projectId || null;
                this.hasValidProject = !!projectId && projects.some(p => p.id === projectId);

                if (this.hasValidProject) {
                    this.store.dispatch(ProximateEventActions.loadProximateEventsByProject({ projectId }));
                    this.store.dispatch(SafetyConstraintActions.loadSafetyConstraintsByProject({ projectId }));
                }
            });

        this.store.select(ProximateEventSelectors.selectAllProximateEvents)
            .pipe(takeUntil(this.destroy$))
            .subscribe(events => {
                this.events = events;
                if (!this.selectedEvent && events.length > 0) {
                    this.selectedEvent = events[0];
                } else if (this.selectedEvent) {
                    this.selectedEvent = events.find(e => e.id === this.selectedEvent!.id) ?? null;
                }
            });

    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    selectEvent(event: CastProximateEvent): void {
        this.selectedEvent = event;
    }

    private initForm(): void {
        this.eventForm = this.fb.group({
            name: ['', Validators.required],
            phase: ['', Validators.required],
            type: [null],
            description: [''],
            technicalFailures: this.fb.array([]),
            constraintIds: [[] as number[]],
        });
        this.tfForm = this.fb.group({
            name: ['', Validators.required],
            description: [''],
        });
    }

    get technicalFailures(): FormArray {
        return this.eventForm.get('technicalFailures') as FormArray;
    }

    private newTechnicalFailure(): FormGroup {
        return this.fb.group({
            name: ['', Validators.required],
            description: [''],
        });
    }

    addTechnicalFailure(): void {
        this.technicalFailures.push(this.newTechnicalFailure());
    }

    removeTechnicalFailure(index: number): void {
        this.technicalFailures.removeAt(index);
    }

    openAddModal(): void {
        this.editingEvent = null;
        this.eventForm.reset({ name: '', phase: '', type: null, description: '', constraintIds: [] });
        this.technicalFailures.clear();
        this.showAddModal = true;
    }

    openEditModal(event: CastProximateEvent): void {
        this.editingEvent = event;
        this.eventForm.reset({
            name: event.name,
            phase: event.phase,
            type: event.type ?? null,
            description: event.description ?? '',
            constraintIds: event.violatedConstraints?.map(c => c.id) ?? [],
        });
        this.technicalFailures.clear();
        (event.technicalFailures ?? []).forEach(tf => {
            this.technicalFailures.push(this.fb.group({
                name: [tf.name, Validators.required],
                description: [tf.description ?? ''],
            }));
        });
        this.showAddModal = true;
    }

    deleteEvent(event: CastProximateEvent): void {
        this.store.dispatch(ProximateEventActions.deleteProximateEvent({ id: event.id, projectId: event.projectId }));
        if (this.selectedEvent?.id === event.id) {
            this.selectedEvent = null;
        }
    }

    openTfModal(event: CastProximateEvent): void {
        this.tfTargetEvent = event;
        this.tfForm.reset({ name: '', description: '' });
        this.showTfModal = true;
    }

    openTfEditModal(event: CastProximateEvent, tf: CastTechnicalFailure): void {
        this.tfTargetEvent = event;
        this.tfEditing = tf;
        this.tfForm.reset({ name: tf.name, description: tf.description ?? '' });
        this.showTfModal = true;
    }

    closeTfModal(): void {
        this.showTfModal = false;
        this.tfTargetEvent = null;
        this.tfEditing = null;
    }

    saveTf(): void {
        if (this.tfForm.invalid || !this.tfTargetEvent || this.projectId == null) {
            this.tfForm.markAllAsTouched();
            return;
        }
        const v = this.tfForm.value;
        const current = this.tfTargetEvent.technicalFailures ?? [];

        let technicalFailures;
        if (this.tfEditing) {
            technicalFailures = current.map(tf =>
                tf.id === this.tfEditing!.id
                    ? { name: v.name, description: v.description || undefined }
                    : { name: tf.name, description: tf.description || undefined }
            );
        } else {
            technicalFailures = [
                ...current.map(tf => ({ name: tf.name, description: tf.description || undefined })),
                { name: v.name, description: v.description || undefined },
            ];
        }

        const input: CastProximateEventUpdateInput = {
            id: this.tfTargetEvent.id,
            projectId: this.projectId,
            constraintIds: this.tfTargetEvent.violatedConstraints?.map(c => c.id) ?? [],
            technicalFailures,
        };
        this.store.dispatch(ProximateEventActions.updateProximateEvent({ input }));
        this.closeTfModal();
    }

    deleteTf(event: CastProximateEvent, tf: CastTechnicalFailure): void {
        if (this.projectId == null) return;
        const technicalFailures = (event.technicalFailures ?? [])
            .filter(x => x.id !== tf.id)
            .map(x => ({ name: x.name, description: x.description || undefined }));
        const input: CastProximateEventUpdateInput = {
            id: event.id,
            projectId: this.projectId,
            constraintIds: event.violatedConstraints?.map(c => c.id) ?? [],
            technicalFailures,
        };
        this.store.dispatch(ProximateEventActions.updateProximateEvent({ input }));
    }

    closeAddModal(): void {
        this.showAddModal = false;
    }

    saveEvent(): void {
        if (this.eventForm.invalid || this.projectId == null) {
            this.eventForm.markAllAsTouched();
            return;
        }
        const v = this.eventForm.value;

        if (this.editingEvent) {
            const input: CastProximateEventUpdateInput = {
                id: this.editingEvent.id,
                name: v.name,
                phase: v.phase,
                type: v.type ?? null,
                description: v.description || undefined,
                projectId: this.projectId,
                technicalFailures: v.technicalFailures,
                constraintIds: v.constraintIds,
            };
            this.store.dispatch(ProximateEventActions.updateProximateEvent({ input }));
        } else {
            const input: CastProximateEventCreateInput = {
                name: v.name,
                phase: v.phase,
                type: v.type ?? null,
                description: v.description || undefined,
                projectId: this.projectId,
                technicalFailures: v.technicalFailures,
                constraintIds: v.constraintIds,
            };
            this.store.dispatch(ProximateEventActions.createProximateEvent({ input }));
        }
        this.closeAddModal();
    }

    toggleConstraintId(id: number, event: Event): void {
        const checked = (event.target as HTMLInputElement).checked;
        const current: number[] = this.eventForm.get('constraintIds')?.value ?? [];
        const next = checked ? [...current, id] : current.filter(x => x !== id);
        this.eventForm.get('constraintIds')?.setValue(next);
    }

    isConstraintSelected(id: number): boolean {
        const current: number[] = this.eventForm.get('constraintIds')?.value ?? [];
        return current.includes(id);
    }

}

