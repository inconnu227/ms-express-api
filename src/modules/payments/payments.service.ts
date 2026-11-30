import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';

// Type pour la réponse d'iPay Money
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

  constructor(private readonly httpService: HttpService) {}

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

      this.logger.log(`💳 Initiation paiement iPay pour ${dto.orderId}...`);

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

      this.logger.log(`✅ Paiement initié : ${response.data.reference}`);
      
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
}