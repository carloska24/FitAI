import { IsArray, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { SESSION_KEYS } from './session.dto';
import type { SessionKey } from './session.dto';

export class AiGenerateMealArtDto {
  @IsIn(SESSION_KEYS)
  session!: SessionKey;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  items?: string[];
}
