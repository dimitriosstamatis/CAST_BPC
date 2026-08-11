import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { GlobalRole } from '../dtos/role.enum';

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll() {
        return this.prisma.user.findMany();
    }

    async findByUsername(username: string) {
        return this.prisma.user.findUnique({
            where: { username },
        });
    }

    async findById(id: number) {
        const user = await this.prisma.user.findUnique({
            where: { id },
        });
        if (!user) throw new NotFoundException(`User ${id} found`);
        return user;
    }

    /** Create a new user(global role defaults to DEFAULT) */
    async create(username: string, hashedPassword: string, role?: GlobalRole) {
        return this.prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                role: role || GlobalRole.DEFAULT,
            },
        });
    }

    async updateGlobalRole(id: number, role: GlobalRole) {
        return this.prisma.user.update({
            where: { id },
            data: { role },
        });
    }

    async remove(id: number) {
        return this.prisma.user.delete({
            where: { id },
        });
    }

    /**
     * Update the hashed refresh token for a user
     * and set the refresh token expiry date if it's the initial login
     * */
    async updateHashedRefreshToken(id: number, hashedToken: string, isInitial = false) {
        await this.prisma.user.update({
            where: { id },
            data: {
                refreshToken: hashedToken,
                ...(isInitial && {
                    refreshTokenExpiresAt: new Date(Date.now() + parseInt(process.env.REFRESH_TOKEN_EXPIRY_SEC) * 1000),
                }),
            },
        });
    }

    async clearRefreshToken(id: number) {
        await this.prisma.user.update({
            where: { id },
            data: {
                refreshToken: null,
                refreshTokenExpiresAt: null,
            },
        });
    }
}
