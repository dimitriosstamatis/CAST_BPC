import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastOverviewService } from '../services/cast-overview.service';
import { CastProjectOverviewType } from '../dtos/cast-overview.dto';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtPayload } from 'src/auth/services/auth.service';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastProjectOverviewType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastOverviewResolver {
    constructor(private readonly service: CastOverviewService) {}

    @Query(() => [CastProjectOverviewType])
    async castOverview(@CurrentUser() user: JwtPayload) {
        return this.service.getOverviewForUser(user.sub);
    }

    @Query(() => CastProjectOverviewType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castProjectOverview(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.getOverviewForProject(projectId);
    }
}