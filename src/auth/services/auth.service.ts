import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';
import { GlobalRole } from '../dtos/role.enum';
import { UserProjectService } from './user-project.service';

export interface JwtPayload {
    sub: number;
    username: string;
    globalRole: string;
    projects: Array<{ projectId: number; role: string }>;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly userProjectService: UserProjectService,
        private readonly jwtService: JwtService,
    ) {}

    /**
     * Validate a user's credentials on login
     * @param username - The username of the user
     * @param password - The password of the user
     * @returns The user object if the credentials are valid, otherwise null
     */
    async validateUser(username: string, password: string): Promise<User | null> {
        const user = await this.userService.findByUsername(username);
        if (user && (await bcrypt.compare(password, user.password))) {
            return user;
        }
        throw new UnauthorizedException('INVALID_CREDENTIALS');
    }

    /** Login a user and return a JWT token containing their user info and project memberships */
    async login(user: { id: number; username: string; role: string }) {
        return this.generateTokens(user, true);
    }

    /** Register a new user */
    async register(username: string, password: string, role?: GlobalRole) {
        const hashedPassword = await bcrypt.hash(password, 10);
        return this.userService.create(username, hashedPassword, role);
    }

    /** Generate access and refresh tokens for a user */
    async generateTokens(user: { id: number; username: string; role: string }, isInitial = false) {
        const memberships = await this.userProjectService.findProjectsForUser(user.id);
        const projects = memberships.map((m) => ({
            projectId: m.projectId,
            role: m.role,
        }));
        const payload: JwtPayload = {
            sub: user.id,
            username: user.username,
            globalRole: user.role,
            projects,
        };
        // Increase access token expiry to 2 hours (7200 seconds) instead of 15 minutes
        const accessTokenExpirySec = parseInt(process.env.ACCESS_TOKEN_EXPIRY_SEC) || 7200;
        const refreshTokenExpirySec = parseInt(process.env.REFRESH_TOKEN_EXPIRY_SEC) || 604800;
        const accessTokenExpiresAt = new Date(Date.now() + accessTokenExpirySec * 1000);

        const accessToken = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: accessTokenExpirySec,
        });

        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: refreshTokenExpirySec,
        });

        const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
        await this.userService.updateHashedRefreshToken(user.id, hashedRefreshToken, isInitial);

        return {
            userId: user.id,
            username: user.username,
            accessToken,
            refreshToken,
            accessTokenExpiresAt,
        };
    }

    async refreshTokens(id: number, refreshToken: string) {
        const user = await this.userService.findById(id);
        if (!user || !user.refreshToken || !user.refreshTokenExpiresAt) {
            throw new UnauthorizedException(`REFRESH_TOKEN_MISSING`);
        }

        // Check if refresh token is expired first
        if (new Date() > user.refreshTokenExpiresAt) {
            throw new UnauthorizedException(`REFRESH_TOKEN_EXPIRED`);
        }

        try {
            // Verify the refresh token with ignoreExpiration: true for access tokens
            // but we already checked expiration above for refresh tokens
            await this.jwtService.verifyAsync(refreshToken, {
                secret: process.env.JWT_SECRET,
                ignoreExpiration: false,
            });
        } catch (error) {
            void error;
            throw new UnauthorizedException(`REFRESH_TOKEN_INVALID`);
        }

        const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
        if (!isValid) {
            throw new UnauthorizedException(`REFRESH_TOKEN_INVALID`);
        }
        return this.generateTokens({ id: user.id, username: user.username, role: user.role }, false);
    }

    async logout(id: number) {
        await this.userService.clearRefreshToken(id);
        return true;
    }
}
