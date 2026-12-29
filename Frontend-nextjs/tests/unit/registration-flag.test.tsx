import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isRegistrationEnabled } from "@/lib/featureFlags";
import LoginPage from "@/app/(auth)/login/page";

vi.mock("next-auth/react", () => ({
    useSession: () => ({ status: "unauthenticated", data: null }),
}));
vi.mock("next/navigation", () => ({
    useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/auth/handleLogin", () => ({ handleLogin: vi.fn() }));
vi.mock("@/lib/auth/handleTokenLogin", () => ({ handleTokenLogin: vi.fn() }));
vi.mock("@/app/(auth)/login/form/modal/RegisterModal", () => ({
    default: () => <div data-testid="register-modal" />,
}));
vi.mock("@/app/(auth)/login/form/modal/ForgotPasswordModal", () => ({ default: () => null }));

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("isRegistrationEnabled", () => {
    it("è disattivata se la variabile manca o non vale 'true'", () => {
        expect(isRegistrationEnabled(undefined)).toBe(false);
        expect(isRegistrationEnabled("false")).toBe(false);
        expect(isRegistrationEnabled("1")).toBe(false);
    });

    it("è attiva solo con 'true'", () => {
        expect(isRegistrationEnabled("true")).toBe(true);
    });
});

describe("LoginPage", () => {
    it("nasconde pulsante e modale di registrazione quando è disattivata", () => {
        vi.stubEnv("NEXT_PUBLIC_REGISTRATION_ENABLED", "false");
        render(<LoginPage />);

        expect(screen.queryByRole("button", { name: "Registrati" })).toBeNull();
        expect(screen.queryByTestId("register-modal")).toBeNull();
        expect(screen.getByRole("button", { name: /Entra come Demo/ })).toBeTruthy();
    });

    it("mostra pulsante e modale di registrazione quando è attiva", () => {
        vi.stubEnv("NEXT_PUBLIC_REGISTRATION_ENABLED", "true");
        render(<LoginPage />);

        expect(screen.getByRole("button", { name: "Registrati" })).toBeTruthy();
        expect(screen.getByTestId("register-modal")).toBeTruthy();
    });
});
