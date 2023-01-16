export const settings = {
    MINIMUM_REFERRAL_AMOUNT: '20000',
    INACTIVE_USER_WAIT: '2', // in weeks
    PAGE_SIZE: '100',
    DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE: '6', // in Kilometer
};

export type settingsKey = keyof typeof settings;
