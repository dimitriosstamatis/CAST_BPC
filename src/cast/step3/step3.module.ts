import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastComponentAnalysisResolver } from './resolvers/cast-component-analysis.resolver';
import { CastComponentAnalysisService } from './services/cast-component-analysis.service';

@Module({
    providers: [CastComponentAnalysisResolver, CastComponentAnalysisService],
    imports: [PrismaModule, AuthModule],
    exports: [CastComponentAnalysisService],
})
export class CastStep3Module {}
