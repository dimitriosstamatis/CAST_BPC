import { SetMetadata } from '@nestjs/common';
import { ProjectRole } from '../dtos/role.enum';

export const PROJECT_ROLES_KEY = 'project_roles';
/**
 * @ProjectRoles() - sets metadata on the resolver to specify which project roles are required
 * for the resolver to be executed
 */
export const ProjectRoles = (...roles: ProjectRole[]) => SetMetadata(PROJECT_ROLES_KEY, roles);
