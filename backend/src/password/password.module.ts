import { Module } from '@nestjs/common';
import { SharedModule } from '../common/shared.module';
import { RecoveryController } from './recovery.controller';
import { PasswordController } from './password.controller';
import { PasswordService } from './password.service';

@Module({
	imports: [SharedModule],
	controllers: [PasswordController, RecoveryController],
	providers: [PasswordService],
})
export class PasswordModule {
}
