import { Field, ObjectType, Int } from '@nestjs/graphql';
import { ProjectRole } from 'src/auth/dtos/role.enum';

@ObjectType()
export class ProjectType {
    @Field()
    id: number;

    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;

    @Field(() => Int)
    systemId: number;

    @Field(() => ProjectRole, { nullable: true })
    userRole?: ProjectRole;
}
