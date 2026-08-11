import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { API_CONFIG } from './core/config/api.config';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AuthEffects } from './features/auth/store/auth.effects';
import { authReducer } from './features/auth/store/auth.reducer';
import { ControlStructureEffects } from './features/cast/step2/control-structure/store/control-structure.effects';
import { controlStructureReducer } from './features/cast/step2/control-structure/store/control-structure.reducer';
import { ProjectEffects } from './features/projects/store/project.effects';
import { projectReducer } from './features/projects/store/project.reducer';
import { UiEffects } from './features/ui/store/ui.effects';
import { uiReducer } from './features/ui/store/ui.reducer';
import { CastLossEffects } from './features/cast/step1/losses/store/cast-loss.effects';
import { castLossReducer } from './features/cast/step1/losses/store/cast-loss.reducer';
import { CastHazardEffects } from './features/cast/step1/hazards/store/cast-hazard.effects';
import { castHazardReducer } from './features/cast/step1/hazards/store/cast-hazard.reducer';
import { CastSafetyConstraintEffects } from './features/cast/step1/safety-constraints/store/cast-safety-constraint.effects';
import { castSafetyConstraintReducer } from './features/cast/step1/safety-constraints/store/cast-safety-constraint.reducer';
import { CastProximateEventEffects } from './features/cast/step1/proximate-events/store/cast-proximate-event.effects';
import { castProximateEventReducer } from './features/cast/step1/proximate-events/store/cast-proximate-event.reducer';
import { CastComponentAnalysisEffects } from './features/cast/step3/component-analysis/store/cast-component-analysis.effects';
import { castComponentAnalysisReducer } from './features/cast/step3/component-analysis/store/cast-component-analysis.reducer';
import { CastSystemicEffects } from './features/cast/step4/systemic-factors/store/cast-systemic.effects';
import { castSystemicReducer } from './features/cast/step4/systemic-factors/store/cast-systemic.reducer';
import { CastRecommendationEffects } from './features/cast/step5/recommendations/store/cast-recommendation.effects';
import { castRecommendationReducer } from './features/cast/step5/recommendations/store/cast-recommendation.reducer';
import { CastOverviewEffects } from './features/cast/overview/store/cast-overview.effects';
import { castOverviewReducer } from './features/cast/overview/store/cast-overview.reducer';

// Export API_CONFIG for easy access throughout the application
export { API_CONFIG };

export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(routes),
        provideHttpClient(withFetch(), withInterceptors([authInterceptor])),

        provideStore({
            castLosses: castLossReducer,
            castHazards: castHazardReducer,
            castSafetyConstraints: castSafetyConstraintReducer,
            projects: projectReducer,
            controlStructure: controlStructureReducer,
            auth: authReducer,
            ui: uiReducer,
            castProximateEvents: castProximateEventReducer,
            castComponentAnalyses: castComponentAnalysisReducer,
            castSystemic: castSystemicReducer,
            castRecommendations: castRecommendationReducer,
            castOverview: castOverviewReducer,
        }),
        provideEffects([
            CastLossEffects,
            CastHazardEffects,
            CastSafetyConstraintEffects,
            ProjectEffects,
            ControlStructureEffects,
            AuthEffects,
            UiEffects,
            CastProximateEventEffects,
            CastComponentAnalysisEffects,
            CastSystemicEffects,
            CastRecommendationEffects,
            CastOverviewEffects,
        ]),
        provideStoreDevtools({
            maxAge: 25,
            logOnly: !isDevMode(),
        }),
    ],
};
