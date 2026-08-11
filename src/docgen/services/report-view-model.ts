import { ReportData } from './report-data.types';
import { ReportStepKey } from '../dtos/generate-report.dto';

export interface TocEntry {
    anchor: string;
    number: string;
    title: string;
    children?: TocEntry[];
}

export interface ReportViewModel {
    generatedAt: string;
    project: { name: string };
    toc: TocEntry[];
    step1?: {
        systemProject?: {
            projectName: string;
            projectDescription?: string;
            systemName?: string;
            systemDescription?: string;
            systemBoundary?: string;
            environmentContext?: string;
        };
        losses: { name: string; description?: string }[];
        hazards: { name: string; description?: string; lossNames: string[] }[];
        subHazards: { name: string; description?: string; parentName?: string; lossNames: string[] }[];
        safetyConstraints: {
            name: string;
            description?: string;
            violated: boolean;
            hazardNames: string[];
        }[];
        proximateEvents: {
            order: number;
            phase: string;
            type?: string;
            name: string;
            description?: string;
            technicalFailures: { name: string; description?: string }[];
            violatedConstraintNames: string[];
        }[];
    };
    step2?: {
        diagramImage?: string;
        nodes: {
            id: string;
            name: string;
            type: string;
            controlAlgorithm?: string;
            processVariables: { name: string; description?: string }[];
        }[];
        links: { sourceName: string; targetName: string; type: string; label?: string }[];
    };
    step3?: {
        components: {
            componentName: string;
            status: string;
            responsibilities: { name: string; description?: string }[];
            contributions: { title: string; description?: string }[];
            processModelFlaws: { title: string; description?: string }[];
            contextualFactors?: string;
        }[];
    };
    step4?: {
        categories: {
            name: string;
            description?: string;
            factors: { name: string; description?: string }[];
        }[];
    };
    step5?: {
        recommendations: {
            name: string;
            description?: string;
            componentName?: string;
            systemicFactorNames: string[];
        }[];
    };
}

function resolveComponentName(nodesById: Map<string, { name: string }>, componentId?: string | null): string | undefined {
    if (!componentId) return undefined;
    return nodesById.get(componentId)?.name ?? componentId;
}

const STEP_TITLES: Record<ReportStepKey, string> = {
    step1: 'System, Losses, Hazards, Safety Constraints & Proximate Events',
    step2: 'Control Structure',
    step3: 'Component Analysis',
    step4: 'Systemic Factors',
    step5: 'Recommendations',
};

const STEP_SUBSECTIONS: Partial<Record<ReportStepKey, { anchor: string; title: string }[]>> = {
    step1: [
        { anchor: 'step1-system', title: 'System' },
        { anchor: 'step1-losses', title: 'Losses' },
        { anchor: 'step1-hazards', title: 'Hazards' },
        { anchor: 'step1-subhazards', title: 'Sub-Hazards' },
        { anchor: 'step1-safety-constraints', title: 'Safety Constraints' },
        { anchor: 'step1-proximate-events', title: 'Proximate Events' },
    ],
    step2: [
        { anchor: 'step2-components', title: 'Components' },
        { anchor: 'step2-connections', title: 'Connections' },
    ],
};

function buildToc(steps: ReportStepKey[]): TocEntry[] {
    return steps
        .slice()
        .sort()
        .map((step) => {
            const number = String(Number(step.replace('step', '')));
            const subsections = STEP_SUBSECTIONS[step];
            return {
                anchor: step,
                number,
                title: STEP_TITLES[step],
                children: subsections?.map((sub, index) => ({
                    anchor: sub.anchor,
                    number: `${number}.${index + 1}`,
                    title: sub.title,
                })),
            };
        });
}

export function buildReportViewModel(data: ReportData): ReportViewModel {
    const vm: ReportViewModel = {
        generatedAt: data.generatedAt.toLocaleString('en-GB'),
        project: { name: data.project.name },
        toc: buildToc(data.steps),
    };

    if (data.step1) {
        vm.step1 = {
            systemProject: {
                projectName: data.project.name,
                projectDescription: data.project.description,
                systemName: data.system?.name,
                systemDescription: data.system?.description,
                systemBoundary: data.system?.systemBoundary,
                environmentContext: data.system?.environmentContext,
            },
            losses: data.step1.losses.map((loss) => ({ name: loss.name, description: loss.description })),
            hazards: data.step1.hazards
                .filter((hazard) => !hazard.parent)
                .map((hazard) => ({
                    name: hazard.name,
                    description: hazard.description,
                    lossNames: (hazard.losses ?? []).map((loss: any) => loss.name),
                })),
            subHazards: data.step1.hazards
                .filter((hazard) => !!hazard.parent)
                .map((hazard) => ({
                    name: hazard.name,
                    description: hazard.description,
                    parentName: hazard.parent?.name,
                    lossNames: (hazard.losses ?? []).map((loss: any) => loss.name),
                })),
            safetyConstraints: data.step1.safetyConstraints.map((constraint) => ({
                name: constraint.name,
                description: constraint.description,
                violated: !!constraint.violated,
                hazardNames: (constraint.hazards ?? []).map((hazard: any) => hazard.name),
            })),
            proximateEvents: data.step1.proximateEvents.map((event) => ({
                order: event.order,
                phase: event.phase,
                type: event.type ?? undefined,
                name: event.name,
                description: event.description,
                technicalFailures: (event.technicalFailures ?? []).map((failure: any) => ({
                    name: failure.name,
                    description: failure.description,
                })),
                violatedConstraintNames: (event.violatedConstraints ?? []).map((c: any) => c.name),
            })),
        };
    }

    return vm;
}

export function attachStep2Section(vm: ReportViewModel, data: ReportData): void {
    const nodes = data.controlStructure?.data?.nodes ?? [];
    const links = data.controlStructure?.data?.links ?? [];
    const nodesById = new Map(nodes.map((node) => [node.id, node]));

    vm.step2 = {
        diagramImage: data.controlStructureDiagram,
        nodes: nodes.map((node) => ({
            id: node.id,
            name: node.name,
            type: node.type,
            controlAlgorithm: node.controlAlgorithm,
            processVariables: (node.processVariables ?? []).map((pv) => ({ name: pv.name, description: pv.description })),
        })),
        links: links.map((link) => {
            const sourceId = typeof link.source === 'string' ? link.source : link.source?.id;
            const targetId = typeof link.target === 'string' ? link.target : link.target?.id;
            return {
                sourceName: nodesById.get(sourceId ?? '')?.name ?? sourceId ?? 'unknown',
                targetName: nodesById.get(targetId ?? '')?.name ?? targetId ?? 'unknown',
                type: link.type,
                label: link.label,
            };
        }),
    };
}

export function attachStep3Section(vm: ReportViewModel, data: ReportData): void {
    const nodesById = new Map<string, { name: string }>(
        (data.controlStructure?.data?.nodes ?? []).map((node) => [node.id, { name: node.name }]),
    );
    vm.step3 = {
        components: (data.componentAnalyses ?? [])
            // Skip analyses whose componentId does not resolve to a node in the
            // current control structure. Those are leftovers from an earlier
            // version of the graph and would otherwise print as a raw node id.
            .filter((analysis) => analysis.componentId && nodesById.has(analysis.componentId))
            .map((analysis) => ({
                componentName: resolveComponentName(nodesById, analysis.componentId) ?? analysis.componentId,
                status: analysis.status,
                responsibilities: analysis.responsibilities ?? [],
                contributions: analysis.contributions ?? [],
                processModelFlaws: analysis.processModelFlaws ?? [],
                contextualFactors: analysis.contextualFactors,
            })),
    };
}

export function attachStep4Section(vm: ReportViewModel, data: ReportData): void {
    vm.step4 = {
        categories: (data.systemicCategories ?? []).map((category) => ({
            name: category.name,
            description: category.description,
            factors: (category.factors ?? []).map((factor: any) => ({
                name: factor.name,
                description: factor.description,
            })),
        })),
    };
}

export function attachStep5Section(vm: ReportViewModel, data: ReportData): void {
    const nodesById = new Map<string, { name: string }>(
        (data.controlStructure?.data?.nodes ?? []).map((node) => [node.id, { name: node.name }]),
    );
    vm.step5 = {
        recommendations: (data.recommendations ?? []).map((rec) => ({
            name: rec.name,
            description: rec.description,
            // A recommendation stays in the report even when its component is
            // gone, but it is shown as unassigned rather than as a raw node id.
            componentName:
                rec.componentId && nodesById.has(rec.componentId)
                    ? resolveComponentName(nodesById, rec.componentId)
                    : undefined,
            systemicFactorNames: (rec.systemicFactors ?? []).map((factor: any) => factor.name),
        })),
    };
}