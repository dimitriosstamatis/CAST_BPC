import { Injectable } from '@nestjs/common';
import { ProjectRole } from '../dtos/role.enum';
import { PrismaService } from 'src/common/prisma/prisma.service';

@Injectable()
export class UserProjectService {
    constructor(private readonly prisma: PrismaService) {}

    /** Get a single membership record */
    async findOne(userId: number, projectId: number) {
        return this.prisma.userProject.findUnique({
            where: { userId_projectId: { userId, projectId } },
        });
    }

    /** Add or update a user's role in a project */
    async upsert(userId: number, projectId: number, role: ProjectRole) {
        return this.prisma.userProject.upsert({
            where: { userId_projectId: { userId, projectId } },
            update: { role },
            create: { userId, projectId, role },
        });
    }

    /** Remove a user from a project */
    async remove(userId: number, projectId: number) {
        return this.prisma.userProject.delete({
            where: { userId_projectId: { userId, projectId } },
        });
    }

    /** Find all users in a project */
    async findUsersInProject(projectId: number) {
        return this.prisma.userProject.findMany({
            where: { projectId },
            include: { user: true },
        });
    }

    /** Find all projects for a user */
    async findProjectsForUser(userId: number) {
        return this.prisma.userProject.findMany({
            where: { userId },
            include: { project: true },
        });
    }
}
