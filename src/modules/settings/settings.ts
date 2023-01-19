export const settings = {
    MINIMUM_REFERRAL_AMOUNT: '20000',
    INACTIVE_USER_WAIT: '2', // in weeks
    PAGE_SIZE: '100',
    DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE: '6', // in Kilometer
    // Highest amount a driver can owe the company before (Driver gets barred from picking ride)
    MAXIMUM_OWNED_AMOUNT: '10000'
};

export type settingsKey = keyof typeof settings;
