import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type TodayExercise = {
  id: string;
  name: string;
  doneSets: number;
  totalSets: number;
  lastPerformance: string;
  target: string;
  previous: string;
};

@Injectable()
export class WorkoutsService {
  constructor(private prisma: PrismaService) {}

  async getTodayWorkout(userId: string) {
    const dayRange = this.getTodayRange();
    const workout = await this.prisma.workout.findFirst({
      where: { isActive: true, userId },
      orderBy: { createdAt: 'desc' },
      include: {
        days: {
          include: {
            exercises: true,
          },
        },
      },
    });

    const fallbackExercises: TodayExercise[] = [
      {
        id: 'bench-press',
        name: 'Supino Reto',
        doneSets: 3,
        totalSets: 4,
        lastPerformance: '80kg x 8',
        target: '4x6-8 @ 82.5kg',
        previous: '80kg x 8 / 8 / 7 / 6',
      },
      {
        id: 'shoulder-press',
        name: 'Desenvolvimento',
        doneSets: 1,
        totalSets: 3,
        lastPerformance: '26kg x 10',
        target: '3x8-10 @ 28kg',
        previous: '26kg x 10 / 9 / 8',
      },
      {
        id: 'incline-db',
        name: 'Supino Inclinado',
        doneSets: 0,
        totalSets: 3,
        lastPerformance: '32kg x 9',
        target: '3x8-10 @ 34kg',
        previous: '32kg x 9 / 8 / 8',
      },
    ];
    const fallbackSetMap = await this.getFallbackSetMap(
      userId,
      dayRange.start,
      dayRange.end,
    );
    const fallbackExercisesWithProgress = fallbackExercises.map((exercise) => {
      const setCount = fallbackSetMap.get(exercise.name) ?? 0;
      return {
        ...exercise,
        doneSets: Math.min(exercise.totalSets, setCount),
      };
    });

    if (!workout || workout.days.length === 0) {
      const exercises = fallbackExercisesWithProgress;
      const totalSets = exercises.reduce(
        (sum, exercise) => sum + exercise.totalSets,
        0,
      );
      const doneSets = exercises.reduce(
        (sum, exercise) => sum + exercise.doneSets,
        0,
      );

      return {
        sessionName: 'PUSH DAY',
        focus: 'peito, ombro e triceps',
        doneSets,
        totalSets,
        exercises,
      };
    }

    const firstDay = workout.days[0];
    const exerciseIds = firstDay.exercises.map((exercise) => exercise.id);
    const logs = await this.prisma.exerciseLog.findMany({
      where: {
        userId,
        performedAt: { gte: dayRange.start, lte: dayRange.end },
        OR: [{ exerciseId: { in: exerciseIds } }, { exerciseId: null }],
      },
      orderBy: { performedAt: 'asc' },
    });

    const countByExerciseId = new Map<string, number>();
    const latestByExerciseId = new Map<string, string>();
    for (const log of logs) {
      if (!log.exerciseId) continue;
      countByExerciseId.set(
        log.exerciseId,
        (countByExerciseId.get(log.exerciseId) ?? 0) + 1,
      );
      latestByExerciseId.set(
        log.exerciseId,
        `${log.loadPerformed}kg x ${log.repsPerformed}`,
      );
    }

    const exercises = firstDay.exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.exerciseName,
      doneSets: Math.min(
        exercise.targetSets,
        countByExerciseId.get(exercise.id) ?? 0,
      ),
      totalSets: exercise.targetSets,
      lastPerformance:
        latestByExerciseId.get(exercise.id) ??
        `${exercise.targetLoad ?? 0}kg x ${exercise.targetRepsMax}`,
      target: `${exercise.targetSets}x${exercise.targetRepsMin}-${exercise.targetRepsMax} @ ${exercise.targetLoad ?? 0}kg`,
      previous: `${exercise.targetLoad ?? 0}kg x ${exercise.targetRepsMax} / ${exercise.targetRepsMax - 1}`,
    }));

    const totalSets = exercises.reduce(
      (sum, exercise) => sum + exercise.totalSets,
      0,
    );
    const doneSets = exercises.reduce(
      (sum, exercise) => sum + exercise.doneSets,
      0,
    );

    return {
      sessionName: firstDay.name.toUpperCase(),
      focus: 'sessao ativa',
      doneSets,
      totalSets,
      exercises,
    };
  }

  async registerSet(
    userId: string,
    input: { exerciseId: string; load: number; reps: number },
  ) {
    const today = await this.getTodayWorkout(userId);
    const exercise = today.exercises.find(
      (item) => item.id === input.exerciseId,
    );

    if (!exercise) {
      return { ok: false, message: 'exercise_not_found' };
    }

    const dayRange = this.getTodayRange();
    const logWhereOr: Array<{ exerciseId: string } | { exerciseName: string }> =
      [{ exerciseName: exercise.name }];
    if (this.isUuid(exercise.id)) {
      logWhereOr.unshift({ exerciseId: exercise.id });
    }
    const existingCount = await this.prisma.exerciseLog.count({
      where: {
        userId,
        performedAt: { gte: dayRange.start, lte: dayRange.end },
        OR: logWhereOr,
      },
    });

    await this.prisma.exerciseLog.create({
      data: {
        userId,
        exerciseId: this.isUuid(exercise.id) ? exercise.id : null,
        exerciseName: exercise.name,
        setNumber: existingCount + 1,
        loadPerformed: input.load,
        repsPerformed: input.reps,
        isSynced: false,
      },
    });

    const updatedToday = await this.getTodayWorkout(userId);
    return {
      ok: true,
      exerciseId: exercise.id,
      doneSets: Math.min(exercise.totalSets, existingCount + 1),
      today: updatedToday,
    };
  }

  private getTodayRange() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }

  private async getFallbackSetMap(userId: string, start: Date, end: Date) {
    const logs = await this.prisma.exerciseLog.findMany({
      where: {
        userId,
        performedAt: { gte: start, lte: end },
      },
      orderBy: { performedAt: 'asc' },
    });
    const map = new Map<string, number>();
    for (const log of logs) {
      map.set(log.exerciseName, (map.get(log.exerciseName) ?? 0) + 1);
    }
    return map;
  }
}
