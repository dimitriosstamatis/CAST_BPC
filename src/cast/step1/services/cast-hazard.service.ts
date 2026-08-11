import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastHazardCreateInput, CastHazardUpdateInput } from '../dtos/cast-hazard.input';

@Injectable()
export class CastHazardService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return this.prisma.castHazard.findMany({ include: this.include });
    }

    async findOne(id: number, projectId: number) {
        return this.prisma.castHazard.findUnique({
            where: { id, projectId },
            include: this.include,
        });
    }

    async findByProjectId(projectId: number) {
        return this.prisma.castHazard.findMany({
            where: { projectId },
            include: this.include,
        });
    }

    async create(input: CastHazardCreateInput) {
        const { lossIds, projectId, parentId, ...rest } = input;
        return this.prisma.castHazard.create({
            data: {
                ...rest,
                project: { connect: { id: projectId } },
                losses: lossIds !== undefined ? { connect: lossIds.map((id) => ({ id })) } : undefined,
                parent: parentId != null ? { connect: { id: parentId } } : undefined,
            },
            include: this.include,
        });
    }

    async update(input: CastHazardUpdateInput) {
        const { id, lossIds, projectId, parentId, ...rest } = input;
        if (parentId !== undefined && parentId !== null) {
            await this.assertSameProject(id, parentId);
            await this.assertNoCycle(id, parentId);
        }
        return this.prisma.castHazard.update({
            where: { id },
            data: {
                ...rest,
                project: projectId ? { connect: { id: projectId } } : undefined,
                // Note: check for `undefined` (not truthiness) so an empty array clears the relation.
                losses: lossIds !== undefined ? { set: lossIds.map((id) => ({ id })) } : undefined,
                parent: parentId === null ? { disconnect: true } : parentId !== undefined ? { connect: { id: parentId } } : undefined,
            },
            include: this.include,
        });
    }

    async remove(id: number, projectId: number) {
        return this.prisma.castHazard.delete({ where: { id, projectId } });
    }

    private readonly include = {
        losses: true,
        parent: true,
        children: true,
        safetyConstraints: true,
    };

    private async assertSameProject(hazardId: number, proposedParentId: number): Promise<void> {
        const [target, parent] = await Promise.all([
            this.prisma.castHazard.findUnique({ where: { id: hazardId }, select: { projectId: true } }),
            this.prisma.castHazard.findUnique({ where: { id: proposedParentId }, select: { projectId: true } }),
        ]);
        if (!target || !parent) {
            throw new Error('CAST_HAZARD_NOT_FOUND');
        }
        if (target.projectId !== parent.projectId) {
            throw new Error('CAST_HAZARD_PARENT_DIFFERENT_PROJECT');
        }
    }

    private async assertNoCycle(hazardId: number, proposedParentId: number): Promise<void> {
        if (hazardId === proposedParentId) {
            throw new Error('CAST_HAZARD_PARENT_SELF');
        }
        let current: number | null = proposedParentId;
        const visited = new Set<number>();
        while (current !== null) {
            if (current === hazardId) {
                throw new Error('CAST_HAZARD_PARENT_CYCLE');
            }
            if (visited.has(current)) break;
            visited.add(current);
            const row: { parentId: number | null } | null = await this.prisma.castHazard.findUnique({
                where: { id: current },
                select: { parentId: true },
            });
            current = row?.parentId ?? null;
        }
    }
}