export const settings = {
    MINIMUM_REFERRAL_AMOUNT: '20000',
    CURRENT_GATEWAY:'PAYSTACK',
    PAYSTACK_MODE:'TEST',
    PAYSTACK_SECRET_KEY:'redacted',
    PAYSTACK_TEST_SECRET_KEY:'jdkdkdkd',
    PAYSTACK_TEST_PUBLIC_KEY:'DKLDD',
    PAYSTACK_PUBLIC_KEY:'DKLDD',
};

export type settingsKey = keyof typeof settings
