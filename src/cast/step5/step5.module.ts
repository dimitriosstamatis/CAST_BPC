import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastRecommendationResolver } from './resolvers/cast-recommendation.resolver';
import { CastRecommendationService } from './services/cast-recommendation.service';

@Module({
    providers: [CastRecommendationResolver, CastRecommendationService],
    imports: [PrismaModule, AuthModule],
    exports: [CastRecommendationService],
})
export class CastStep5Module {}