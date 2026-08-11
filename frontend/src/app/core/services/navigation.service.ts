import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { filter } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class NavigationService {
    private sidebarOpenSubject = new BehaviorSubject<boolean>(false);
    sidebarOpen$ = this.sidebarOpenSubject.asObservable();

    private pageTitleSubject = new BehaviorSubject<string>('STPA Analysis');
    pageTitle$ = this.pageTitleSubject.asObservable();

    constructor(private router: Router) {
        if (this.router) {
            this.router.events.pipe(
                filter(event => event instanceof NavigationEnd)
            ).subscribe(() => {
                this.updatePageTitle();
            });
        }
    }

    toggleSidebar() {
        this.sidebarOpenSubject.next(!this.sidebarOpenSubject.value);
    }

    private updatePageTitle() {
        if (!this.router) return;

        const route = this.router.url;
        const titles: { [key: string]: string } = {
            '/step1/system-project': 'System & Project',
            '/step1/losses': 'Losses',
            '/step1/hazards': 'Hazards',
            '/step2/control-structure': 'Control Structure'
        };

        this.pageTitleSubject.next(titles[route] || 'STPA Analysis');
    }
} 