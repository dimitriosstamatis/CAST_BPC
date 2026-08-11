import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { CastAnalysisStatus } from '@prisma/client';

registerEnumType(CastAnalysisStatus, { name: 'CastAnalysisStatus' });

@ObjectType()
export class CastResponsibilityType {
    @Field()
    id: string;

    @Field()
    name: string;

    @Field({ nullable: true })
    description?: string;
}

@ObjectType()
export class CastFlawType {
    @Field()
    title: string;

    @Field({ nullable: true })
    description?: string;
}

@ObjectType()
export class CastComponentAnalysisType {
    @Field()
    id: string;

    @Field()
    componentId: string;
    
    @Field(() => CastAnalysisStatus)
    status: CastAnalysisStatus;

    @Field(() => [CastResponsibilityType], { nullable: true })
    responsibilities?: CastResponsibilityType[];

    @Field(() => [CastFlawType], { nullable: true })
    contributions?: CastFlawType[]

    @Field(() => [CastFlawType], { nullable: true })
    processModelFlaws?: CastFlawType[];

    @Field({ nullable: true })
    contextualFactors?: string;

    @Field(() => Int)
    projectId: number;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;
}