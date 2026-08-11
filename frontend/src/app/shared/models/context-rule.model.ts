export type ContextRuleType = 'SAFE' | 'HAZARDOUS';

export type UcaCategory = 'PROVIDED' | 'NOT_PROVIDED' | 'TEOTL' | 'STSOATL';

export interface ModelVariableSummary {
    id: number;
    name: string;
    type: string;
    possibleValues?: string[];
    possibleRanges?: string[];
}

export interface ContextRuleCondition {
    id: number;
    value: string;
    modelVariableId: number;
    modelVariable?: ModelVariableSummary;
}

export interface ContextRule {
    id: number;
    ruleType: ContextRuleType;
    ucaType?: UcaCategory | null;
    signature: string;
    controlActionId: number;
    unsafeControlActionId?: number | null;
    safeContextId?: number | null;
    conditions: ContextRuleCondition[];
    projectId: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface ContextRuleConditionInput {
    value: string;
    modelVariableId: number;
    projectId: number;
}

export interface ContextRuleCreateInput {
    ruleType: ContextRuleType;
    ucaType?: UcaCategory | null;
    controlActionId: number;
    conditions: ContextRuleConditionInput[];
    projectId: number;
}
