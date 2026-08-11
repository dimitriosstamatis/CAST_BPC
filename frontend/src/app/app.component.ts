import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { filter, map } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import * as AuthActions from './features/auth/store/auth.actions';
import * as AuthSelectors from './features/auth/store/auth.selectors';
import * as UiSelectors from './features/ui/store/ui.selectors';
import { UserProjectsService, UserProject } from './shared/services/user-projects.service';
import { API_CONFIG } from './core/config/api.config';
import * as UiActions from './features/ui/store/ui.actions';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, FormsModule],
    providers: [Router],
})
export class AppComponent implements OnInit {
    isSidebarOpen = false;
    currentPageTitle = 'CAST Analysis';
    expandedSections = {
        step1: true,
        step2: true,
        step3: true,
        step4: false,
        step5: false
    };

    // Project management
    selectedProjectId: number | null = null;
    userProjects$: Observable<UserProject[]>;
    hasProjects$: Observable<boolean>;
    userProjectsList: UserProject[] = [];

    // Auth observables
    isAuthenticated$: Observable<boolean>;
    userName$: Observable<string | undefined>;
    userEmail$: Observable<string | undefined>;

    // Toast observables
    toast$: Observable<any>;

    // Report generation
    showReportPanel = false;
    reportMode: 'full' | 'modular' = 'full';
    reportSteps = {
        step1: true,
        step2: true,
        step3: true,
        step4: true,
        step5: true,
    };
    reportProjectId: number | null = null;
    reportFileName = '';

    constructor(
        private router: Router,
        private store: Store,
        private userProjectsService: UserProjectsService,
        private http: HttpClient,
    ) {
        this.isAuthenticated$ = this.store.select(AuthSelectors.selectIsAuthenticated);
        this.userName$ = this.store.select(AuthSelectors.selectUserName);
        this.userEmail$ = this.store.select(AuthSelectors.selectUserEmail);
        this.toast$ = this.store.select(UiSelectors.selectToast);
        this.userProjects$ = this.userProjectsService.getUserAccessibleProjects();
        this.hasProjects$ = this.userProjects$.pipe(map((projects) => projects.length > 0));

        if (this.router) {
            this.router.events
                .pipe(filter((event) => event instanceof NavigationEnd))
                .subscribe(() => {
                    this.updatePageTitle();
                    this.updateSelectedProjectFromRoute();

                    // Refresh projects when navigating to ensure hasProjects$ is up to date
                    // This is especially important when coming back from project creation
                    if (this.router.url.includes('/step1/system-project')) {
                        setTimeout(() => this.refreshProjects(), 100);
                    }
                });
        }
    }

    ngOnInit(): void {
        // Check authentication status on app init
        this.store.dispatch(AuthActions.checkAuth());

        // Load user projects and set default
        this.refreshProjects();

        // Set selected project from current route
        this.updateSelectedProjectFromRoute();
    }

    refreshProjects(): void {
        this.userProjects$ = this.userProjectsService.getUserAccessibleProjects();
        this.hasProjects$ = this.userProjects$.pipe(map((projects) => projects.length > 0));

        // showing the user all projects he/she can merge to
        this.userProjects$.subscribe((projects) => {
            const mergeable = projects.filter((p) => p.role !== 'GUEST');
            this.userProjectsList = mergeable;

            if (projects.length > 0 && !this.selectedProjectId) {
                this.selectedProjectId = projects[0].id;
            }
            if (projects.length > 0 && !this.reportProjectId) {
                this.reportProjectId = projects[0].id;
            }
        });
    }

    toggleSidebar() {
        this.isSidebarOpen = !this.isSidebarOpen;
    }

    toggleSection(section: string) {
        this.expandedSections[section as keyof typeof this.expandedSections] =
            !this.expandedSections[section as keyof typeof this.expandedSections];
    }

    logout(): void {
        this.store.dispatch(AuthActions.logout());
    }

    onProjectChange(event: any): void {
        const projectId = parseInt(event.target.value, 10);
        if (projectId && projectId !== this.selectedProjectId) {
            this.selectedProjectId = projectId;

            if (this.router.url.includes('/step2/control-structure')) {
                this.router.navigate(['/', projectId, 'cast', 'step2', 'control-structure']);
            }
            if (this.router.url.includes('/cast/step1/proximate-events')) {
                this.router.navigate(['/', projectId, 'cast', 'step1', 'proximate-events']);
            }

            if (this.router.url.includes('/step4/systemic-factors')) {
                this.router.navigate(['/', projectId, 'cast', 'step4', 'systemic-factors']);
            }
            if (this.router.url.includes('/step5/recommendations')) {
                this.router.navigate(['/', projectId, 'cast', 'step5', 'recommendations']);
            }
        }
    }

    isControlStructurePage(): boolean {
        return this.router.url.includes('/step2/control-structure');
    }

    isProximateEventsPage(): boolean {
        return this.router.url.includes('/cast/step1/proximate-events');
    }

    isComponentAnalysisPage(): boolean {
        return this.router.url.includes('/step3/component-analysis');
    }

    isSystemicFactorsPage(): boolean {
        return this.router.url.includes('/step4/systemic-factors');
    }

    isRecommendationsPage(): boolean {
        return this.router.url.includes('/step5/recommendations');
    }

    toggleReportPanel() {
        this.showReportPanel = !this.showReportPanel;
    }

    private getProjectNameById(id: number | null): string | undefined {
        if (!id) return undefined;
        const match = this.userProjectsList.find((p) => p.id === id);
        return match?.name;
    }

    private buildTimestamp(): string {
        const d = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
        const time = `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
        return `${date}-${time}`;
    }

    getSuggestedReportName(): string {
        const base = this.sanitizeFilename(
            this.getProjectNameById(this.reportProjectId) || 'report',
        );
        return `${base}_report_${this.buildTimestamp()}`;
    }

    private sanitizeFilename(name: string): string {
        return (
            name
                .normalize('NFKD')
                .replace(/[^\w\s.-]/g, '')
                .replace(/\s+/g, '_')
                .replace(/_+/g, '_')
                .replace(/^_+|_+$/g, '')
                .substring(0, 100) || 'report'
        );
    }

    onGenerateReport() {
        const projectId = this.reportProjectId;
        if (!projectId) {
            this.showToast('Select a project to print.', 'error');
            return;
        }

        const body: any = {
            mode: this.reportMode,
        };

        if (this.reportMode === 'modular') {
            const steps: any = {};
            if (this.reportSteps.step1) steps.step1 = [];
            if (this.reportSteps.step2) steps.step2 = [];
            if (this.reportSteps.step3) steps.step3 = [];
            if (this.reportSteps.step4) steps.step4 = [];
            if (this.reportSteps.step5) steps.step5 = [];
            body.selection = { steps };
        }

        this.showToast('Your report is being generated. This may take a little while...', 'info');

        const url = `${API_CONFIG.DOCGEN_BASE.replace(/\/$/, '')}/projects/${projectId}/report`;
        this.http.post(url, body, { responseType: 'blob' }).subscribe({
            next: (blob) => {
                const baseName = this.reportFileName?.trim()
                    ? this.sanitizeFilename(this.reportFileName.trim())
                    : this.getSuggestedReportName();
                const fileName = `${baseName}.pdf`;
                const downloadUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = fileName;
                a.click();
                URL.revokeObjectURL(downloadUrl);
                console.log('Report generated:', { projectId, fileName });
                this.showToast('Report generated successfully.', 'success');
            },
            error: (err) => {
                console.error('Report generation failed:', err);
                this.showToast(`Report generation failed: ${err?.message || err}`, 'error');
            },
        });
    }

    private updateSelectedProjectFromRoute(): void {
        const route = this.router.url;
        const match = route.match(/\/(\d+)\/(?:cast\/)?step\d+\//);
        if (match) {
            const projectId = parseInt(match[1], 10);
            if (projectId && projectId !== this.selectedProjectId) {
                this.selectedProjectId = projectId;
            }
        }
    }

    private showToast(message: string, severity: 'error' | 'success' | 'info') {
        this.store.dispatch(UiActions.showToast({ message, severity }));
    }

    private updatePageTitle() {
        if (!this.router) return;

        const route = this.router.url;
        const titles: { [key: string]: string } = {
            '/': 'Overview',
            '/cast/step1/system-project': 'System & Project',
            '/cast/step1/losses': 'Losses',
            '/cast/step1/hazards': 'Hazards',
            '/cast/step1/safety-constraints': 'Safety Constraints',
        };

        if (route.includes('/step1/proximate-events')) {
            this.currentPageTitle = 'Proximate Events';
        } else if (route.includes('/step2/control-structure')) {
            this.currentPageTitle = 'Control Structure';
        } else if (route.includes('/step3/component-analysis')) {
            this.currentPageTitle = 'Component Analysis';
        } else if (route.includes('/step4/systemic-factors')) {
            this.currentPageTitle = 'Systemic Factors';
        } else if (route.includes('/step5/recommendations')) {
            this.currentPageTitle = 'Recommendations';
        } else {
            this.currentPageTitle = titles[route] || 'CAST Analysis';
        }
    }
}
