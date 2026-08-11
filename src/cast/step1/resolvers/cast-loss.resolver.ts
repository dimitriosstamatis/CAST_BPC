import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastLossService } from '../services/cast-loss.service';
import { CastLossType } from '../dtos/cast-loss.dto';
import { CastLossCreateInput, CastLossUpdateInput } from '../dtos/cast-loss.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { GlobalRole, ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastLossType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastLossResolver {
    constructor(private readonly service: CastLossService) {}

    @Query(() => [CastLossType])
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async castLosses() {
        return this.service.findAll();
    }

    @Query(() => CastLossType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castLoss(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.findOne(id, projectId);
    }

    @Query(() => [CastLossType])
    @ProjectRoles(ProjectRole.GUEST)
    async castLossesByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastLossType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastLoss(@Args('input') input: CastLossCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastLossType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastLoss(@Args('input') input: CastLossUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastLossType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastLoss(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}