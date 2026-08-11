import { Field, InputType } from '@nestjs/graphql';
import { GlobalRole } from './role.enum';

@InputType()
export class RegisterInput {
    @Field()
    username: string;

    @Field()
    password: string;

    @Field(() => GlobalRole, { nullable: true })
    role?: GlobalRole;
}
