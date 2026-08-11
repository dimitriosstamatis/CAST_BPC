import { ObjectType, Field, Int } from '@nestjs/graphql';
import { CastHazardType } from './cast-hazard.dto';
import { Project } from '@prisma/client';

@ObjectType()
export class CastSafetyConstraintType {
    @Field(() => Int)
    id: number;

    @Field()
    name: string;

    @Field({ nullable: true })
    description: string;

    @Field()
    violated: boolean;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;

    @Field(() => Int)
    projectId: number;
    
    @Field(() => [CastHazardType], { nullable: true })
    hazards: CastHazardType[];
}