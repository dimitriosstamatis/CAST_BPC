export enum StpaEntityType {
    // Step 1
    LOSS = 'Loss',
    HAZARD = 'Hazard',
    SUBHAZARD = 'SubHazard',
    SYSTEM_CONSTRAINT = 'SystemConstraint',
    SUBSYSTEM_CONSTRAINT = 'SubSystemConstraint',
    // Step 2
    SYSTEM_COMPONENT = 'SystemComponent',
    CONTROL_ACTION = 'ControlAction',
    FEEDBACK = 'Feedback',
    INPUT = 'Input',
    OUTPUT = 'Output',
    PROCESS_MODEL = 'ProcessModel',
    MODEL_VARIABLE = 'ModelVariable',
    RESPONSIBILITY = 'Responsibility',
    // Step 3
    UCA = 'UCA',
    SAFE_CONTEXT = 'SafeContext',
    CONTROLLER_CONSTRAINT = 'ControllerConstraint',
    CONTEXT_CONDITION = 'ContextCondition',
    // Step 4
    LOSS_SCENARIO = 'LossScenario',
    CAUSAL_FACTOR = 'CausalFactor',
    IMPLEMENTATION_CONSTRAINT = 'ImplementationConstraint',
}
