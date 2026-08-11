import { Resolver, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastSystemicFactorService } from '../services/cast-systemic-factor.service';
import { CastSystemicFactorType } from '../dtos/cast-systemic-category.dto';
import { CastSystemicFactorCreateInput, CastSystemicFactorUpdateInput } from '../dtos/cast-systemic-factor.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastSystemicFactorType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastSystemicFactorResolver {
  constructor(private readonly service: CastSystemicFactorService) {}

  @Mutation(() => CastSystemicFactorType)
  @ProjectRoles(ProjectRole.ANALYST)
  async createCastSystemicFactor(@Args('input') input: CastSystemicFactorCreateInput) {
    return this.service.create(input);
  }

  @Mutation(() => CastSystemicFactorType)
  @ProjectRoles(ProjectRole.ANALYST)
  async updateCastSystemicFactor(@Args('input') input: CastSystemicFactorUpdateInput) {
    return this.service.update(input);
  }

  @Mutation(() => CastSystemicFactorType)
  @ProjectRoles(ProjectRole.ANALYST)
  async deleteCastSystemicFactor(
    @Args('id', { type: () => Int }) id: number,
    @Args('projectId', { type: () => Int }) projectId: number,
  ) {
    void projectId; // Guard liest es aus den Args; Service braucht nur die id
    return this.service.remove(id);
  }
}