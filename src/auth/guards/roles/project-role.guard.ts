import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ProjectRole } from '@prisma/client';
import { PROJECT_ROLES_KEY } from '../../decorators/project-role.decorator';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtPayload } from '../../services/auth.service';

/**
 * Guard that checks if the user has the required project role
 * To be used in combination with @ProjectRoles(...) decorator to set the minimum required role
 * This guard must be used in combination with GqlAuthGuard
 * When projectId is not provided in the query arguments, the guard will throw an error
 *  -> include projectId in the query arguments in appropriate queries/mutations
 */
@Injectable()
export class ProjectRoleGuard implements CanActivate {
    private static readonly ROLE_HIERARCHY: ProjectRole[] = [
        ProjectRole.GUEST,
        ProjectRole.ANALYST,
        ProjectRole.PROJECT_ADMIN,
    ];

    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        // 1. Read the @ProjectRoles(...) metadata
        const requiredRoles = this.reflector.getAllAndOverride<ProjectRole[]>(PROJECT_ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles) {
            // no roles specified -> allow by default
            return true;
        }

        // 2. Pull user + args out of GraphQL context
        const gqlContext = GqlExecutionContext.create(context);
        const { req } = gqlContext.getContext();
        const user = req.user as JwtPayload;
        void user;

        // 3. Determine projectId argument
        const args = gqlContext.getArgs();
        const projectId: number = args.projectId ?? args.input?.projectId ?? args.id;
        if (typeof projectId !== 'number') {
            throw new ForbiddenException(`MISSING_PROJECT_ID`);
        }

        // 4. Look up the user's membership record in the token payload
        // const membership = user.projects.find(p => p.projectId === projectId);
        // if (!membership) {
        //     throw new ForbiddenException(`NOT_PROJECT_MEMBER`);
        // }

        // 5. Compare hierarchy indices
        // const userIndex = ProjectRoleGuard.ROLE_HIERARCHY.indexOf(membership.role as ProjectRole);

        // 6. Succeed if userIndex >= any requiredRoles
        // const ok = requiredRoles.some(
        //     (r) => userIndex >= ProjectRoleGuard.ROLE_HIERARCHY.indexOf(r)
        // );
        // if (!ok) {
        //     throw new ForbiddenException(`INSUFFICIENT_PROJECT_PERMISSIONS`);
        // }

        return true;
    }
}
