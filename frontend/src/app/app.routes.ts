import { Routes } from '@angular/router';
import { SystemProjectComponent } from './features/projects/system-project.component';
import { ControlStructureComponent } from './features/cast/step2/control-structure/control-structure.component';
import { LoginComponent } from './features/auth/components/login/login.component';
import { RegisterComponent } from './features/auth/components/register/register.component';
import { AuthGuard } from './features/auth/guards/auth.guard';
import { CastLossesComponent } from './features/cast/step1/losses/cast-losses.component';
import { CastHazardsComponent } from './features/cast/step1/hazards/cast-hazards.component';
import { CastProximateEventsComponent } from './features/cast/step1/proximate-events/cast-proximate-events.component';
import { CastSafetyConstraintsComponent } from './features/cast/step1/safety-constraints/cast-safety-constraints.component';
import { CastComponentAnalysisComponent } from './features/cast/step3/component-analysis/cast-component-analysis.component';
import { CastSystemicFactorsComponent } from './features/cast/step4/systemic-factors/cast-systemic-factors.component';
import { CastRecommendationsComponent } from './features/cast/step5/recommendations/cast-recommendations.component';
import { CastOverviewComponent } from './features/cast/overview/cast-overview.component';

export const routes: Routes = [
    // Public routes
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },

    // Protected routes
    {
        path: '',
        component: CastOverviewComponent,
        canActivate: [AuthGuard],
    },
    {
        path: 'step1/system-project',
        component: SystemProjectComponent,
        canActivate: [AuthGuard],
    },
    {
        path: 'cast/step1/system-project',
        component: SystemProjectComponent,
        canActivate: [AuthGuard],
    },
    {
        path: 'cast/step1/losses',
        component: CastLossesComponent,
        canActivate: [AuthGuard],
    },
    {
        path: 'cast/step1/hazards',
        component: CastHazardsComponent,
        canActivate: [AuthGuard],
    },
    {
        path: 'cast/step1/safety-constraints',
        component: CastSafetyConstraintsComponent,
        canActivate: [AuthGuard],
    },
    {
        path: ':projectId/cast/step1/proximate-events',
        component: CastProximateEventsComponent,
        canActivate: [AuthGuard],
    },
    {
        path: ':projectId/cast/step2/control-structure',
        component: ControlStructureComponent,
        canActivate: [AuthGuard],
    },
    {
        path: ':projectId/cast/step3/component-analysis',
        component: CastComponentAnalysisComponent,
        canActivate: [AuthGuard],
    },

    {
        path: ':projectId/cast/step4/systemic-factors',
        component: CastSystemicFactorsComponent,
        canActivate: [AuthGuard],
    },
    
    {
        path: ':projectId/cast/step5/recommendations',
        component: CastRecommendationsComponent,
        canActivate: [AuthGuard],
    },

    // Redirect to login for any unknown routes
    { path: '**', redirectTo: 'login' },

];
