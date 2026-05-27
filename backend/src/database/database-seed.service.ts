import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkType } from '../work-types/work-type.entity';

const DEFAULT_WORK_TYPES = [
  'Кладка перегородок',
  'Монтаж опалубки',
  'Заливка бетона',
  'Арматурные работы',
  'Штукатурные работы',
  'Монтаж инженерных сетей',
];

@Injectable()
export class DatabaseSeedService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeedService.name);

  constructor(
    @InjectRepository(WorkType)
    private readonly workTypesRepository: Repository<WorkType>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.workTypesRepository.count();
    if (count > 0) {
      return;
    }

    await this.workTypesRepository.save(
      DEFAULT_WORK_TYPES.map((name) => this.workTypesRepository.create({ name })),
    );

    this.logger.log(`Seeded ${DEFAULT_WORK_TYPES.length} work types`);
  }
}
