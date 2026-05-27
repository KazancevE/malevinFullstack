import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { WORK_UNITS } from '../../common/units';

export class CreateWorkLogDto {
  @IsDateString()
  workDate!: string;

  @IsUUID()
  workTypeId!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  volume!: number;

  @IsString()
  @IsIn(WORK_UNITS)
  unit!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(200)
  executorName!: string;
}
