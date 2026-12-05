// Backend (filipio/athletics-backend) has no news/calendar endpoints yet.
// Set NEXT_PUBLIC_USE_MOCK_API=false once they exist to hit the real API.
export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== 'false';

export function mockDelay<T>(value: T, ms = 300): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
