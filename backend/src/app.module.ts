import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { ProfileModule } from './profile/profile.module';
import { WeightModule } from './weight/weight.module';
import { TrackerModule } from './tracker/tracker.module';
import { WellnessModule } from './wellness/wellness.module';
import { ReportsModule } from './reports/reports.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    DatabaseModule,
    ProfileModule,
    WeightModule,
    TrackerModule,
    WellnessModule,
    ReportsModule,
    AiModule,
  ],
})
export class AppModule {}
