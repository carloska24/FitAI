import { Type } from 'class-transformer';
import { IsNumber, IsString, Min } from 'class-validator';

export class LogSetDto {
  @IsString()
  exerciseId!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  load!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  reps!: number;
}
