import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastSystemicCategoryCreateInput, CastSystemicCategoryUpdateInput } from '../dtos/cast-systemic-category.input';

@Injectable()
export class CastSystemicCategoryService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = {
    factors: true,
  };

  async findByProjectId(projectId: number) {
    return this.prisma.castSystemicCategory.findMany({
      where: { projectId },
      include: this.include,
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(input: CastSystemicCategoryCreateInput) {
    const { projectId, ...rest } = input;
    return this.prisma.castSystemicCategory.create({
      data: {
        ...rest,
        project: { connect: { id: projectId } },
      },
      include: this.include,
    });
  }

  async update(input: CastSystemicCategoryUpdateInput) {
    const { id, projectId, ...rest } = input;
    return this.prisma.castSystemicCategory.update({
      where: { id },
      data: {
        ...rest,
        project: projectId ? { connect: { id: projectId } } : undefined,
      },
      include: this.include,
    });
  }

  async remove(id: number, projectId: number) {
    return this.prisma.castSystemicCategory.delete({ where: { id, projectId } });
  }
}