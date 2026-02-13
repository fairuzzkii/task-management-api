import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: any, user: any): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      userId: user.userId,
    });

    return (await this.taskRepository.save(task)) as unknown as Task;
  }

  async findAll(user: any): Promise<Task[]> {
    return this.taskRepository.find({ where: { userId: user.userId } });
  }

  async findOne(id: number, user: any): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.userId !== user.userId) throw new ForbiddenException('You do not own this task');
    return task;
  }

  async update(id: number, updateTaskDto: any, user: any): Promise<Task> {
    const task = await this.findOne(id, user);
    Object.assign(task, updateTaskDto);
    return this.taskRepository.save(task) as unknown as Task;
  }

  async remove(id: number, user: any): Promise<void> {
  const task = await this.findOne(id, user);
  await this.taskRepository.remove(task);
  
}
}