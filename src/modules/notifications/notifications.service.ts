import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './notification.entity';
import { User } from '../users/user.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepo: Repository<Notification>,
  ) {}

  async create(
    user: User,
    type: NotificationType,
    title: string,
    message: string,
    orderId?: string,
  ): Promise<Notification> {
    const notification = this.notificationsRepo.create({
      userId: user.id,
      type,
      title,
      message,
      orderId,
    });
    return this.notificationsRepo.save(notification);
  }

  async findAll(user: User): Promise<Notification[]> {
    return this.notificationsRepo.find({
      where: { userId: user.id },
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(id: string, user: User): Promise<void> {
    await this.notificationsRepo.update({ id, userId: user.id }, { isRead: true });
  }
}