import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { CastEventType } from '@prisma/client';
import { CastSafetyConstraintType } from './cast-safety-constraint.dto';

registerEnumType(CastEventType, {
  name: 'CastEventType',
});

@ObjectType()
export class CastTechnicalFailureType {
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
  eventId: number;
}

@ObjectType()
export class CastProximateEventType {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field()
  phase: string;

  @Field(() => Int)
  order: number;

  @Field(() => CastEventType, { nullable: true })
  type: CastEventType;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  @Field(() => Int)
  projectId: number;

  @Field(() => [CastSafetyConstraintType], { nullable: true })
  violatedConstraints: CastSafetyConstraintType[];

  @Field(() => [CastTechnicalFailureType], { nullable: true })
  technicalFailures: CastTechnicalFailureType[];
}