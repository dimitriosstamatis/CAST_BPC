import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GlobalRole } from '../../dtos/role.enum';
import { ROLES_KEY } from '../../decorators/global-role.decorator';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtPayload } from '../../services/auth.service';

/**
 * Guard that checks if the user has the required global role
 * To be used in combination with @GlobalRoles(...) decorator to set the minimum required role
 * This guard must be used in combination with GqlAuthGuard
 */
@Injectable()
export class GlobalRoleGuard implements CanActivate {
    private static readonly ROLE_HIERARCHY: GlobalRole[] = [GlobalRole.DEFAULT, GlobalRole.SYSTEM_ADMIN];

    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        // 1. Read required roles from metadata
        const requiredRoles = this.reflector.getAllAndOverride<GlobalRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles) {
            // no global roles required
            return true;
        }

        // 2. Extract user from GraphQL context
        const gqlContext = GqlExecutionContext.create(context);
        const user = gqlContext.getContext().req.user as JwtPayload;
        if (!user) {
            throw new ForbiddenException(`USER_NOT_FOUND_IN_CONTEXT`);
        }

        // 3. Determine user's rank
        const userRank = GlobalRoleGuard.ROLE_HIERARCHY.indexOf(user.globalRole as GlobalRole);
        if (userRank === -1) {
            throw new ForbiddenException(`INVALID_GLOBAL_ROLE: ${user.globalRole}`);
        }

        // 4. Check if user has required role
        for (const role of requiredRoles) {
            const requiredRank = GlobalRoleGuard.ROLE_HIERARCHY.indexOf(role);
            if (userRank >= requiredRank) {
                return true;
            }
        }

        throw new ForbiddenException(`INSUFFICIENT_SYSTEM_PERMISSIONS`);
    }
}
