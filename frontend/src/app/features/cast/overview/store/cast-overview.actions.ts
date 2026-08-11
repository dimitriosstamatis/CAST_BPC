import { createAction, props } from '@ngrx/store';
import { CastProjectOverview, CastStep, SetCastStepDoneInput } from '../../../../shared/models/cast/cast-overview.model';

export const loadCastOverview = createAction('[Cast Overview] Load');

export const loadCastOverviewSuccess = createAction(
  '[Cast Overview] Load Success',
  props<{ overview: CastProjectOverview[] }>()
);

export const loadCastOverviewFailure = createAction(
  '[Cast Overview] Load Failure',
  props<{ error: any }>()
);

export const loadCastProjectOverview = createAction(
  '[Cast Overview] Load Project',
  props<{ projectId: number }>()
);
export const loadCastProjectOverviewSuccess = createAction(
  '[Cast Overview] Load Project Success',
  props<{ overview: CastProjectOverview }>()
);
export const loadCastProjectOverviewFailure = createAction(
  '[Cast Overview] Load Project Failure',
  props<{ error: any }>()
);

export const setCastStepDone = createAction(
  '[Cast Overview] Set Step Done',
  props<{ input: SetCastStepDoneInput }>()
);
export const setCastStepDoneSuccess = createAction(
  '[Cast Overview] Set Step Done Success',
  props<{ projectId: number; step: CastStep; done: boolean }>()
);
export const setCastStepDoneFailure = createAction(
  '[Cast Overview] Set Step Done Failure',
  props<{ error: any }>()
);