import { Injectable } from '@nestjs/common';
import { SystemCreateInput, SystemUpdateInput } from '../dtos/system.input';
import { PrismaService } from 'src/common/prisma/prisma.service';

@Injectable()
export class SystemService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return this.prisma.system.findMany({
            include: {
                projects: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
    }

    async findOne(id: number) {
        return this.prisma.system.findUnique({ where: { id } });
    }

    async create(input: SystemCreateInput) {
        return this.prisma.system.create({ data: input });
    }

    async update(input: SystemUpdateInput) {
        const { id, ...data } = input;
        return this.prisma.system.update({ where: { id }, data });
    }

    async remove(id: number) {
        return this.prisma.system.delete({ where: { id } });
    }

    async findForUser(userId: number) {
        // Show all systems to authenticated users since systems are just containers.
        // Real access control happens at the project level via user_project.
        return this.prisma.system.findMany({
            include: {
                projects: {
                    where: {
                        userProjects: {
                            some: { userId },
                        },
                    },
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
    }
}
