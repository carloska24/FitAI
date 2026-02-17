import { IsIn, IsString, MinLength } from 'class-validator';
import { SESSION_KEYS } from './session.dto';
import type { SessionKey } from './session.dto';

export class AiSuggestComboDto {
  @IsIn(SESSION_KEYS)
  session!: SessionKey;

  @IsString()
  @MinLength(4)
  prompt!: string;
}
