import { Module } from '@nestjs/common';
import { SharedModule } from '../common/shared.module';
import { PasskeyService } from './passkey.service';
import { PasskeyController } from './passkey.controller';

@Module({
	imports: [SharedModule],
	controllers: [PasskeyController],
	providers: [PasskeyService],
})
export class PasskeyModule {
}
