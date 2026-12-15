import { Module } from '@nestjs/common';
import { SharedModule } from '../common/shared.module';
import { GoogleProvider } from './google.provider';
import { GoogleService } from './google.service';
import { GoogleController } from './google.controller';

@Module({
	imports: [SharedModule],
	controllers: [GoogleController],
	providers: [GoogleService, GoogleProvider],
})
export class GoogleModule {
}
