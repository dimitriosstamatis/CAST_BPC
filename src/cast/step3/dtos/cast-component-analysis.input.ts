import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { CastAnalysisStatus } from '@prisma/client';

@InputType()
export class CastResponsibilityInput {
    @Field()
    id: string;

    @Field()
    name: string;

    @Field({ nullable: true })
    description?: string;
}

@InputType()
export class CastFlawInput {
    @Field()
    title: string;

    @Field({ nullable: true })
    description?: string;
}

@InputType()
class CastComponentAnalysisBaseInput {
    @Field(() => Int)
    projectId: number;

    @Field()
    componentId: string;

    @Field(() => CastAnalysisStatus, { nullable: true })
    status?: CastAnalysisStatus;

    @Field(() => [CastResponsibilityInput], { nullable: true })
    responsibilities?: CastResponsibilityInput[];

    @Field(() => [CastFlawInput], { nullable: true })
    contributions?: CastFlawInput[];

    @Field(() => [CastFlawInput], { nullable: true })
    processModelFlaws?: CastFlawInput[];

    @Field({ nullable: true })
    contextualFactors?: string;
}

@InputType()
export class CastComponentAnalysisCreateInput extends CastComponentAnalysisBaseInput {}

@InputType()
export class CastComponentAnalysisUpdateInput extends PartialType(CastComponentAnalysisBaseInput) {
    @Field()
    id: string;
}
