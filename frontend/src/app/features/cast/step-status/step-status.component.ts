import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CastStep } from '../../../shared/models/cast/cast-overview.model';
import { loadCastProjectOverview, setCastStepDone } from '../overview/store/cast-overview.actions';
import { selectEffectiveStepStatus, EffectiveStepStatus } from '../overview/store/cast-overview.selectors';

@Component({
  selector: 'app-step-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-status.component.html',
  styleUrls: ['./step-status.component.scss'],
})
export class StepStatusComponent implements OnInit {
  @Input({ required: true }) projectId!: number;
  @Input({ required: true }) step!: CastStep;

  private store = inject(Store);
  status$!: Observable<EffectiveStepStatus>;

  ngOnInit(): void {
    this.store.dispatch(loadCastProjectOverview({ projectId: this.projectId }));
    this.status$ = this.store.select(selectEffectiveStepStatus(this.projectId, this.step));
  }

  onToggle(event: Event): void {
    const done = (event.target as HTMLInputElement).checked;
    this.store.dispatch(
      setCastStepDone({ input: { projectId: this.projectId, step: this.step, done } })
    );
  }

  badgeClass(status: EffectiveStepStatus): string {
    return status === 'done' ? 'badge success' : status === 'in-progress' ? 'badge cat' : 'badge';
  }

  badgeLabel(status: EffectiveStepStatus): string {
    return status === 'done' ? 'done' : status === 'in-progress' ? 'in progress' : 'open';
  }
}