import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WorkType } from '../work-types/work-type.entity';

@Entity('work_logs')
export class WorkLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'date', name: 'work_date' })
  workDate!: string;

  @Column({ name: 'work_type_id' })
  workTypeId!: string;

  @ManyToOne(() => WorkType, (workType) => workType.workLogs, { eager: true })
  @JoinColumn({ name: 'work_type_id' })
  workType!: WorkType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  volume!: string;

  @Column()
  unit!: string;

  @Column({ name: 'executor_name' })
  executorName!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
