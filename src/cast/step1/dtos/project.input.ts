import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class ProjectBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field(() => Int)
    systemId: number;
}

@InputType()
export class ProjectCreateInput extends ProjectBaseInput {}

@InputType()
export class ProjectUpdateInput extends PartialType(ProjectBaseInput) {
    @Field(() => Int)
    projectId: number;
}
