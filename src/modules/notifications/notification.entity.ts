import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../users/user.entity';

export enum NotificationType {
  ORDER_ACCEPTED = 'order_accepted',
  ORDER_DELIVERED = 'order_delivered',
  CHAT_MESSAGE = 'chat_message',
}

@Entity('notifications')
export class Notification {
  @ApiProperty({ description: 'ID unique' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Index()
  @Column({ type: 'uuid' })
  userId: string;

  @ApiProperty({ enum: NotificationType })
  @Column({ type: 'varchar', length: 30 })
  type: NotificationType;

  @ApiProperty({ description: 'Titre de la notification' })
  @Column({ type: 'varchar', length: 100 })
  title: string;

  @ApiProperty({ description: 'Message de la notification' })
  @Column({ type: 'text' })
  message: string;

  @ApiProperty({ description: 'ID de la commande liée', required: false })
  @Column({ type: 'uuid', nullable: true })
  orderId?: string;

  @ApiProperty({ description: 'Lue ?', default: false })
  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;
}