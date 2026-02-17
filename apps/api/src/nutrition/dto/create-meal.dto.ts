import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { SessionDto } from './session.dto';

export class CreateMealDto extends SessionDto {
  @IsString()
  name!: string;

  @IsArray()
  @IsString({ each: true })
  items!: string[];

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  kcal!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  protein!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  carbs!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  fats!: number;
}
