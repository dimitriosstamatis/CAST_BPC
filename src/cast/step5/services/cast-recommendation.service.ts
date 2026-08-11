import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastRecommendationCreateInput, CastRecommendationUpdateInput } from '../dtos/cast-recommendation.input';

@Injectable()
export class CastRecommendationService {
    constructor(private readonly prisma: PrismaService) {}

    private readonly include = {
        systemicFactors: true,
    };

    async findByProjectId(projectId: number) {
        return this.prisma.castRecommendation.findMany({
            where: { projectId },
            include: this.include,
            orderBy: { createdAt: 'asc' },
        });
    }

    async create(input: CastRecommendationCreateInput) {
        const { factorIds, projectId, ...rest } = input;
        return this.prisma.castRecommendation.create({
            data: {
                ...rest,
                project: { connect: { id: projectId } },
                systemicFactors: factorIds?.length
                    ? { connect: factorIds.map((id) => ({ id })) }
                    : undefined,
            },
            include: this.include,
        });
    }

    async update(input: CastRecommendationUpdateInput) {
        const { id, factorIds, projectId, ...rest } = input;
        return this.prisma.castRecommendation.update({
            where: { id },
            data: {
                ...rest,
                systemicFactors: factorIds
                    ? { set: factorIds.map((id) => ({ id })) }
                    : undefined,
            },
            include: this.include,
        });
    }

    async remove(id: number, projectId: number) {
        return this.prisma.castRecommendation.delete({ where: { id, projectId } });
    }
}