import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkType } from '../work-types/work-type.entity';
import { CreateWorkLogDto } from './dto/create-work-log.dto';
import { QueryWorkLogsDto } from './dto/query-work-logs.dto';
import { UpdateWorkLogDto } from './dto/update-work-log.dto';
import { WorkLog } from './work-log.entity';

@Injectable()
export class WorkLogsService {
  constructor(
    @InjectRepository(WorkLog)
    private readonly workLogsRepository: Repository<WorkLog>,
    @InjectRepository(WorkType)
    private readonly workTypesRepository: Repository<WorkType>,
  ) {}

  async findAll(query: QueryWorkLogsDto): Promise<WorkLog[]> {
    const qb = this.workLogsRepository
      .createQueryBuilder('workLog')
      .leftJoinAndSelect('workLog.workType', 'workType');

    const { from, to } = this.resolveDateRange(query);

    if (from) {
      qb.andWhere('workLog.workDate >= :from', { from });
    }

    if (to) {
      qb.andWhere('workLog.workDate <= :to', { to });
    }

    qb.orderBy('workLog.workDate', query.sort === 'asc' ? 'ASC' : 'DESC');
    qb.addOrderBy('workLog.createdAt', 'DESC');

    return qb.getMany();
  }

  async findOne(id: string): Promise<WorkLog> {
    const workLog = await this.workLogsRepository.findOne({ where: { id } });
    if (!workLog) {
      throw new NotFoundException('Запись журнала не найдена');
    }
    return workLog;
  }

  async create(dto: CreateWorkLogDto): Promise<WorkLog> {
    await this.ensureWorkTypeExists(dto.workTypeId);
    this.ensureWorkDateNotInFuture(dto.workDate);

    const workLog = this.workLogsRepository.create({
      workDate: dto.workDate,
      workTypeId: dto.workTypeId,
      volume: dto.volume.toFixed(2),
      unit: dto.unit,
      executorName: dto.executorName.trim(),
    });

    return this.workLogsRepository.save(workLog);
  }

  async update(id: string, dto: UpdateWorkLogDto): Promise<WorkLog> {
    const workLog = await this.findOne(id);

    if (dto.workTypeId !== undefined) {
      await this.ensureWorkTypeExists(dto.workTypeId);
      workLog.workTypeId = dto.workTypeId;
    }

    if (dto.workDate !== undefined) {
      this.ensureWorkDateNotInFuture(dto.workDate);
      workLog.workDate = dto.workDate;
    }

    if (dto.volume !== undefined) {
      workLog.volume = dto.volume.toFixed(2);
    }

    if (dto.unit !== undefined) {
      workLog.unit = dto.unit;
    }

    if (dto.executorName !== undefined) {
      workLog.executorName = dto.executorName.trim();
    }

    return this.workLogsRepository.save(workLog);
  }

  async remove(id: string): Promise<void> {
    const workLog = await this.findOne(id);
    await this.workLogsRepository.remove(workLog);
  }

  private async ensureWorkTypeExists(workTypeId: string): Promise<void> {
    const workType = await this.workTypesRepository.findOne({
      where: { id: workTypeId },
    });
    if (!workType) {
      throw new BadRequestException('Указан несуществующий вид работ');
    }
  }

  private ensureWorkDateNotInFuture(workDate: string): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parsedDate = new Date(workDate);
    parsedDate.setHours(0, 0, 0, 0);

    if (parsedDate > today) {
      throw new BadRequestException('Дата выполнения не может быть в будущем');
    }
  }

  private resolveDateRange(query: QueryWorkLogsDto): {
    from?: string;
    to?: string;
  } {
    if (!query.period) {
      return { from: query.from, to: query.to };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const to = this.formatDate(today);

    if (query.period === 'today') {
      return { from: to, to };
    }

    const fromDate = new Date(today);

    if (query.period === 'week') {
      fromDate.setDate(fromDate.getDate() - 6);
    }

    if (query.period === 'month') {
      fromDate.setDate(fromDate.getDate() - 29);
    }

    return { from: this.formatDate(fromDate), to };
  }

  private formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}
