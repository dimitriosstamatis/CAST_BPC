import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ProjectService } from '../services/project.service';
import { ProjectType } from '../dtos/project.dto';
import { ProjectCreateInput, ProjectUpdateInput } from '../dtos/project.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { JwtPayload } from 'src/auth/services/auth.service';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole, GlobalRole } from 'src/auth/dtos/role.enum';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';

@Resolver(() => ProjectType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class ProjectResolver {
    constructor(private readonly service: ProjectService) {}

    @Query(() => [ProjectType])
    async projects() {
        return this.service.findAll();
    }

    @Query(() => ProjectType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async project(@Args('id', { type: () => Int }) id: number) {
        return this.service.findOne(id);
    }

    @Query(() => [ProjectType])
    async projectsForSystem(@Args('systemId', { type: () => Int }) systemId: number) {
        return this.service.findBySystemId(systemId);
    }

    @Query(() => [ProjectType])
    async userProjects(@CurrentUser() user: JwtPayload) {
        return this.service.findForUser(user.sub);
    }

    @Mutation(() => ProjectType)
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async createProject(@Args('input') input: ProjectCreateInput, @CurrentUser() user: JwtPayload) {
        return this.service.create(input, user);
    }

    @Mutation(() => ProjectType)
    @ProjectRoles(ProjectRole.PROJECT_ADMIN)
    async updateProject(@Args('input') input: ProjectUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => ProjectType)
    @ProjectRoles(ProjectRole.PROJECT_ADMIN)
    async deleteProject(@Args('id', { type: () => Int }) id: number) {
        return this.service.remove(id);
    }
}
