import { getIconComponent, type CategoryIconName } from "@/utils/categoryOptions";

type Props = {
    category: { icon?: CategoryIconName; color?: string; type: "entrata" | "spesa" };
    size: number;
};

const MIN_CONTRAST = 3;
const TARGET_CONTRAST = 4;

// Contrasto WCAG rispetto al nero
function contrastOnBlack(rgb: number[]) {
    const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) / 0.05;
}

// Schiarisce solo a schermo i colori troppo scuri per lo sfondo nero (es. Blu Navy)
function getDisplayRgb(category: Props["category"]) {
    let hex = category.color ?? "";
    if (/^#[\da-f]{3}$/i.test(hex)) hex = hex.replace(/[\da-f]/gi, "$&$&");
    if (!/^#[\da-f]{6}$/i.test(hex)) hex = category.type === "entrata" ? "#22c55e" : "#ef4444";

    let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    if (contrastOnBlack(rgb) < MIN_CONTRAST) {
        while (contrastOnBlack(rgb) < TARGET_CONTRAST) rgb = rgb.map((v) => Math.min(255, v * 1.1 + 2));
    }
    return rgb.map(Math.round).join(", ");
}

/** Icona della categoria in un quadratino del suo colore; bordo e alone restano dentro `size`. */
export default function CategoryIconBox({ category, size }: Props) {
    const Icon = getIconComponent(category.icon);
    const rgb = getDisplayRgb(category);
    const iconSize = Math.round(size * 0.62);

    return (
        <span
            aria-hidden="true"
            className="box-border flex shrink-0 items-center justify-center overflow-hidden border border-solid leading-none"
            style={{
                width: size,
                height: size,
                borderRadius: 4,
                color: `rgb(${rgb})`,
                borderColor: `rgb(${rgb})`,
                backgroundColor: `rgba(${rgb}, 0.09)`,
                boxShadow: `inset 0 0 10px rgba(${rgb}, 0.38)`,
            }}
        >
            {category.icon ? (
                <Icon size={iconSize} />
            ) : (
                <span style={{ fontSize: iconSize }}>{category.type === "entrata" ? "⬆️" : "⬇️"}</span>
            )}
        </span>
    );
}
