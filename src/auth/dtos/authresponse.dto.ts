import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserType {
    @Field(() => Int)
    id: number;

    @Field()
    username: string;

    @Field()
    role: string;
}

@ObjectType()
export class AuthResponseType {
    @Field()
    userId: number;

    @Field()
    username: string;

    @Field()
    accessToken: string;

    @Field()
    refreshToken: string;

    @Field(() => Date)
    accessTokenExpiresAt: Date;

    @Field(() => UserType, { nullable: true })
    user?: UserType;
}
