import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class DeletionImpactType {
    @Field()
    entityType: string;

    @Field()
    entityId: number;

    @Field({ nullable: true })
    name?: string;

    @Field(() => [DeletionImpactType], { defaultValue: [] })
    children: DeletionImpactType[];
}
