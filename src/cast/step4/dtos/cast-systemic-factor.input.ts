import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastSystemicFactorBaseInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field(() => Int)
  categoryId: number;

  @Field(() => Int)
  projectId: number;
}

@InputType()
export class CastSystemicFactorCreateInput extends CastSystemicFactorBaseInput {}

@InputType()
export class CastSystemicFactorUpdateInput extends PartialType(CastSystemicFactorBaseInput) {
  @Field(() => Int)
  id: number;
}