import { SetMetadata } from '@nestjs/common';
import { GlobalRole } from '../dtos/role.enum';

export const ROLES_KEY = 'roles';
/**
 * @GlobalRoles() - sets metadata on the resolver to specify which global roles are required
 * for the resolver to be executed
 */
export const GlobalRoles = (...roles: GlobalRole[]) => SetMetadata(ROLES_KEY, roles);
