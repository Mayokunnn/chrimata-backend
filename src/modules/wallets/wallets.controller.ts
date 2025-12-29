import { Controller } from '@nestjs/common';
import { WalletsService } from './wallets.service';

@Controller({ version: '1', path: 'wallets' })
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}
}
