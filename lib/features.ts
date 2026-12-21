/**
 * Signing up needs the verification email, which the backend cannot send
 * yet. Unless NEXT_PUBLIC_REGISTRATION_OPEN is `true` at build time, the
 * registration form and its links are replaced with a short note.
 */
export const REGISTRATION_OPEN =
    process.env.NEXT_PUBLIC_REGISTRATION_OPEN === 'true';
