import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { SetCastStepDoneInput } from '../dtos/cast-step-status.input';

@Injectable()
export class CastStepStatusService {
    constructor(private readonly prisma: PrismaService) {}

    async findByProjectId(projectId: number) {
        return this.prisma.castStepStatus.findMany({
            where: { projectId },
        });
    }

    async setDone(input: SetCastStepDoneInput) {
        const { projectId, step, done } = input;
        return this.prisma.castStepStatus.upsert({
            where: { projectId_step: { projectId, step } },
            update: { done },
            create: { projectId, step, done },
        });
    }
}