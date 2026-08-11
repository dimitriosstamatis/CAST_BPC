import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CastProximateEventService } from '../services/cast-proximate-event.service';
import { CastProximateEventType } from '../dtos/cast-proximate-event.dto';
import { CastProximateEventCreateInput, CastProximateEventUpdateInput } from '../dtos/cast-proximate-event.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { ProjectRoleGuard } from 'src/auth/guards/roles/project-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { ProjectRoles } from 'src/auth/decorators/project-role.decorator';
import { GlobalRole, ProjectRole } from 'src/auth/dtos/role.enum';

@Resolver(() => CastProximateEventType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard, ProjectRoleGuard)
export class CastProximateEventResolver {
    constructor(private readonly service: CastProximateEventService) {}

    @Query(() => [CastProximateEventType])
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async castProximateEvents() {
        return this.service.findAll();
    }

    @Query(() => CastProximateEventType, { nullable: true })
    @ProjectRoles(ProjectRole.GUEST)
    async castProximateEvent(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.findOne(id, projectId);
    }

    @Query(() => [CastProximateEventType])
    @ProjectRoles(ProjectRole.GUEST)
    async castProximateEventsByProjectId(@Args('projectId', { type: () => Int }) projectId: number) {
        return this.service.findByProjectId(projectId);
    }

    @Mutation(() => CastProximateEventType)
    @ProjectRoles(ProjectRole.ANALYST)
    async createCastProximateEvent(@Args('input') input: CastProximateEventCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => CastProximateEventType)
    @ProjectRoles(ProjectRole.ANALYST)
    async updateCastProximateEvent(@Args('input') input: CastProximateEventUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => CastProximateEventType)
    @ProjectRoles(ProjectRole.ANALYST)
    async deleteCastProximateEvent(
        @Args('id', { type: () => Int }) id: number,
        @Args('projectId', { type: () => Int }) projectId: number,
    ) {
        return this.service.remove(id, projectId);
    }
}