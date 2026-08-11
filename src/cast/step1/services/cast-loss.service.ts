import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastLossCreateInput, CastLossUpdateInput } from '../dtos/cast-loss.input';

@Injectable()
export class CastLossService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return this.prisma.castLoss.findMany({ include: this.include });
    }

    async findOne(id: number, projectId: number) {
        return this.prisma.castLoss.findUnique({
            where: { id, projectId },
            include: this.include,
        });
    }

    async findByProjectId(projectId: number) {
        return this.prisma.castLoss.findMany({
            where: { projectId },
            include: this.include,
        });
    }

    async create(input: CastLossCreateInput) {
        return this.prisma.castLoss.create({
            data: {
                name: input.name,
                description: input.description,
                project: { connect: { id: input.projectId } },
                hazards: input.hazardIds !== undefined ? { connect: input.hazardIds.map((id) => ({ id })) } : undefined,
            },
            include: this.include,
        });
    }

    async update(input: CastLossUpdateInput) {
        return this.prisma.castLoss.update({
            where: { id: input.id },
            data: {
                name: input.name,
                description: input.description,
                project: input.projectId ? { connect: { id: input.projectId } } : undefined,
                hazards: input.hazardIds !== undefined ? { set: input.hazardIds.map((id) => ({ id })) } : undefined,
            },
            include: this.include,
        });
    }

    async remove(id: number, projectId: number) {
        return this.prisma.castLoss.delete({ where: { id, projectId } });
    }

    private readonly include = {
        hazards: true,
    };
}