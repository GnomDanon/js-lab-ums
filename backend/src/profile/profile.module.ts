import { Module } from '@nestjs/common';
import { SharedModule } from '../common/shared.module';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';

@Module({
	imports: [SharedModule],
	controllers: [ProfileController],
	providers: [ProfileService],
})
export class ProfileModule {
}
