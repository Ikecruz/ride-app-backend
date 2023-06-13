export const settings = {
    // IN APP FUNCTIONS
    INACTIVE_USER_WAIT: '2', // in weeks
    PAGE_SIZE: '100',
    DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE: '6', // in Kilometer
    DEFAULT_DRIVERS_CREDIBILITY_SCORE: '100', // Percentage,
    DEFAULT_NIGHT_START_TIME: '7:00pm',
    DEFAULT_NIGHT_END_TIME: '6:00am',
    OTP_DELAY_TIME: '5', //in minutes
    FIRST_OWE_MAIL_SUBJECT: 'Please Pay',
    FIRST_OWE_MAIL_BODY: '{"rawstring":"you are owing"}',
    SECOND_OWE_MAIL_SUBJECT: 'Please Pay up ',
    SECOND_OWE_MAIL_BODY: '{"rawstring":"you are owing"}',
    LAST_OWE_MAIL_SUBJECT: 'Please Pay',
    LAST_OWE_MAIL_BODY: '{"rawstring":"you are owing"}',
    SOS_ACTIVE: 'true',
    SOS_BUTTON: 'true',
    SOS_LOCATION: 'true',
    SOS_AUDIO: 'true',
    SOS_VIDEO: 'true',
    SOS_CALL: 'true',
    // IN APP FUNCTIONS END

    // SOCIAL
    APPLE_STORE_DRIVER_LINK: '',
    PLAY_STORE_DRIVER_LINK: '',
    APPLE_STORE_RIDER_LINK: '',
    PLAY_STORE_RIDER_LINK: '',
    FACEBOOK_LINK: '',
    LINKEDIN_LINK: '',
    INSTAGRAM_LINK: '',
    YOUTUBE_LINK: '',
    PINTEREST_LINK: '',
    SUPPORT_EMAIL: 'dev@example.com',
    // SOCIAL END

    // IN-APP FINANCES
    DRIVER_SERVICE_FARE: '40',
    MINIMUM_WITHDRAWAL_AMOUNT: '1000',
    MAXIMUM_WITHDRAWAL_AMOUNT: '100000',
    MINIMUM_OWED_AMOUNT: '2000',
    MAXIMUM_OWED_AMOUNT: '10000',
    MINIMUM_REFERRAL_AMOUNT: '20000',
    PERCENTAGE_FOR_SECOND_OWE_MAIL: '50',
    MINIMUM_PAYMENT_AMOUNT: '1000',
    // IN-APP FINANCES END

    // PAYMENT
    ACTIVE_PAYMENT_GATEWAY: 'PAYSTACK',
    PAYSTACK_SECRET_KEY: 'redacted',
    PAYSTACK_PUBLIC_KEY: 'redacted',
    FLUTTERWAVE_SECRET_KEY: 'redacted',
    FLUTTERWAVE_PUBLIC_KEY: 'redacted',
    STRIPE_SECRET_KEY: 'redacted',
    STRIPE_PUBLIC_KEY: 'redacted',
    // PAYMENT END
};

export type settingsKey = keyof typeof settings;
