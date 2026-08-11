import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { loadProjects } from '../../projects/store/project.actions';
import { loadCastOverview } from './store/cast-overview.actions';
import {
  selectProjectOverviewRows,
  selectCastOverviewLoading,
  EffectiveStepStatus,
} from './store/cast-overview.selectors';
import { CastStep } from '../../../shared/models/cast/cast-overview.model';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-cast-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cast-overview.component.html',
  styleUrls: ['./cast-overview.component.scss'],
})
export class CastOverviewComponent implements OnInit {
  private store = inject(Store);

  rows$ = this.store.select(selectProjectOverviewRows);
  loading$ = this.store.select(selectCastOverviewLoading);

  private expandedProjects = new Set<number>();

  isProjectOpen(projectId: number): boolean {
    return this.expandedProjects.has(projectId);
  }

  toggleProject(projectId: number): void {
    if (this.expandedProjects.has(projectId)) {
      this.expandedProjects.delete(projectId);
    } else {
      this.expandedProjects.add(projectId);
    }
  }

  readonly stepMeta: Record<CastStep, { num: number; title: string }> = {
    [CastStep.BASIC_INFO]: { num: 1, title: 'Assemble Basic Information' },
    [CastStep.CONTROL_STRUCTURE]: { num: 2, title: 'Model Safety Control Structure' },
    [CastStep.COMPONENT_ANALYSIS]: { num: 3, title: 'Analyze Each Component' },
    [CastStep.SYSTEMIC_FACTORS]: { num: 4, title: 'Identify Control Structure Flaws' },
    [CastStep.RECOMMENDATIONS]: { num: 5, title: 'Create Improvement Program' },
  };

  ngOnInit(): void {
    this.store.dispatch(loadProjects());
    this.store.dispatch(loadCastOverview());
    this.rows$
      .pipe(
        filter((rows) => rows.length > 0),
        take(1),
      )
      .subscribe((rows) => this.expandedProjects.add(rows[0].projectId));
  }

  stepLink(step: CastStep, projectId: number): any[] {
    switch (step) {
      case CastStep.BASIC_INFO:
        return ['/', projectId, 'cast', 'step1', 'proximate-events'];
      case CastStep.CONTROL_STRUCTURE:
        return ['/', projectId, 'cast', 'step2', 'control-structure'];
      case CastStep.COMPONENT_ANALYSIS:
        return ['/', projectId, 'cast', 'step3', 'component-analysis'];
      case CastStep.SYSTEMIC_FACTORS:
        return ['/', projectId, 'cast', 'step4', 'systemic-factors'];
      case CastStep.RECOMMENDATIONS:
        return ['/', projectId, 'cast', 'step5', 'recommendations'];
    }
  }

  badgeClass(status: EffectiveStepStatus): string {
    return status === 'done' ? 'badge success' : status === 'in-progress' ? 'badge cat' : 'badge';
  }

  badgeLabel(status: EffectiveStepStatus): string {
    return status === 'done' ? 'done' : status === 'in-progress' ? 'in progress' : 'open';
  }
}