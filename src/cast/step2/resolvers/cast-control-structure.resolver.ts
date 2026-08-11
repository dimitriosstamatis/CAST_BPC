import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';
import { CastControlStructureService } from '../services/cast-control-structure.service';
import { CastControlStructureType } from '../dtos/cast-control-structure.dto';
import { CastControlStructureCreateInput, CastControlStructureUpdateInput } from '../dtos/cast-control-structure.input';

@Resolver(() => CastControlStructureType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastControlStructureResolver {
    constructor(private readonly controlStructureService: CastControlStructureService) {}

    @Mutation(() => CastControlStructureType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createOrUpdateCastControlStructure(@Args('input') input: CastControlStructureCreateInput) {
        return this.controlStructureService.createOrUpdate(input);
    }

    @Mutation(() => CastControlStructureType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastControlStructure(@Args('input') input: CastControlStructureUpdateInput) {
        return this.controlStructureService.createOrUpdate(input);
    }

    @Query(() => CastControlStructureType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castControlStructureByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.controlStructureService.findByProject(projectId);
    }

    @Query(() => CastControlStructureType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castControlStructure(
        @Args('id') id: string,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        const structure = await this.controlStructureService.findById(id);
        if (!structure || structure.projectId !== projectId) return null;
        return structure;
    }

    @Mutation(() => CastControlStructureType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastControlStructure(@Args('input') input: CastControlStructureCreateInput) {
        return this.controlStructureService.delete(input);
    }
}
