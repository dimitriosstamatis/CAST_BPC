import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastRecommendationService } from '../services/cast-recommendation.service';
import { CastRecommendationType } from '../dtos/cast-recommendation.dto';
import { CastRecommendationCreateInput, CastRecommendationUpdateInput } from '../dtos/cast-recommendation.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastRecommendationType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastRecommendationResolver {
    constructor(private readonly service: CastRecommendationService) {}

    @Query(() => [CastRecommendationType])
    @ProjectRoles(ProjectRole.GUEST)
    async castRecommendationsByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastRecommendationType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastRecommendation(@Args('input') input: CastRecommendationCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastRecommendationType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastRecommendation(@Args('input') input: CastRecommendationUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastRecommendationType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastRecommendation(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}