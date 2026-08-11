import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastHazardService } from '../services/cast-hazard.service';
import { CastHazardType } from '../dtos/cast-hazard.dto';
import { CastHazardCreateInput, CastHazardUpdateInput } from '../dtos/cast-hazard.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { GlobalRole, ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastHazardType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastHazardResolver {
    constructor(private readonly service: CastHazardService) {}

    @Query(() => [CastHazardType])
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async castHazards() {
        return this.service.findAll();
    }

    @Query(() => CastHazardType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castHazard(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.findOne(id, projectId);
    }

    @Query(() => [CastHazardType])
    @ProjectRoles(ProjectRole.GUEST)
    async castHazardsByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastHazardType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastHazard(@Args('input') input: CastHazardCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastHazardType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastHazard(@Args('input') input: CastHazardUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastHazardType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastHazard(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}