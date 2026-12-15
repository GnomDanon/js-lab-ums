import { Throttle } from '@nestjs/throttler';

export const SensitiveRateLimit = () => Throttle({ default: { limit: 12, ttl: 60000 } });
