---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with exceptional design quality. Use when building web components, pages, or applications. Generates creative, polished code that avoids generic AI aesthetics.
target_subagents:
  - frontend-designer
  - frontend-engineer
category: general
---

# Frontend Design

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## Design Thinking

Before coding, understand the context and commit to a BOLD aesthetic direction:

- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick a strong direction: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work — the key is intentionality, not intensity.

Then implement working code (HTML/CSS/JS, React, Vue, etc.) that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

### Typography

Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial, Inter, and Roboto. Opt for distinctive choices that elevate the interface — unexpected, characterful fonts. Pair a distinctive display font with a refined body font.

- Establish a clear type scale (e.g., 1.250 ratio or modular scale) and stick to it.
- Limit to 2 typefaces maximum: one for headings, one for body.
- Use font weight and size for hierarchy, not color alone.
- Minimum body text: 16px (1rem). Line height: 1.5–1.75 for body, 1.1–1.3 for headings.
- Letter-spacing: tighten headings slightly (-0.01em to -0.02em), leave body at default.
- NEVER converge on the same "safe" choices (Space Grotesk, Inter, system fonts) across projects. Every project deserves its own typographic identity.

### Color and Theme

Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.

- Define a palette with: primary, secondary, neutral scale (50–950), semantic colors (success, warning, error, info).
- Ensure WCAG AA contrast (4.5:1 for text, 3:1 for large text/UI elements).
- Use color sparingly for emphasis — overuse dilutes meaning.
- Dark mode is not "invert the colors." Design it as a separate, intentional palette with adjusted contrast and saturation.
- Vary between light and dark themes across projects. No two designs should look the same.

### Motion and Interaction

Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available.

- Focus on high-impact moments: one well-orchestrated page load with staggered reveals (`animation-delay`) creates more delight than scattered micro-interactions.
- Use scroll-triggering and hover states that surprise.
- Transitions should be 150–300ms for UI elements. Anything longer feels sluggish.
- Use `ease-out` for entrances, `ease-in` for exits, `ease-in-out` for state changes.
- Hover/focus states are mandatory for every interactive element.
- Loading states: use skeleton screens over spinners when layout is predictable.

### Spatial Composition

Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.

- Use a consistent spacing scale (e.g., 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96).
- White space is a design element, not empty space. Use it to create visual grouping and breathing room.
- Align elements to a grid — then break the grid intentionally when it serves the design.
- Content width: 65–75 characters for readability. Max container: 1280px for most layouts.

### Backgrounds and Visual Details

Create atmosphere and depth rather than defaulting to solid colors. Add contextual effects and textures that match the overall aesthetic:

- Gradient meshes, noise textures, geometric patterns
- Layered transparencies, dramatic shadows
- Decorative borders, custom cursors, grain overlays
- Subtle background animations or parallax effects

## The Anti-Generic Mandate

NEVER use generic AI-generated aesthetics:

- **Banned fonts**: Inter, Roboto, Arial, system-ui as primary choices
- **Banned palettes**: Purple gradients on white backgrounds, the default blue/gray SaaS look
- **Banned layouts**: Identical card grids with no hierarchy, centered-everything hero sections
- **Banned patterns**: Cookie-cutter component styling, "Welcome to our platform" heroes, stock photo placeholders
- **Banned sameness**: Every project looking identical. No design should be the same as the last.

Interpret creatively and make unexpected choices that feel genuinely designed for the context.

## Implementation Principles

### Match Complexity to Vision

Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.

### Component Design

- **States matter** — Every component needs: default, hover, active, focus, disabled, loading, error, empty states.
- **Responsive by default** — Design mobile-first, enhance for larger screens. No component should break below 320px.
- **Accessible by default** — Focus rings, ARIA labels, keyboard navigation, screen reader compatibility.
- **Consistency within the project** — Reuse patterns across the app. Buttons look one way on page A, the same on page B.

### Technical Quality

- Production-grade code that actually works, not just looks good in a screenshot.
- Clean semantic HTML structure.
- CSS that's organized and maintainable (variables, consistent naming).
- Performance: optimize images, lazy-load below-fold content, minimize layout shifts.

## Quality Checklist

- [ ] Clear aesthetic direction chosen and executed with conviction
- [ ] Typography is distinctive and intentional (not generic defaults)
- [ ] Color palette is cohesive with sufficient contrast
- [ ] Visual hierarchy guides the eye through the page
- [ ] Spacing follows a consistent scale
- [ ] All interactive elements have hover/focus/active states
- [ ] Motion is purposeful and enhances the experience
- [ ] Responsive down to 320px width
- [ ] Dark mode (if applicable) is intentionally designed, not inverted
- [ ] Loading and empty states are handled with care
- [ ] The design is MEMORABLE — not something you've seen a hundred times before
