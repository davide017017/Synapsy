// Casi tabellari e precedenza (avatarUrl > email > iniziali)

import { test, expect } from "@playwright/test";
import getAvatarUrl from "../src/utils/avatar";

type Case = {
    name: string;
    input: any;
    assert: (url: string) => void;
};

const cases: Case[] = [
    {
        name: "usa avatarUrl se presente",
        input: { avatarUrl: "/images/avatars/avatar_01_boy.webp" },
        assert: (url) => expect(url).toContain("avatar_01_boy.webp"),
    },
    {
        name: "fallback a gravatar se fornita email",
        input: { email: "example@example.com" },
        assert: (url) => expect(url).toContain("gravatar.com/avatar"),
    },
    {
        name: "fallback a iniziali se mancano avatar/email",
        input: { name: "Mario", surname: "Rossi" },
        assert: (url) => {
            expect(url.startsWith("data:image/svg+xml")).toBeTruthy();
            // (opzionale) verifica iniziali "MR" nell'SVG se previste dalla funzione:
            expect(decodeURIComponent(url)).toMatch(/M\s*R/);
        },
    },
];

for (const c of cases) {
    test(c.name, () => {
        const url = getAvatarUrl(c.input);
        c.assert(url);
    });
}

test("precedenza: avatarUrl > email > iniziali", () => {
    const both = getAvatarUrl({
        avatarUrl: "/images/avatars/custom.webp",
        email: "example@example.com",
        name: "Mario",
        surname: "Rossi",
    });
    expect(both).toContain("custom.webp"); // vince avatarUrl

    const emailOnly = getAvatarUrl({ email: "example@example.com", name: "Mario" });
    expect(emailOnly).toContain("gravatar.com/avatar"); // poi gravatar

    const initialsOnly = getAvatarUrl({ name: "Mario", surname: "Rossi" });
    expect(initialsOnly.startsWith("data:image/svg+xml")).toBeTruthy(); // infine SVG iniziali
});
