import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';

@Injectable()
export class PdfRenderService {
    async renderToPdf(html: string): Promise<Buffer> {
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'networkidle0' });
            const pdf = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '18mm', bottom: '16mm', left: '15mm', right: '15mm' },
                displayHeaderFooter: true,
                headerTemplate: '<div></div>',
                footerTemplate:
                    '<div style="font-size:9px;width:100%;text-align:center;color:#888;">' +
                    'Page <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
            });
            return Buffer.from(pdf);
        } finally {
            await browser.close();
        }
    }
}
