import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { WorkLog } from './work-logs/work-log.entity';
import { WorkLogsModule } from './work-logs/work-logs.module';
import { WorkType } from './work-types/work-type.entity';
import { WorkTypesModule } from './work-types/work-types.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      database: process.env.DB_NAME ?? 'work_journal',
      entities: [WorkType, WorkLog],
      synchronize: true,
    }),
    DatabaseModule,
    WorkTypesModule,
    WorkLogsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
