import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastStepStatusResolver } from './resolvers/cast-step-status.resolver';
import { CastStepStatusService } from './services/cast-step-status.service';
import { CastOverviewResolver } from './resolvers/cast-overview.resolver';
import { CastOverviewService } from './services/cast-overview.service';

@Module({
    providers: [CastStepStatusResolver, CastStepStatusService, CastOverviewResolver, CastOverviewService,],
    imports: [PrismaModule, AuthModule],
})
export class CastOverviewModule {}