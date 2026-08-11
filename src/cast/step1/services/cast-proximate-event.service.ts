import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { CastProximateEventCreateInput, CastProximateEventUpdateInput } from '../dtos/cast-proximate-event.input';

@Injectable()
export class CastProximateEventService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = {
    violatedConstraints: true,
    technicalFailures: true,
  };

  async findAll() {
    return this.prisma.castProximateEvent.findMany({
      include: this.include,
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: number, projectId: number) {
    return this.prisma.castProximateEvent.findUnique({
      where: { id, projectId },
      include: this.include,
    });
  }

  async findByProjectId(projectId: number) {
    return this.prisma.castProximateEvent.findMany({
      where: { projectId },
      include: this.include,
      orderBy: { order: 'asc' },
    });
  }

  async create(input: CastProximateEventCreateInput) {
    const { constraintIds, technicalFailures, projectId, order, ...rest } = input;

    // Order optional: wenn der Client keine schickt, ans Ende der Sequenz anhängen
    const nextOrder = order ?? (await this.prisma.castProximateEvent.count({ where: { projectId } }));

    return this.prisma.castProximateEvent.create({
      data: {
        ...rest,
        order: nextOrder,
        project: { connect: { id: projectId } },
        violatedConstraints: constraintIds?.length
          ? { connect: constraintIds.map((id) => ({ id })) }
          : undefined,
        technicalFailures: technicalFailures?.length
          ? { create: technicalFailures }
          : undefined,
      },
      include: this.include,
    });
  }

  async update(input: CastProximateEventUpdateInput) {
    const { id, constraintIds, technicalFailures, projectId, ...rest } = input;

    return this.prisma.castProximateEvent.update({
      where: { id },
      data: {
        ...rest,
        project: projectId ? { connect: { id: projectId } } : undefined,
        violatedConstraints: constraintIds?.length
          ? { set: constraintIds.map((id) => ({ id })) }
          : undefined,
        technicalFailures: technicalFailures
          ? { deleteMany: {}, create: technicalFailures }
          : undefined,
      },
      include: this.include,
    });
  }

  async remove(id: number, projectId: number) {
    return this.prisma.castProximateEvent.delete({ where: { id, projectId } });
  }
}