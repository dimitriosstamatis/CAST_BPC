import { Injectable, NotFoundException } from '@nestjs/common';
import { ProjectService } from 'src/cast/step1/services/project.service';
import { SystemService } from 'src/cast/step1/services/system.service';
import { CastLossService } from 'src/cast/step1/services/cast-loss.service';
import { CastHazardService } from 'src/cast/step1/services/cast-hazard.service';
import { CastSafetyConstraintService } from 'src/cast/step1/services/cast-safety-constraint.service';
import { CastProximateEventService } from 'src/cast/step1/services/cast-proximate-event.service';
import { CastControlStructureService } from 'src/cast/step2/services/cast-control-structure.service';
import { CastComponentAnalysisService } from 'src/cast/step3/services/cast-component-analysis.service';
import { CastSystemicCategoryService } from 'src/cast/step4/services/cast-systemic-category.service';
import { CastRecommendationService } from 'src/cast/step5/services/cast-recommendation.service';
import { ReportStepKey } from '../dtos/generate-report.dto';
import { ControlStructureData, ReportData } from './report-data.types';

@Injectable()
export class ReportDataService {
    constructor(
        private readonly projectService: ProjectService,
        private readonly systemService: SystemService,
        private readonly lossService: CastLossService,
        private readonly hazardService: CastHazardService,
        private readonly safetyConstraintService: CastSafetyConstraintService,
        private readonly proximateEventService: CastProximateEventService,
        private readonly controlStructureService: CastControlStructureService,
        private readonly componentAnalysisService: CastComponentAnalysisService,
        private readonly systemicCategoryService: CastSystemicCategoryService,
        private readonly recommendationService: CastRecommendationService,
    ) {}

    async collect(projectId: number, steps: Set<ReportStepKey>): Promise<ReportData> {
        const project = await this.projectService.findOne(projectId);
        if (!project) {
            throw new NotFoundException('PROJECT_NOT_FOUND');
        }
        const system = await this.systemService.findOne(project.systemId);

        const data: ReportData = {
            project,
            system,
            generatedAt: new Date(),
            steps: Array.from(steps),
        };

        if (steps.has('step1')) {
            const [losses, hazards, safetyConstraints, proximateEvents] = await Promise.all([
                this.lossService.findByProjectId(projectId),
                this.hazardService.findByProjectId(projectId),
                this.safetyConstraintService.findByProjectId(projectId),
                this.proximateEventService.findByProjectId(projectId),
            ]);
            data.step1 = { losses, hazards, safetyConstraints, proximateEvents };
        }
        
        if (steps.has('step2') || steps.has('step3') || steps.has('step5')) {
            const raw = await this.controlStructureService.findByProject(projectId);
            data.controlStructure = raw ? { id: raw.id, data: raw.data as unknown as ControlStructureData } : null;
        }

        if (steps.has('step3')) {
            data.componentAnalyses = await this.componentAnalysisService.findByProjectId(projectId);
        }

        if (steps.has('step4')) {
            data.systemicCategories = await this.systemicCategoryService.findByProjectId(projectId);
        }

        if (steps.has('step5')) {
            data.recommendations = await this.recommendationService.findByProjectId(projectId);
        }

        return data;
    }
}
