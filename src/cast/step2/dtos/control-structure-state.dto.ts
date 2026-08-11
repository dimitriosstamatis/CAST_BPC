import { Field, Float, ID, InputType, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('ProcessVariableRange')
@InputType('ProcessVariableRangeInput')
export class ProcessVariableRangeDto {
    @Field(() => Float)
    min: number;

    @Field(() => Float)
    max: number;
}

export enum ProcessVariableTypeDto {
    DISCRETE = 'DISCRETE',
    RANGE = 'RANGE',
}

@ObjectType('ProcessVariable')
@InputType('ProcessVariableInput')
export class ProcessVariableDto {
    @Field()
    name: string;

    @Field()
    description: string;

    @Field(() => String) // We use String here to avoid GraphQL enum complexities for now, or register the enum
    type: string;

    @Field(() => [String], { nullable: true })
    possibleValues?: string[];

    @Field(() => [ProcessVariableRangeDto], { nullable: true })
    possibleRanges?: ProcessVariableRangeDto[];
}

@ObjectType('NodeStyle')
@InputType('NodeStyleInput')
export class NodeStyleDto {
    @Field()
    fillColor: string;

    @Field()
    borderColor: string;

    @Field(() => Float)
    borderWidth: number;

    @Field(() => Float)
    borderRadius: number;

    @Field()
    borderStyle: string;

    @Field()
    textColor: string;

    @Field(() => Float)
    fontSize: number;

    @Field()
    fontWeight: string;

    @Field()
    fontStyle: string;
}

@ObjectType('ExtendedNode')
@InputType('ExtendedNodeInput')
export class ExtendedNodeDto {
    @Field(() => ID)
    id: string;

    @Field()
    name: string;

    @Field()
    type: string;

    @Field(() => Int)
    projectId: number;

    @Field(() => Float, { nullable: true })
    x?: number;

    @Field(() => Float, { nullable: true })
    y?: number;

    @Field(() => Float, { nullable: true })
    width?: number;

    @Field(() => Float, { nullable: true })
    height?: number;

    @Field(() => [ProcessVariableDto], { nullable: true })
    processVariables?: ProcessVariableDto[];

    @Field({ nullable: true })
    controlAlgorithm?: string;

    @Field(() => NodeStyleDto, { nullable: true })
    style?: NodeStyleDto;

    @Field({ nullable: true })
    collapsed?: boolean;

    @Field({ nullable: true })
    wasUpdated?: boolean;
}

@ObjectType('ConnectionPoint')
@InputType('ConnectionPointInput')
export class ConnectionPointDto {
    @Field(() => Float)
    x: number;

    @Field(() => Float)
    y: number;

    @Field()
    position: string;

    @Field(() => Int, { nullable: true })
    index?: number;
}

@ObjectType('LinkRoute')
@InputType('LinkRouteInput')
export class LinkRouteDto {
    @Field(() => Float)
    x: number;

    @Field(() => Float)
    y: number;
}

@ObjectType('LinkBendPoint')
@InputType('LinkBendPointInput')
export class LinkBendPointDto {
    @Field(() => Float)
    x: number;

    @Field(() => Float)
    y: number;

    @Field(() => Int)
    index: number;
}

@ObjectType('Link')
@InputType('LinkInput')
export class LinkDto {
    @Field(() => ID)
    id: string;

    @Field({ nullable: true })
    label?: string;

    // Source/Target can be string ID or object in frontend, but usually stored as ID string in JSON
    // We'll assume string ID for simplicity in storage
    @Field(() => String)
    source: string;

    @Field(() => String)
    target: string;

    @Field(() => ConnectionPointDto, { nullable: true })
    sourcePoint?: ConnectionPointDto;

    @Field(() => ConnectionPointDto, { nullable: true })
    targetPoint?: ConnectionPointDto;

    @Field()
    type: string;

    @Field(() => [LinkRouteDto], { nullable: true })
    route?: LinkRouteDto[];

    @Field(() => [LinkBendPointDto], { nullable: true })
    bendPoints?: LinkBendPointDto[];

    @Field({ nullable: true })
    wasUpdated?: boolean;
}

@ObjectType('ControlStructureState')
@InputType('ControlStructureStateInput')
export class ControlStructureStateDto {
    @Field(() => [ExtendedNodeDto])
    nodes: ExtendedNodeDto[];

    @Field(() => [LinkDto])
    links: LinkDto[];

    @Field(() => [String])
    deletedNodeIds: string[];

    @Field(() => [String])
    deletedLinkIds: string[];

    @Field()
    showGrid: boolean;

    @Field({ nullable: true })
    lastSaved?: string;
}
