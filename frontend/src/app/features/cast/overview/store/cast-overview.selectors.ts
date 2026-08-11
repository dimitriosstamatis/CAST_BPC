import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastOverviewState, selectEntities as selectOverviewEntities } from './cast-overview.reducer';
import { selectAllProjects } from '../../../projects/store/project.selectors';
import { CastStep, CastStepSummary } from '../../../../shared/models/cast/cast-overview.model';

export type EffectiveStepStatus = 'open' | 'in-progress' | 'done';

export interface OverviewStepRow {
  step: CastStep;
  status: EffectiveStepStatus;
}

export interface ProjectOverviewRow {
  projectId: number;
  name: string;
  steps: OverviewStepRow[];
  doneCount: number;
  totalSteps: number;
  overallStatus: EffectiveStepStatus;
}

export const selectCastOverviewState =
  createFeatureSelector<CastOverviewState>('castOverview');

export const selectCastOverviewLoading = createSelector(
  selectCastOverviewState,
  (state) => state.loading
);


const effectiveStatus = (summary: CastStepSummary): EffectiveStepStatus =>
  summary.done ? 'done' : summary.hasData ? 'in-progress' : 'open';

const selectOverviewByProjectId = createSelector(
  selectCastOverviewState,
  selectOverviewEntities
);

export const selectProjectOverviewRows = createSelector(
  selectAllProjects,
  selectOverviewByProjectId,
  (projects, overviewByProjectId): ProjectOverviewRow[] =>
    projects.map((project) => {
      const overview = overviewByProjectId[project.id];
      const steps: OverviewStepRow[] = (overview?.steps ?? []).map((s) => ({
        step: s.step,
        status: effectiveStatus(s),
      }));
      const doneCount = steps.filter((s) => s.status === 'done').length;
      const anyStarted = steps.some((s) => s.status !== 'open');
      const allDone = steps.length > 0 && doneCount === steps.length;
      return {
        projectId: project.id,
        name: project.name,
        steps,
        doneCount,
        totalSteps: steps.length,
        overallStatus: allDone ? 'done' : anyStarted ? 'in-progress' : 'open',
      };
    })
);

export const selectEffectiveStepStatus = (projectId: number, step: CastStep) =>
  createSelector(selectOverviewByProjectId, (byId): EffectiveStepStatus => {
    const summary = byId[projectId]?.steps.find((s) => s.step === step);
    return summary ? effectiveStatus(summary) : 'open';
  });