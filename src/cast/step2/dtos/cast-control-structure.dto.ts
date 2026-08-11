import { ObjectType, Field, Int } from '@nestjs/graphql';
import { ControlStructureStateDto } from './control-structure-state.dto';

@ObjectType()
export class CastControlStructureType {
    @Field()
    id: string;

    @Field(() => ControlStructureStateDto)
    data: ControlStructureStateDto;

    @Field(() => Int)
    projectId: number;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;
}