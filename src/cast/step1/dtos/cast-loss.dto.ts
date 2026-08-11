import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CastHazardType } from './cast-hazard.dto';

@ObjectType()
export class CastLossType {
    @Field(() => Int)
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
    projectId: number;

    @Field(() => [CastHazardType], { nullable: true })
    hazards: CastHazardType[];
}