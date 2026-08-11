import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CastSafetyConstraintType } from './cast-safety-constraint.dto';
import { CastLossType } from './cast-loss.dto';

@ObjectType()
export class CastHazardType {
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

    @Field(() => [CastLossType], { nullable: true })
    losses: CastLossType[];

    @Field(() => Int, { nullable: true })
    parentId?: number | null;

    @Field(() => CastHazardType, { nullable: true })
    parent?: CastHazardType;

    @Field(() => [CastHazardType], { nullable: true })
    children?: CastHazardType[];

    @Field(() => [CastSafetyConstraintType], { nullable: true })
    safetyConstraints?: CastSafetyConstraintType[];
}