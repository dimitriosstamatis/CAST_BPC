import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
class CastSystemicCategoryBaseInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field(() => Int)
  projectId: number;
}

@InputType()
export class CastSystemicCategoryCreateInput extends CastSystemicCategoryBaseInput {}

@InputType()
export class CastSystemicCategoryUpdateInput extends PartialType(CastSystemicCategoryBaseInput) {
  @Field(() => Int)
  id: number;
}