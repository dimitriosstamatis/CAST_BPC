import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class SystemBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field()
    systemBoundary: string;

    @Field({ nullable: true })
    environmentContext: string;

    @Field(() => Number, { nullable: true })
    projectIds: number[];
}

@InputType()
export class SystemCreateInput extends SystemBaseInput {}

@InputType()
export class SystemUpdateInput extends PartialType(SystemBaseInput) {
    @Field(() => Int)
    id: number;
}
