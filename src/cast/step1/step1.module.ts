import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastLossResolver } from './resolvers/cast-loss.resolver';
import { CastLossService } from './services/cast-loss.service';
import { CastHazardResolver } from './resolvers/cast-hazard.resolver';
import { CastHazardService } from './services/cast-hazard.service';
import { CastSafetyConstraintResolver } from './resolvers/cast-safety-constraint.resolver';
import { CastSafetyConstraintService } from './services/cast-safety-constraint.service';
import { CastProximateEventResolver } from './resolvers/cast-proximate-event.resolver';
import { CastProximateEventService } from './services/cast-proximate-event.service';
import { SystemResolver } from './resolvers/system.resolver';
import { SystemService } from './services/system.service';
import { ProjectResolver } from './resolvers/project.resolver';
import { ProjectService } from './services/project.service';

@Module({
    providers: [
        CastLossResolver, CastLossService,
        CastHazardResolver, CastHazardService,
        CastSafetyConstraintResolver, CastSafetyConstraintService,
        CastProximateEventResolver, CastProximateEventService,
        SystemResolver, SystemService,
        ProjectResolver, ProjectService,
    ],
    imports: [PrismaModule, AuthModule],
    exports: [
        CastLossService,
        CastHazardService,
        CastSafetyConstraintService,
        CastProximateEventService,
        SystemService,
        ProjectService,
    ],
})
export class CastStep1Module {}