import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { GenerateReportDto } from './reports.dto';

@Controller()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('reports/weekly')
  async getWeeklyReports() {
    return this.reportsService.getReports('WEEKLY');
  }

  @Get('reports/monthly')
  async getMonthlyReports() {
    return this.reportsService.getReports('MONTHLY');
  }

  @Get('reports/yearly')
  async getYearlyReports() {
    return this.reportsService.getReports('YEARLY');
  }

  @Post('reports/generate')
  async generateReport(@Body() dto: GenerateReportDto) {
    return this.reportsService.generateReport(dto);
  }

  @Get('admin/analytics')
  async getAdminAnalytics() {
    return this.reportsService.getAdminAnalytics();
  }

  // Placeholder endpoints returning JSON data that the client-side jsPDF and Papa Parse will read.
  @Get('reports/export-pdf')
  async exportPdfData() {
    return this.reportsService.getReports('WEEKLY');
  }

  @Get('reports/export-csv')
  async exportCsvData() {
    return this.reportsService.getReports('WEEKLY');
  }
}
