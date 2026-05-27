import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateWorkTypeDto } from './dto/create-work-type.dto';
import { UpdateWorkTypeDto } from './dto/update-work-type.dto';
import { WorkType } from './work-type.entity';

@Injectable()
export class WorkTypesService {
  constructor(
    @InjectRepository(WorkType)
    private readonly workTypesRepository: Repository<WorkType>,
  ) {}

  findAll(): Promise<WorkType[]> {
    return this.workTypesRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<WorkType> {
    const workType = await this.workTypesRepository.findOne({ where: { id } });
    if (!workType) {
      throw new NotFoundException('Вид работ не найден');
    }
    return workType;
  }

  async create(dto: CreateWorkTypeDto): Promise<WorkType> {
    const existing = await this.workTypesRepository.findOne({
      where: { name: dto.name.trim() },
    });
    if (existing) {
      throw new ConflictException('Вид работ с таким названием уже существует');
    }

    const workType = this.workTypesRepository.create({
      name: dto.name.trim(),
    });
    return this.workTypesRepository.save(workType);
  }

  async update(id: string, dto: UpdateWorkTypeDto): Promise<WorkType> {
    const workType = await this.findOne(id);

    if (dto.name !== undefined) {
      const trimmedName = dto.name.trim();
      const existing = await this.workTypesRepository.findOne({
        where: { name: trimmedName },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(
          'Вид работ с таким названием уже существует',
        );
      }
      workType.name = trimmedName;
    }

    return this.workTypesRepository.save(workType);
  }

  async remove(id: string): Promise<void> {
    const workType = await this.workTypesRepository.findOne({
      where: { id },
      relations: { workLogs: true },
    });

    if (!workType) {
      throw new NotFoundException('Вид работ не найден');
    }

    if (workType.workLogs.length > 0) {
      throw new ConflictException(
        'Нельзя удалить вид работ, используемый в журнале',
      );
    }

    await this.workTypesRepository.remove(workType);
  }
}
