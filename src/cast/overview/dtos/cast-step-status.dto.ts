import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { CastStep } from '@prisma/client';

registerEnumType(CastStep, { name: 'CastStep' });

@ObjectType()
export class CastStepStatusType {
    @Field(() => Int)
    id: number;

    @Field(() => CastStep)
    step: CastStep;

    @Field()
    done: boolean;

    @Field(() => Int)
    projectId: number;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;
}