import { Field, ObjectType, Int } from '@nestjs/graphql';
import { ProjectType } from './project.dto';

@ObjectType()
export class SystemType {
    @Field(() => Int)
    id: number;

    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field()
    systemBoundary: string;

    @Field({ nullable: true })
    environmentContext: string;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;

    @Field(() => [ProjectType], { nullable: true })
    projects: ProjectType[];
}
