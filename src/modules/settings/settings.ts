export const settings = {
    MINIMUM_REFERRAL_AMOUNT: '20000',
    INACTIVE_USER_WAIT: '2', // in weeks
    PAGE_SIZE: '100',
    DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE: '6', // in Kilometer
    // Highest amount a driver can owe the company before (Driver gets barred from picking ride)
    MAXIMUM_OWED_AMOUNT: '10000',
    DEFAULT_DRIVERS_CREDIBILITY_SCORE: '100', // Percentage,
    DEFAULT_NIGHT_START_TIME:'7:00pm',
    DEFAULT_NIGHT_END_TIME:'6:00am',
    MINIMUM_OWED_AMOUNT:'2000',
    FIRST_OWE_MAIL_SUBJECT:'Please Pay',
    FIRST_OWE_MAIL_BODY:'You Are Owing',
    SECOND_OWE_MAIL_SUBJECT:'Please Pay up ',
    SECOND_OWE_MAIL_BODY:'You will be stopped',
    LAST_OWE_MAIL_SUBJECT:'Please Pay',
    LAST_OWE_MAIL_BODY:'You can not accept cash rides',
    PERCENTAGE_FOR_SECOMD_OWE_MAIL:'50'
};

export type settingsKey = keyof typeof settings;
