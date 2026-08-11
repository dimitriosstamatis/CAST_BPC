import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastSafetyConstraintBaseInput {
    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;
    
    @Field({ nullable: true })
    violated: boolean;

    @Field(() => Int)
    projectId: number;

    @Field(() => [Int], { nullable: true })
    hazardIds: number[];
}

@InputType()
export class CastSafetyConstraintCreateInput extends CastSafetyConstraintBaseInput {}

@InputType()
export class CastSafetyConstraintUpdateInput extends PartialType(CastSafetyConstraintBaseInput) {
    @Field(() => Int)
    id: number;
}