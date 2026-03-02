# Contributing to Durniti Map

Thank you for your interest in contributing. This project documents corruption and political violence in Bangladesh — contributions that improve accuracy, privacy, and usability are especially welcome.

---

## Before You Start

- Read the [README](README.md) to understand the project's goals and architecture
- Check [existing issues](https://github.com/sajided/durnity-map/issues) before opening a new one
- For large changes, open an issue first to discuss your approach

---

## Ways to Contribute

### Bug Reports
Open a GitHub issue with:
- A clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Browser/OS if it's a UI issue

### Feature Requests
Open a GitHub issue describing:
- The problem you're trying to solve
- Your proposed solution
- Any alternatives you considered

### Code Contributions
Priority areas (see README for context):

| Area | Description |
|---|---|
| **EXIF stripping** | Strip metadata from uploaded images server-side before storing in Supabase |
| **Searchable dropdown** | Replace the party `<select>` with a searchable combobox component |
| **Bengali UI** | Translate the interface into Bengali (বাংলা) |
| **Rate limiting** | Middleware to prevent submission spam on `/submit` |
| **Signed storage URLs** | Replace public evidence URLs with time-limited signed URLs |
| **Accessibility** | Keyboard navigation, screen reader support, color contrast |

---

## Development Setup

```bash
git clone https://github.com/sajided/durnity-map.git
cd durnity-map
npm install
cp .env.example .env.local
# fill in .env.local with your Supabase and Mapbox credentials
npm run dev
```

See [README.md](README.md) for full setup instructions including database migrations.

---

## Pull Request Guidelines

1. **Fork** the repository and create a branch from `main`
   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Keep PRs focused** — one feature or fix per PR

3. **Test your changes** — make sure `npm run build` passes with no errors before submitting

4. **Follow existing code style** — TypeScript, Tailwind CSS, functional React components

5. **No new dependencies without discussion** — open an issue first if you need to add a package

6. **Write a clear PR description** — what the change does and why

---

## Sensitive Topics

This project deals with politically sensitive content. Please keep contributions:
- Technically focused — not editorially biased
- Privacy-preserving — do not add anything that could de-anonymize submitters
- Factually neutral — the platform documents reports, it does not editorialize

---

## License

By contributing, you agree that your contributions will be licensed under the [GNU General Public License v3.0](LICENSE).
