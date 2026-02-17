import { IsIn } from 'class-validator';

export const SESSION_KEYS = ['Cafe', 'Almoco', 'Janta', 'Lanche'] as const;
export type SessionKey = (typeof SESSION_KEYS)[number];

export class SessionDto {
  @IsIn(SESSION_KEYS)
  session!: SessionKey;
}
