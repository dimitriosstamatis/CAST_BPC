import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { UserProjectsService } from './shared/services/user-projects.service';
import { of } from 'rxjs';

describe('AppComponent', () => {
  let mockStore: jasmine.SpyObj<Store>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockUserProjectsService: jasmine.SpyObj<UserProjectsService>;

  beforeEach(async () => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const userProjectsServiceSpy = jasmine.createSpyObj('UserProjectsService', ['getUserAccessibleProjects', 'hasProjectAccess']);

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: Store, useValue: storeSpy },
        { provide: Router, useValue: routerSpy },
        { provide: UserProjectsService, useValue: userProjectsServiceSpy }
      ]
    }).compileComponents();

    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    mockUserProjectsService = TestBed.inject(UserProjectsService) as jasmine.SpyObj<UserProjectsService>;

    // Setup default mock returns
    mockStore.select.and.returnValue(of(false));
    mockUserProjectsService.getUserAccessibleProjects.and.returnValue(of([]));
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should have default currentPageTitle', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.currentPageTitle).toEqual('STPA Analysis');
  });

  it('should initialize with sidebar closed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.isSidebarOpen).toBe(false);
  });
});
