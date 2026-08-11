import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastHazardBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field(() => Int)
    projectId: number;

    @Field(() => Int, { nullable: true })
    parentId?: number | null;

    @Field(() => [Int], { nullable: true })
    lossIds: number[];
}

@InputType()
export class CastHazardCreateInput extends CastHazardBaseInput {}

@InputType()
export class CastHazardUpdateInput extends PartialType(CastHazardBaseInput) {
    @Field(() => Int)
    id: number;
}