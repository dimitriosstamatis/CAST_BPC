import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastComponentAnalysisCreateInput, CastComponentAnalysisUpdateInput } from '../dtos/cast-component-analysis.input';

@Injectable()
export class CastComponentAnalysisService {
    constructor(private readonly prisma: PrismaService) {}

    async findOne(id: string, projectId?: number) {
        const analysis = await this.prisma.castComponentAnalysis.findUnique({ where: { id } });
        if (!analysis) return null;
        // scope the lookup to the project the caller was authorised for
        if (projectId !== undefined && analysis.projectId !== projectId) return null;
        return analysis;
    }

    async findByProjectId(projectId: number) {
        return this.prisma.castComponentAnalysis.findMany({ where: { projectId } });
    }

    async findByProjectAndComponent(projectId: number, componentId: string) {
        return this.prisma.castComponentAnalysis.findUnique({
            where: { projectId_componentId: { projectId, componentId } },
        });
    }

    async create(input: CastComponentAnalysisCreateInput) {
        return this.prisma.castComponentAnalysis.create({
            data: {
                componentId: input.componentId,
                status: input.status,
                responsibilities: input.responsibilities as any,
                contributions: input.contributions as any,
                processModelFlaws: input.processModelFlaws as any,
                contextualFactors: input.contextualFactors,
                project: { connect: { id: input.projectId } },
            },
        });
    }

    async update(input: CastComponentAnalysisUpdateInput) {
        return this.prisma.castComponentAnalysis.update({
            where: { id: input.id },
            data: {
                // componentId must be updatable, otherwise an analysis can never be
                // moved to another node and is orphaned as soon as the control
                // structure is redrawn with new node ids
                ...(input.componentId !== undefined && { componentId: input.componentId }),
                status: input.status,
                responsibilities: input.responsibilities as any,
                contributions: input.contributions as any,
                processModelFlaws: input.processModelFlaws as any,
                contextualFactors: input.contextualFactors,
            },
        });
    }

    async remove(id: string, projectId?: number) {
        if (projectId !== undefined) {
            // deleteMany accepts a non-unique filter, so the delete stays scoped
            // to the project the caller was authorised for
            const result = await this.prisma.castComponentAnalysis.findFirst({ where: { id, projectId } });
            if (!result) return null;
            await this.prisma.castComponentAnalysis.delete({ where: { id } });
            return result;
        }
        return this.prisma.castComponentAnalysis.delete({ where: { id } });
    }

    /**
     * Removes analyses whose componentId no longer exists in the given set of
     * control structure node ids. Call this after a control structure is saved
     * to keep the report free of entries that point at deleted nodes.
     */
    async removeOrphans(projectId: number, existingNodeIds: string[]) {
        const result = await this.prisma.castComponentAnalysis.deleteMany({
            where: { projectId, componentId: { notIn: existingNodeIds } },
        });
        return result.count;
    }
}