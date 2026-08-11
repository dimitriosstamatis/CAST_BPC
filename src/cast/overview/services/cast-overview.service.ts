import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastStep } from '@prisma/client';

@Injectable()
export class CastOverviewService {
    constructor(private readonly prisma: PrismaService) {}

    private readonly overviewInclude = {
        castStepStatuses: true,
        _count: {
            select: {
                castLosses: true,
                castHazards: true,
                castSafetyConstraints: true,
                castProximateEvents: true,
                castControlStructures: true,
                castComponentAnalysis: true,
                castSystemicCategories: true,
                castRecommendations: true,
            },
        },
    };

    async getOverviewForUser(userId: number) {
        const projects = await this.prisma.project.findMany({
            where: { userProjects: { some: { userId } } },
            include: this.overviewInclude,
        });
        return projects.map((project) => this.mapProjectToOverview(project));
    }

    async getOverviewForProject(projectId: number) {
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
            include: this.overviewInclude,
        });
        return project ? this.mapProjectToOverview(project) : null;
    }

    private mapProjectToOverview(project: any) {
        const c = project._count;
        const doneByStep = new Map<CastStep, boolean>(
            project.castStepStatuses.map((s: any) => [s.step, s.done]),
        );

        const hasDataByStep: Record<CastStep, boolean> = {
            BASIC_INFO: c.castProximateEvents > 0,
            CONTROL_STRUCTURE: c.castControlStructures > 0,
            COMPONENT_ANALYSIS: c.castComponentAnalysis > 0,
            SYSTEMIC_FACTORS: c.castSystemicCategories > 0,
            RECOMMENDATIONS: c.castRecommendations > 0,
        };

        const steps = Object.values(CastStep).map((step) => ({
            step,
            done: doneByStep.get(step) ?? false,
            hasData: hasDataByStep[step],
        }));

        return { projectId: project.id, steps };
    }
}