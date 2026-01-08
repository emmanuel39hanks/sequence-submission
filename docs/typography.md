# Typography System

## Font Families
1.  **Headings (Display)**:
    *   **Original**: "Denim INK WD"
    *   **Replacement**: `Inter` (Tight tracking, bold weights) or `Geist Sans` (default Next.js).
    *   **Style**: Bold, minimal letter spacing, modern grotesque.

2.  **Body**:
    *   **Original**: "Denim INK WD" / "Inter"
    *   **Replacement**: `Geist Sans` or `Inter`.
    *   **Style**: Clean, readable, good line height.

3.  **Technical / Accent (Buttons, Labels)**:
    *   **Original**: "DM Mono"
    *   **Replacement**: `DM Mono` (Google Font).
    *   **Usage**: Button text, small caps labels, technical data display.

## Hierarchy
- **H1**: Large, bold, tight tracking. Color: Black.
- **H2/H3**: Medium bold. Color: Black.
- **Body**: Regular weight. Color: Slate Grey (#5B5E6C).
- **Button Text**: Monospace, Uppercase or Sentence case depending on context (Extend.ai uses sentence/title case).

## Integration
Load `DM Mono` via `next/font/google`.
