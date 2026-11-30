import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Payments')
@ApiBearerAuth('access-token')
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @ApiOperation({ summary: 'Initier un paiement Mobile Money (Client)' })
  async initiate(
    @CurrentUser() user: User,
    @Body() dto: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiatePayment(dto);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Webhook iPay Money (appelé par iPay)' })
  async handleWebhook(@Body() body: any) {
    // ⚠️ Cette route doit être PUBLIQUE (sans JWT)
    // On la sécurisera plus tard avec une vérification de signature
    console.log('📩 Webhook iPay reçu :', body);
    
    // TODO: Mettre à jour la commande en base (statut payé)
    // On le fera dans la prochaine étape
    
    return { received: true };
  }
}