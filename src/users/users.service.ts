import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

async create(email: string, name: string, password: string): Promise<Partial<User>> {
  if (!password || password.trim() === '') {
    throw new BadRequestException('Password is required');
  }

  const existing = await this.usersRepository.findOne({ where: { email } });
  if (existing) {
    throw new BadRequestException('Email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = this.usersRepository.create({ email, name, password: hashedPassword });
  const saved = await this.usersRepository.save(user);

  const { password: _, ...safeUser } = saved;
  return safeUser;
}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['tasks'] });
  }

  async findOne(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }
}