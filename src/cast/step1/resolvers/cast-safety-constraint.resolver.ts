import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastSafetyConstraintService } from '../services/cast-safety-constraint.service';
import { CastSafetyConstraintType } from '../dtos/cast-safety-constraint.dto';
import { CastSafetyConstraintCreateInput, CastSafetyConstraintUpdateInput } from '../dtos/cast-safety-constraint.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { GlobalRole, ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastSafetyConstraintType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastSafetyConstraintResolver {
    constructor(private readonly service: CastSafetyConstraintService) {}

    @Query(() => [CastSafetyConstraintType])
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async castSafetyConstraints() {
        return this.service.findAll();
    }

    @Query(() => CastSafetyConstraintType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castSafetyConstraint(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.findOne(id, projectId);
    }

    @Query(() => [CastSafetyConstraintType])
    @ProjectRoles(ProjectRole.GUEST)
    async castSafetyConstraintsByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastSafetyConstraintType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastSafetyConstraint(@Args('input') input: CastSafetyConstraintCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastSafetyConstraintType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastSafetyConstraint(@Args('input') input: CastSafetyConstraintUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastSafetyConstraintType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastSafetyConstraint(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}