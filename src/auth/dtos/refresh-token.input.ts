import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class RefreshTokenInput {
    @Field()
    userId: number;

    @Field()
    refreshToken: string;
}
