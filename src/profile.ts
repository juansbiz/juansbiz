/** Everything about Juan that the README says. */
export const profile = {
  login: 'juansbiz',
  lead: "I'm Juan, an engineer in Tampa.",
  rest: "I'm building Axolop, an ecommerce suite whose code stays yours. Rust, TypeScript, Go and Postgres.",
  links: [
    { id: 'axolop', label: 'Axolop', url: 'https://axolop.com' },
    { id: 'x', label: 'X', url: 'https://x.com/juansbiz' },
    { id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/juansbiz' }
  ],
  small: 'Axolop is a DBA of HIFICOPY LLC. <a href="CONTRIBUTING.md">Contributing</a> · <a href="ABOUT.md">How this page works</a>'
} as const;
