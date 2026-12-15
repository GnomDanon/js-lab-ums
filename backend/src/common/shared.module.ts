import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { secret } from './config';
import { Db } from '../database/db.service';
import { AuthGuard } from '../session/auth.guard';
import { SessionService } from '../session/session.service';
import { ActionService } from './action.service';

@Module({
	imports: [JwtModule.register({ secret })],
	providers: [Db, ActionService, SessionService, AuthGuard],
	exports: [Db, ActionService, SessionService, AuthGuard, JwtModule],
})
export class SharedModule {
}
