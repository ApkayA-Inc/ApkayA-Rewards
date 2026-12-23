import { registerDecorator, ValidationOptions } from 'class-validator';

const POSTGRES_BIGINT_MAX = 9223372036854775807n;

export function IsPositivePostgresBigInt(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isPositivePostgresBigInt',
      target: target.constructor,
      propertyName: propertyKey.toString(),
      options,
      validator: {
        validate(value: unknown) {
          if (typeof value !== 'string' || value.length > 19 || !/^[1-9][0-9]*$/.test(value)) return false;
          try {
            return BigInt(value) <= POSTGRES_BIGINT_MAX;
          } catch {
            return false;
          }
        },
        defaultMessage() {
          return 'rewardAmount must be a positive integer within the PostgreSQL BIGINT range.';
        },
      },
    });
  };
}
