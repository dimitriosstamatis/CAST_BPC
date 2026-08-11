import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class CastSystemicFactorType {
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
  categoryId: number;
}

@ObjectType()
export class CastSystemicCategoryType {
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

  @Field(() => [CastSystemicFactorType], { nullable: true })
  factors: CastSystemicFactorType[];
}