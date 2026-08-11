import { Resolver, Query, Args, Int, Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SystemType } from '../dtos/system.dto';
import { SystemService } from '../services/system.service';
import { SystemCreateInput, SystemUpdateInput } from '../dtos/system.input';
import { GqlAuthGuard } from 'src/auth/guards/gql-auth.guard';
import { GlobalRoleGuard } from 'src/auth/guards/roles/global-role.guard';
import { GlobalRoles } from 'src/auth/decorators/global-role.decorator';
import { GlobalRole } from 'src/auth/dtos/role.enum';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtPayload } from 'src/auth/services/auth.service';

@Resolver(() => SystemType)
@UseGuards(GqlAuthGuard, GlobalRoleGuard)
export class SystemResolver {
    constructor(private readonly service: SystemService) {}

    @Query(() => [SystemType])
    async systems() {
        return this.service.findAll();
    }

    @Query(() => [SystemType])
    async userSystems(@CurrentUser() user: JwtPayload) {
        return this.service.findForUser(user.sub);
    }

    @Query(() => SystemType, { nullable: true })
    async system(@Args('id', { type: () => Int }) id: number) {
        return this.service.findOne(id);
    }

    @Mutation(() => SystemType)
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async createSystem(@Args('input') input: SystemCreateInput) {
        return this.service.create(input);
    }

    @Mutation(() => SystemType)
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async updateSystem(@Args('input') input: SystemUpdateInput) {
        return this.service.update(input);
    }

    @Mutation(() => SystemType)
    @GlobalRoles(GlobalRole.SYSTEM_ADMIN)
    async deleteSystem(@Args('id', { type: () => Int }) id: number) {
        return this.service.remove(id);
    }
}
