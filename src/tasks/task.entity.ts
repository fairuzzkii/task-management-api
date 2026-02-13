import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../users/user.entity';  

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: 'PENDING' })
  status: string;

 @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
  user: Relation<User>;

  @Column()
  userId: number;
}