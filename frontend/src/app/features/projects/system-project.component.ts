import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SystemService, System } from '../../shared/services/system.service';
import { ProjectService, Project } from '../../shared/services/project.service';
import { UserProjectsService, UserProject } from '../../shared/services/user-projects.service';
import { HttpClientModule } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-system-project',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
    templateUrl: './system-project.component.html',
    styleUrls: ['./system-project.component.scss']
})
export class SystemProjectComponent implements OnInit {
    expandedSystemIds = new Set<number>();
    private initialExpandApplied = false;
    systems: System[] = [];
    projects: UserProject[] = [];

    systemForm!: FormGroup;
    projectForm!: FormGroup;

    showSystemModal = false;
    showProjectModal = false;
    showDeleteModal = false;

    editingSystem: System | null = null;
    editingProject: UserProject | null = null;
    deleteTarget: { type: 'system' | 'project'; id: number; name: string } | null = null;

    showToast = false;
    toastMessage = '';

    loading = false;

    constructor(
        private fb: FormBuilder,
        private systemService: SystemService,
        private projectService: ProjectService,
        private userProjectsService: UserProjectsService
    ) {
        this.systemForm = this.fb.group({
            name: ['', Validators.required],
            description: ['', Validators.required],
            systemBoundary: ['', Validators.required],
            environmentContext: ['']
        });

        this.projectForm = this.fb.group({
            name: ['', Validators.required],
            systemId: ['', Validators.required],
            description: ['', Validators.required]
        });
    }

    ngOnInit(): void {
        this.loadSystems();
        this.loadProjects();
    }

    loadSystems(): void {
        this.loading = true;
        this.systemService.getUserSystems()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (systems: System[]) => {
                    // Show all systems to authenticated users since:
                    // 1. Real access control happens at project level via user_project table
                    // 2. Newly created systems won't have projects yet, so filtering would hide them
                    // 3. Users can only see/access projects they have permissions for anyway
                    this.systems = systems;
                    if (!this.initialExpandApplied && systems.length > 0) {
                        this.expandedSystemIds.add(systems[0].id);
                        this.initialExpandApplied = true;
                    }
                },
                error: (error: any) => {
                    console.error('Error fetching systems:', error);
                    this.showToastMessage('Error loading systems: ' + error.message);
                }
            });
    }

    loadProjects(): void {
        this.loading = true;
        this.userProjectsService.getUserAccessibleProjects()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (projects: UserProject[]) => {
                    this.projects = projects;
                },
                error: (error: any) => {
                    console.error('Error fetching projects:', error);
                    this.showToastMessage('Error loading projects: ' + error.message);
                }
            });
    }

    editSystem(system: System): void {
        this.editingSystem = system;
        this.systemForm.patchValue({
            name: system.name,
            description: system.description,
            systemBoundary: system.systemBoundary,
            environmentContext: system.environmentContext || ''
        });
        this.showSystemModal = true;
    }

    editProject(project: UserProject): void {
        this.editingProject = project;
        this.projectForm.patchValue({
            name: project.name,
            systemId: project.systemId?.toString() || '',
            description: project.description
        });
        this.showProjectModal = true;
    }

    saveSystem(): void {
        if (this.systemForm.invalid) return;

        this.loading = true;
        const formData = this.systemForm.value;

        const operation = this.editingSystem
            ? this.systemService.updateSystem(
                this.editingSystem.id,
                formData.name,
                formData.description,
                formData.systemBoundary,
                formData.environmentContext
            )
            : this.systemService.createSystem(
                formData.name,
                formData.description,
                formData.systemBoundary,
                formData.environmentContext
            );

        operation
            .pipe(finalize(() => {
                this.loading = false;
                this.showSystemModal = false;
                this.editingSystem = null;
                this.systemForm.reset();
            }))
            .subscribe({
                next: () => {
                    setTimeout(() => {
                        this.loadSystems();
                        this.showToastMessage(
                            this.editingSystem ? 'System updated successfully.' : 'System created successfully.'
                        );
                    }, 300);
                },
                error: (error) => {
                    console.error('Error saving system:', error);
                    this.showToastMessage('Error saving system: ' + error.message);
                }
            });
    }

    saveProject(): void {
        if (this.projectForm.invalid) return;

        this.loading = true;
        const formData = this.projectForm.value;

        const operation = this.editingProject
            ? this.projectService.updateProject(
                this.editingProject.id,
                formData.name,
                formData.description,
                parseInt(formData.systemId)
            )
            : this.projectService.createProject(
                formData.name,
                formData.description,
                parseInt(formData.systemId)
            );

        operation
            .pipe(finalize(() => {
                this.loading = false;
                this.showProjectModal = false;
                this.editingProject = null;
                this.projectForm.reset();
            }))
            .subscribe({
                next: () => {
                    this.expandedSystemIds.add(parseInt(formData.systemId));
                    setTimeout(() => {
                        this.loadProjects();
                        this.loadSystems();
                        this.showToastMessage(
                            this.editingProject ? 'Project updated successfully.' : 'Project created successfully.'
                        );
                    }, 300);
                },
                error: (error) => {
                    console.error('Error saving project:', error);
                    this.showToastMessage('Error saving project: ' + error.message);
                }
            });
    }

    /**
     * Opens the confirmation modal for deleting a system.
     */
    deleteSystem(system: System): void {
        this.openDeleteModal('system', system.id, system.name);
    }

    /**
     * Opens the confirmation modal for deleting a project.
     */
    deleteProject(project: UserProject): void {
        this.openDeleteModal('project', project.id, project.name);
    }

    /**
     * Opens the shared delete confirmation modal.
     */
    openDeleteModal(type: 'system' | 'project', id: number, name: string): void {
        this.deleteTarget = { type, id, name };
        this.showDeleteModal = true;
    }

    /**
     * Closes the shared delete confirmation modal.
     */
    cancelDelete(): void {
        this.showDeleteModal = false;
        this.deleteTarget = null;
    }

    /**
     * Confirms deletion for the selected target.
     */
    confirmDelete(): void {
        if (!this.deleteTarget) {
            this.cancelDelete();
            return;
        }

        if (this.deleteTarget.type === 'system') {
            this.deleteSystemById(this.deleteTarget.id);
        } else {
            this.deleteProjectById(this.deleteTarget.id);
        }

        this.cancelDelete();
    }

    /**
     * Executes system deletion after confirmation.
     */
    private deleteSystemById(id: number): void {
        this.loading = true;
        this.systemService.deleteSystem(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: () => {
                    this.loadSystems();
                    this.showToastMessage('System deleted successfully.');
                },
                error: (error) => {
                    console.error('Error deleting system:', error);
                    this.showToastMessage('Error deleting system: ' + error.message);
                }
            });
    }

    /**
     * Executes project deletion after confirmation.
     */
    private deleteProjectById(id: number): void {
        this.loading = true;
        this.projectService.deleteProject(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: () => {
                    this.loadProjects();
                    this.showToastMessage('Project deleted successfully.');
                },
                error: (error) => {
                    console.error('Error deleting project:', error);
                    this.showToastMessage('Error deleting project: ' + error.message);
                }
            });
    }

    getSystemName(systemId: number | undefined): string {
        if (systemId === undefined) {
            return 'No System';
        }
        const system = this.systems.find(s => s.id === systemId);
        return system ? system.name : 'Unknown';
    }

    toggleSystem(systemId: number): void {
        if (this.expandedSystemIds.has(systemId)) {
            this.expandedSystemIds.delete(systemId);
        } else {
            this.expandedSystemIds.add(systemId);
        }
    }

    isSystemExpanded(systemId: number): boolean {
        return this.expandedSystemIds.has(systemId);
    }

    projectsForSystem(systemId: number): UserProject[] {
        return this.projects.filter(p => p.systemId === systemId);
    }

    addProjectForSystem(system: System): void {
        this.editingProject = null;
        this.projectForm.reset();
        this.projectForm.patchValue({ systemId: system.id.toString() });
        this.showProjectModal = true;
    }

    private showToastMessage(message: string): void {
        this.toastMessage = message;
        this.showToast = true;
        setTimeout(() => this.showToast = false, 3000);
    }
}
