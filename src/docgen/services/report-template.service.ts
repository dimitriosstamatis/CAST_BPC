import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { ReportViewModel } from './report-view-model';

@Injectable()
export class ReportTemplateService implements OnModuleInit {
    private template!: Handlebars.TemplateDelegate;

    onModuleInit(): void {
        this.registerHelpers();
        const templatePath = path.join(__dirname, '..', 'templates', 'report.hbs');
        const source = fs.readFileSync(templatePath, 'utf-8');
        this.template = Handlebars.compile(source);
    }

    render(viewModel: ReportViewModel): string {
        return this.template(viewModel);
    }

    private registerHelpers(): void {
        Handlebars.registerHelper('join', (value: unknown, separator: unknown) =>
            Array.isArray(value) ? value.filter(Boolean).join(typeof separator === 'string' ? separator : ', ') : '',
        );
        Handlebars.registerHelper('inc', (index: number) => index + 1);
    }
}
