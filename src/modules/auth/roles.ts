export const PUBLIC_ROLES = {
    RIDER: 'rider',
    DRIVER: 'driver',
};

export const PRIVATE_ROLES = {
    SUPER_ADMIN: 'super-admin',
    ADMIN: 'admin',
    ACCOUNT_OFFICER: 'account-officer',
    SUPERVISOR: 'supervisor',
};

export type PublicRole = (typeof PUBLIC_ROLES)[keyof typeof PUBLIC_ROLES];
export type PrivateRole = (typeof PRIVATE_ROLES)[keyof typeof PRIVATE_ROLES];

export const roles = {
    ...PUBLIC_ROLES,
    ...PRIVATE_ROLES,
};

export type Role = PublicRole | PrivateRole;

export namespace PUBLIC_ROLES_NAMESPACE {
    export type DRIVER = 'driver';
    export type RIDER = 'rider';
}
