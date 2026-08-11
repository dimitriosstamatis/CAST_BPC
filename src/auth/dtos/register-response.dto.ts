import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class RegisterResponseType {
    @Field(() => Int)
    id: number;

    @Field()
    username: string;
}
