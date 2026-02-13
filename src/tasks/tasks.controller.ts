import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: any, @Request() req) {
    return this.tasksService.create(createTaskDto, req.user);
  }

  @Get()
  findAll(@Request() req) {
    return this.tasksService.findAll(req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.tasksService.findOne(+id, req.user);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: any, @Request() req) {
    return this.tasksService.update(+id, updateTaskDto, req.user);
  }

 @Delete(':id')
async remove(@Param('id') id: string, @Request() req) {
  await this.tasksService.remove(+id, req.user); 
  
}
}