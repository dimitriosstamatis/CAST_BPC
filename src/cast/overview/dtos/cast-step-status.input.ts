import { InputType, Field, Int } from '@nestjs/graphql';
import { CastStep } from '@prisma/client';

@InputType()
export class SetCastStepDoneInput {
    @Field(() => Int)
    projectId: number;

    @Field(() => CastStep)
    step: CastStep;

    @Field()
    done: boolean;
}