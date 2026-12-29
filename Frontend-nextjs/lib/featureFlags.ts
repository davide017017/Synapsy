// NEXT_PUBLIC_* viene sostituita a build time: va letta con il nome letterale, non in modo dinamico.
export function isRegistrationEnabled(value: string | undefined = process.env.NEXT_PUBLIC_REGISTRATION_ENABLED): boolean {
    return value === "true";
}
