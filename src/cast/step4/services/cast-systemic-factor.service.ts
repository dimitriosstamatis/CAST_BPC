import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastSystemicFactorCreateInput, CastSystemicFactorUpdateInput } from '../dtos/cast-systemic-factor.input';

@Injectable()
export class CastSystemicFactorService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CastSystemicFactorCreateInput) {
    const { categoryId, projectId, ...rest } = input;
    void projectId; // nur für den Guard, nicht persistiert

    return this.prisma.castSystemicFactor.create({
      data: {
        ...rest,
        category: { connect: { id: categoryId } },
      },
    });
  }

  async update(input: CastSystemicFactorUpdateInput) {
    const { id, categoryId, projectId, ...rest } = input;
    void projectId;

    return this.prisma.castSystemicFactor.update({
      where: { id },
      data: {
        ...rest,
        category: categoryId ? { connect: { id: categoryId } } : undefined,
      },
    });
  }

  async remove(id: number) {
    return this.prisma.castSystemicFactor.delete({ where: { id } });
  }
}