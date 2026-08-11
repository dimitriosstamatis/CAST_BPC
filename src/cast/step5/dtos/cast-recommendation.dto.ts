import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CastSystemicFactorType } from '../../step4/dtos/cast-systemic-category.dto';

@ObjectType()
export class CastRecommendationType {
    @Field(() => Int)
    id: number;

    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field({ nullable: true })
    componentId: string;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;

    @Field(() => Int)
    projectId: number;

    @Field(() => [CastSystemicFactorType], { nullable: true })
    systemicFactors: CastSystemicFactorType[];
}