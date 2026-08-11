import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastControlStructureCreateInput, CastControlStructureUpdateInput } from '../dtos/cast-control-structure.input';

@Injectable()
export class CastControlStructureService {
    constructor(private prisma: PrismaService) {}

    async createOrUpdate(input: CastControlStructureCreateInput) {
        return this.prisma.castControlStructure.upsert({
            where: { projectId: input.projectId },
            update: { data: input.data as any },
            create: {
                data: input.data as any,
                projectId: input.projectId,
            },
        });
    }

    async findByProject(projectId: number) {
        return this.prisma.castControlStructure.findUnique({ where: { projectId } });
    }

    async findById(id: string) {
        return this.prisma.castControlStructure.findUnique({ where: { id } });
    }

    async delete(input: CastControlStructureUpdateInput) {
        return this.prisma.castControlStructure.delete({ where: { projectId: input.projectId } });
    }

    async findAll() {
        return this.prisma.castControlStructure.findMany({
            include: { project: { select: { id: true, name: true } } },
        });
    }
}
