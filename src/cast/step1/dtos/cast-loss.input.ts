import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastLossBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field(() => Int)
    projectId: number;

    @Field(() => [Int], { nullable: true })
    hazardIds: number[];
}

@InputType()
export class CastLossCreateInput extends CastLossBaseInput {}

@InputType()
export class CastLossUpdateInput extends PartialType(CastLossBaseInput) {
    @Field(() => Int)
    id: number;
}