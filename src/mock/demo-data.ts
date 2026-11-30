export type MockUser = {
    id: number;
    email: string;
    phone: string;
    password: string;
    first_name: string;
    last_name: string;
    roles: string[];
    account_balance: number;
};

export type MockTrip = {
    id: number;
    rider_id: number;
    driver_id: number;
    status: string;
    pickup: string;
    destination: string;
    fare: number;
};

export type MockTransaction = {
    id: number;
    user_id: number;
    amount: number;
    type: 'credit' | 'debit';
    created_at: string;
};

export type MockDb = {
    users: MockUser[];
    trips: MockTrip[];
    transactions: MockTransaction[];
};

export const DEMO_PASSWORD = 'password123';

export function createDemoData(): MockDb {
    return {
        users: [
            {
                id: 1,
                email: 'rider@example.com',
                phone: '08000000001',
                password: DEMO_PASSWORD,
                first_name: 'Riley',
                last_name: 'Rider',
                roles: ['rider'],
                account_balance: 50,
            },
            {
                id: 2,
                email: 'driver@example.com',
                phone: '08000000002',
                password: DEMO_PASSWORD,
                first_name: 'Drew',
                last_name: 'Driver',
                roles: ['driver'],
                account_balance: 120,
            },
        ],
        trips: [
            {
                id: 1,
                rider_id: 1,
                driver_id: 2,
                status: 'completed',
                pickup: 'Central Station',
                destination: 'City Library',
                fare: 18.5,
            },
            {
                id: 2,
                rider_id: 1,
                driver_id: 2,
                status: 'ongoing',
                pickup: 'Harbor Market',
                destination: 'North Campus',
                fare: 12,
            },
        ],
        transactions: [
            {
                id: 1,
                user_id: 1,
                amount: 50,
                type: 'credit',
                created_at: '2024-01-01T00:00:00.000Z',
            },
        ],
    };
}
