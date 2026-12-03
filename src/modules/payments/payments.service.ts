import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { Order, OrderStatus } from '../orders/order.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notification.entity';

interface IpayResponse {
  reference: string;
  status: string;
  message?: string;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly IPAY_API_URL = 'https://i-pay.money/api/v1/payments';
  private readonly SECRET_KEY = process.env.IPAYMONEY_SECRET_KEY;

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async initiatePayment(dto: InitiatePaymentDto) {
    try {
      const payload = {
        amount: dto.amount,
        currency: 'XOF',
        country: 'NE',
        msisdn: dto.phone,
        transaction_id: dto.orderId,
        customer_name: 'Client MS Express',
      };

      const response = await firstValueFrom(
        this.httpService.post<IpayResponse>(this.IPAY_API_URL, payload, {
          headers: {
            'Authorization': `Bearer ${this.SECRET_KEY}`,
            'Content-Type': 'application/json',
            'Ipay-Payment-Type': dto.operator,
            'Ipay-Target-Environment': process.env.IPAYMONEY_ENVIRONMENT || 'sandbox',
          },
        }),
      );

      return {
        success: true,
        reference: response.data.reference,
        message: 'Paiement initié. Vérifiez votre téléphone.',
      };
    } catch (error: any) {
      this.logger.error('❌ Erreur iPay Money :', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.message || 'Erreur de paiement',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // ─── WEBHOOK : iPay confirme le paiement ────
  async handleWebhook(body: any) {
    const { status, transaction_id } = body; // transaction_id = orderId

    if (status === 'success' && transaction_id) {
      const order = await this.ordersRepo.findOne({
        where: { id: transaction_id },
        relations: ['courier'],
      });

      if (!order) {
        this.logger.error(`Commande ${transaction_id} introuvable`);
        return { received: true };
      }

      // 1. Mettre à jour la commande
      order.isPaid = true;
      order.paidAt = new Date();
      await this.ordersRepo.save(order);
      this.logger.log(`✅ Paiement validé pour la commande ${order.reference}`);

      // 2. Notifier le livreur assigné
      if (order.courier) {
        await this.notificationsService.create(
          order.courier,
          NotificationType.ORDER_ACCEPTED, // On réutilise ce type ou on en crée un "PAYMENT_RECEIVED"
          '💰 Paiement reçu !',
          `Le client a payé ${order.totalPrice.toLocaleString('fr-FR')} FCFA pour la course ${order.reference}.`,
          order.id,
        );
      }
    }

    return { received: true };
  }
}