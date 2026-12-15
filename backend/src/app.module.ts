import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { SharedModule } from './common/shared.module';
import { HealthController } from './health/health.controller';
import { AuthModule } from './auth/auth.module';
import { ProfileModule } from './profile/profile.module';
import { PasswordModule } from './password/password.module';
import { GoogleModule } from './google/google.module';
import { PasskeyModule } from './passkeys/passkey.module';

@Module({
	imports: [
		ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
		SharedModule,
		AuthModule,
		ProfileModule,
		PasswordModule,
		GoogleModule,
		PasskeyModule,
	],
	controllers: [HealthController],
	providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {
}
