import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastSafetyConstraintCreateInput, CastSafetyConstraintUpdateInput } from '../dtos/cast-safety-constraint.input';

@Injectable()
export class CastSafetyConstraintService {
    constructor(private readonly prisma: PrismaService) {}

    private readonly include = {
        hazards: true,
    };

    async findAll() {
        return this.prisma.castSafetyConstraint.findMany({ include: this.include });
    }

    async findOne(id: number, projectId: number) {
        return this.prisma.castSafetyConstraint.findUnique({
            where: { id, projectId },
            include: this.include,
        });
    }

    async findByProjectId(projectId: number) {
        return this.prisma.castSafetyConstraint.findMany({
            where: { projectId },
            include: this.include,
        });
    }

    async create(input: CastSafetyConstraintCreateInput) {
        const { hazardIds, projectId, ...rest } = input;
        return this.prisma.castSafetyConstraint.create({
            data: {
                ...rest,
                project: { connect: { id: projectId } },
                hazards: hazardIds?.length ? { connect: hazardIds.map((id) => ({ id })) } : undefined,
            },
            include: this.include,
        });
    }

    async update(input: CastSafetyConstraintUpdateInput) {
        const { id, hazardIds, projectId, ...rest } = input;
        return this.prisma.castSafetyConstraint.update({
            where: { id },
            data: {
                ...rest,
                project: projectId ? { connect: { id: projectId } } : undefined,
                hazards: hazardIds?.length ? { set: hazardIds.map((id) => ({ id })) } : undefined,
            },
            include: this.include,
        });
    }

    async remove(id: number, projectId: number) {
        return this.prisma.castSafetyConstraint.delete({ where: { id, projectId } });
    }

}