import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsIn, Min } from 'class-validator';

export class InitiatePaymentDto {
  @ApiProperty({ example: 1500, description: 'Montant en FCFA (min 100)' })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiProperty({ example: '40410000000', description: 'Numéro de téléphone du client' })
  @IsString()
  phone: string;

  @ApiProperty({ 
    example: 'mobile', 
    enum: ['mobile', 'nita_online', 'amanata'],
    description: 'Type de paiement : mobile (Airtel/Wave), nita_online (MyNita), amanata (Amana)' 
  })
  @IsString()
  @IsIn(['mobile', 'nita_online', 'amanata'])
  operator: string;

  @ApiProperty({ example: 'MS-ABC123', description: 'Référence unique de la commande' })
  @IsString()
  orderId: string;
}