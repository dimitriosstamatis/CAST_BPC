import { InputType, Field, Int } from '@nestjs/graphql';
import { ControlStructureStateDto } from './control-structure-state.dto';

@InputType()
class CastControlStructureBaseInput {
    @Field(() => ControlStructureStateDto)
    data: ControlStructureStateDto;

    @Field(() => Int)
    projectId: number;
}

@InputType()
export class CastControlStructureCreateInput extends CastControlStructureBaseInput {}

@InputType()
export class CastControlStructureUpdateInput extends CastControlStructureBaseInput {}