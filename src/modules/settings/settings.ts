export const settings = {
    MINIMUM_REFERRAL_AMOUNT: '20000',
    INACTIVE_USER_WAIT: '2', // in weeks
    PAGE_SIZE: '100',
    DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE: '6', // in Kilometer
    MAXIMUM_OWED_AMOUNT: '10000', // Highest amount a driver can owe the company before (Driver gets barred from picking ride)
    DEFAULT_DRIVERS_CREDIBILITY_SCORE: '100', // Percentage,
    DEFAULT_NIGHT_START_TIME: '7:00pm',
    DEFAULT_NIGHT_END_TIME: '6:00am',
    
    CURRENT_GATEWAY:'PAYSTACK',
    
    PAYSTACK_MODE:'TEST',
    PAYSTACK_SECRET_KEY:'redacted',
    PAYSTACK_PUBLIC_KEY: 'DKLDD',
    PAYSTACK_TEST_SECRET_KEY:'jdkdkdkd',
    PAYSTACK_TEST_PUBLIC_KEY:'DKLDD',
    
    FLUTTERWAVE_MODE:'TEST',
    FLUTTERWAVE_SECRET_KEY:'redacted',
    FLUTTERWAVE_PUBLIC_KEY: 'DKLDD',
    FLUTTERWAVE_TEST_SECRET_KEY:'jdkdkdkd',
    FLUTTERWAVE_TEST_PUBLIC_KEY:'DKLDD',
    
    STRIPE_MODE:'TEST',
    STRIPE_SECRET_KEY:'redacted',
    STRIPE_PUBLIC_KEY: 'DKLDD',
    STRIPE_TEST_SECRET_KEY:'jdkdkdkd',
    STRIPE_TEST_PUBLIC_KEY:'DKLDD',
};

export type settingsKey = keyof typeof settings;
