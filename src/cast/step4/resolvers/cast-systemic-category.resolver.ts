import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastSystemicCategoryService } from '../services/cast-systemic-category.service';
import { CastSystemicCategoryType } from '../dtos/cast-systemic-category.dto';
import { CastSystemicCategoryCreateInput, CastSystemicCategoryUpdateInput } from '../dtos/cast-systemic-category.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastSystemicCategoryType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastSystemicCategoryResolver {
  constructor(private readonly service: CastSystemicCategoryService) {}

  @Query(() => [CastSystemicCategoryType])
  @ProjectRoles(ProjectRole.GUEST)
  async castSystemicCategoriesByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
    return this.service.findByProjectId(projectId);
  }

  @Mutation(() => CastSystemicCategoryType)
  @ProjectRoles(ProjectRole.ANALYST)
  async createCastSystemicCategory(@Args('input') input: CastSystemicCategoryCreateInput) {
    return this.service.create(input);
  }

  @Mutation(() => CastSystemicCategoryType)
  @ProjectRoles(ProjectRole.ANALYST)
  async updateCastSystemicCategory(@Args('input') input: CastSystemicCategoryUpdateInput) {
    return this.service.update(input);
  }

  @Mutation(() => CastSystemicCategoryType)
  @ProjectRoles(ProjectRole.ANALYST)
  async deleteCastSystemicCategory(
    @Args('id', { type: () => Int }) id: number,
    @Args('projectId', { type: () => Int }) projectId: number,
  ) {
    return this.service.remove(id, projectId);
  }
}