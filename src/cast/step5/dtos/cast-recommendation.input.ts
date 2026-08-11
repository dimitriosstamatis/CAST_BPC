import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastRecommendationBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field({ nullable: true })
    componentId: string;

    @Field(() => Int)
    projectId: number;

    @Field(() => [Int], { nullable: true })
    factorIds: number[];
}

@InputType()
export class CastRecommendationCreateInput extends CastRecommendationBaseInput {}

@InputType()
export class CastRecommendationUpdateInput extends PartialType(CastRecommendationBaseInput) {
    @Field(() => Int)
    id: number;
}