import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { CastEventType } from '@prisma/client';

@InputType()
export class CastTechnicalFailureInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;
}

@InputType()
class CastProximateEventBaseInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field()
  phase: string;

  @Field(() => Int, { nullable: true })
  order: number;

  @Field(() => CastEventType, { nullable: true })
  type: CastEventType;

  @Field(() => Int)
  projectId: number;

  @Field(() => [Int], { nullable: true })
  constraintIds: number[];

  @Field(() => [CastTechnicalFailureInput], { nullable: true })
  technicalFailures: CastTechnicalFailureInput[];
}

@InputType()
export class CastProximateEventCreateInput extends CastProximateEventBaseInput {}

@InputType()
export class CastProximateEventUpdateInput extends PartialType(CastProximateEventBaseInput) {
  @Field(() => Int)
  id: number;
}