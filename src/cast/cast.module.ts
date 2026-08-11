import { Module } from '@nestjs/common';
import { CastStep1Module } from './step1/step1.module';
import { CastStep2Module } from './step2/step2.module';
import { CastStep3Module } from './step3/step3.module';
import { CastStep4Module } from './step4/step4.module';
import { CastStep5Module } from './step5/step5.module';
import { CastOverviewModule } from './overview/overview.module';


@Module({
    providers: [],
    imports: [CastStep1Module, CastStep2Module, CastStep3Module, CastStep4Module, CastStep5Module, CastOverviewModule],
})
export class CastModule {}