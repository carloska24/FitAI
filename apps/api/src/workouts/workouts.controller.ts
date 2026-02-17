import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WorkoutsService } from './workouts.service';
import { LogSetDto } from './dto/log-set.dto';

@Controller('workouts')
@UseGuards(AuthGuard('jwt'))
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Get('today')
  async getToday(@Request() req: any) {
    return this.workoutsService.getTodayWorkout(req.user.userId);
  }

  @Post('log-set')
  async logSet(
    @Body() body: LogSetDto,
    @Request() req: any,
  ) {
    return this.workoutsService.registerSet(req.user.userId, body);
  }
}
