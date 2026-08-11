import { Field, InputType, Int } from '@nestjs/graphql';
import { ProjectRole } from './role.enum';

@InputType()
export class ProjectRoleInput {
    @Field(() => Int)
    userId: number;

    @Field(() => Int)
    projectId: number;

    @Field(() => ProjectRole)
    role: ProjectRole;
}
