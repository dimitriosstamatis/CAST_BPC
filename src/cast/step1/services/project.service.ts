import { Injectable } from '@nestjs/common';
import { JwtPayload } from 'src/auth/services/auth.service';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { ProjectRole } from 'src/auth/dtos/role.enum';
import { ProjectCreateInput, ProjectUpdateInput } from '../dtos/project.input';

@Injectable()
export class ProjectService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return this.prisma.project.findMany();
    }

    async findOne(id: number) {
        return this.prisma.project.findUnique({ where: { id } });
    }

    async findBySystemId(systemId: number) {
        return this.prisma.project.findMany({ where: { systemId } });
    }

    async findForUser(userId: number) {
        const projects = await this.prisma.project.findMany({
            where: {
                userProjects: {
                    some: { userId },
                },
            },
            include: {
                userProjects: {
                    where: { userId },
                    select: { role: true },
                },
            },
        });
        return projects.map((project) => ({
            ...project,
            userRole: project.userProjects?.[0]?.role ?? null,
        }));
    }

    async create(input: ProjectCreateInput, user: JwtPayload) {
        const project = await this.prisma.project.create({
            data: {
                name: input.name,
                description: input.description,
                system: { connect: { id: input.systemId } },
                userProjects: { create: { userId: user.sub, role: ProjectRole.PROJECT_ADMIN } },
            },
            include: {
                userProjects: {
                    where: { userId: user.sub },
                    select: { role: true },
                },
            },
        });

        return {
            ...project,
            userRole: project.userProjects?.[0]?.role ?? ProjectRole.PROJECT_ADMIN,
        };
    }

    async update(input: ProjectUpdateInput) {
        return this.prisma.project.update({
            where: { id: input.projectId },
            data: {
                name: input.name,
                description: input.description,
                system: input.systemId ? { connect: { id: input.systemId } } : undefined,
            },
        });
    }

    async remove(id: number) {
        // Prisma's onDelete: Cascade handles CAST entities + the user_project join.
        return this.prisma.project.delete({ where: { id } });
    }
}
