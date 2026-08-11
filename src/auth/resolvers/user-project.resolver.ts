import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { UserProjectService } from '../services/user-project.service';
import { ProjectRoleInput } from '../dtos/project-role.input';
import { ProjectRoles } from '../decorators/project-role.decorator';
import { ProjectRole } from '../dtos/role.enum';
import { UseGuards } from '@nestjs/common';
import { ProjectRoleGuard } from '../guards/roles/project-role.guard';
import { GqlAuthGuard } from '../guards/gql-auth.guard';

@Resolver()
@UseGuards(GqlAuthGuard, ProjectRoleGuard)
export class UserProjectResolver {
    constructor(private readonly userProjectService: UserProjectService) {}

    @Mutation(() => Boolean)
    @ProjectRoles(ProjectRole.PROJECT_ADMIN)
    async assignProjectRole(@Args('input') input: ProjectRoleInput) {
        await this.userProjectService.upsert(input.userId, input.projectId, input.role);
        return true;
    }

    @Mutation(() => Boolean)
    @ProjectRoles(ProjectRole.PROJECT_ADMIN)
    async removeProjectRole(@Args('input') input: ProjectRoleInput) {
        await this.userProjectService.remove(input.userId, input.projectId);
        return true;
    }
}
