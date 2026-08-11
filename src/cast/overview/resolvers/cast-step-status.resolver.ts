import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastStepStatusService } from '../services/cast-step-status.service';
import { CastStepStatusType } from '../dtos/cast-step-status.dto';
import { SetCastStepDoneInput } from '../dtos/cast-step-status.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastStepStatusType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastStepStatusResolver {
    constructor(private readonly service: CastStepStatusService) {}

    @Query(() => [CastStepStatusType])
    @ProjectRoles(ProjectRole.GUEST)
    async castStepStatusesByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastStepStatusType)
    @ProjectRoles(ProjectRole.ANALYST)
    async setCastStepDone(@Args('input') input: SetCastStepDoneInput) {
        return this.service.setDone(input);
    }
}