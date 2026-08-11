import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';
import { CastComponentAnalysisService } from '../services/cast-component-analysis.service';
import { CastComponentAnalysisType } from '../dtos/cast-component-analysis.dto';
import {
    CastComponentAnalysisCreateInput,
    CastComponentAnalysisUpdateInput,
} from '../dtos/cast-component-analysis.input';

@Resolver(() => CastComponentAnalysisType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastComponentAnalysisResolver {
    constructor(private readonly service: CastComponentAnalysisService) {}

    @Query(() => [CastComponentAnalysisType])
    @ProjectRoles(ProjectRole.GUEST)
    async castComponentAnalysesByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Query(() => CastComponentAnalysisType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castComponentAnalysis(
        @Args('id') id: string,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.findOne(id, projectId);
    }

    @Query(() => CastComponentAnalysisType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castComponentAnalysisByComponent(
        @Args('projectId', { type: () => Int }) projectId: number,
        @Args('componentId') componentId: string,
    ) {
        return this.service.findByProjectAndComponent(projectId, componentId);
    }

    @Mutation(() => CastComponentAnalysisType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastComponentAnalysis(@Args('input') input: CastComponentAnalysisCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastComponentAnalysisType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastComponentAnalysis(@Args('input') input: CastComponentAnalysisUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastComponentAnalysisType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastComponentAnalysis(
        @Args('id') id: string,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}
