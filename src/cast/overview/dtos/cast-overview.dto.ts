import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CastStep } from '@prisma/client';

@ObjectType()
export class CastStepSummaryType {
    @Field(() => CastStep)
    step: CastStep;

    @Field()
    done: boolean;

    @Field()
    hasData: boolean;
}

@ObjectType()
export class CastProjectOverviewType {
    @Field(() => Int)
    projectId: number;

    @Field(() => [CastStepSummaryType])
    steps: CastStepSummaryType[];
}