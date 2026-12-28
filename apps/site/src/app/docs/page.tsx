import { Metadata } from 'next';
import Link from 'next/link';
import { TerminalBlock } from '../../components/ui';

export const metadata: Metadata = {
  title: 'Documentation',
  description:
    'Learn how to use SQL2.AI for database development. Installation guides, API reference, and tutorials for SQL Server and PostgreSQL.',
};

interface DocCategory {
  title: string;
  description: string;
  icon: React.ReactNode;
  // href is set only for pages that exist; the rest are listed as coming soon.
  links: { title: string; href?: string }[];
}

const categories: DocCategory[] = [
  {
    title: 'Getting Started',
    description: 'Installation, configuration, and your first analysis.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    links: [
      { title: 'Quick Start Guide' },
      { title: 'Installation' },
      { title: 'Configuration' },
      { title: 'Your First Analysis' },
    ],
  },
  {
    title: 'CLI Reference',
    description: 'Complete command-line interface documentation.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    links: [
      { title: 'CLI Overview', href: '/features/cli/' },
      { title: 'analyze command' },
      { title: 'optimize command' },
      { title: 'All Commands' },
    ],
  },
  {
    title: 'MCP Integration',
    description: 'Using SQL2.AI with Claude and other AI assistants.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    links: [
      { title: 'MCP Overview' },
      { title: 'Setup with Claude' },
      { title: 'Available Tools' },
      { title: 'Best Practices' },
    ],
  },
  {
    title: 'SDK & API',
    description: 'Programmatic access for custom integrations.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
    links: [
      { title: 'SDK Overview' },
      { title: 'TypeScript SDK' },
      { title: 'REST API Reference' },
      { title: 'Webhooks' },
    ],
  },
  {
    title: 'Features',
    description: 'Deep dives into each SQL2.AI capability.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    links: [
      { title: 'Schema Analysis' },
      { title: 'Query Optimization' },
      { title: 'Migration Generation' },
      { title: 'All Features', href: '/features/' },
    ],
  },
  {
    title: 'Tutorials',
    description: 'Step-by-step guides for common workflows.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    links: [
      { title: 'Migrating from SQL Server to PostgreSQL' },
      { title: 'CI/CD Pipeline Setup' },
      { title: 'Optimizing Slow Queries' },
      { title: 'All Tutorials' },
    ],
  },
];

export default function DocsPage(): JSX.Element {
  return (
    <>
      {/* Hero */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-20 bg-bg-surface">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h1 className="text-h1 text-text-primary mb-6">Documentation</h1>
            <p className="text-lg text-text-secondary">
              Everything you need to master SQL2.AI for database development.
            </p>
          </div>

          {/* Search (placeholder) */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-bg-base border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <kbd className="px-2 py-1 rounded bg-bg-surface border border-border text-xs text-text-muted">
                  ⌘
                </kbd>
                <kbd className="px-2 py-1 rounded bg-bg-surface border border-border text-xs text-text-muted">
                  K
                </kbd>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="section">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-h3 text-text-primary mb-4">Quick Start</h2>
            <p className="text-text-secondary">Get up and running in under 5 minutes.</p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="space-y-8">
              {/* Step 1 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                    1
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-h5 text-text-primary mb-2">Install SQL2.AI</h3>
                  <p className="text-small text-text-secondary mb-4">
                    Install the CLI tool globally using npm or your preferred package manager.
                  </p>
                  <TerminalBlock
                    commands={[
                      { command: 'npm install -g @sql2ai/cli' },
                    ]}
                  />
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                    2
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-h5 text-text-primary mb-2">Configure Your Connection</h3>
                  <p className="text-small text-text-secondary mb-4">
                    Set up your database connection using the interactive configuration wizard.
                  </p>
                  <TerminalBlock
                    commands={[
                      {
                        command: 'sql2ai config init',
                        output: `SQL2.AI Configuration Wizard

? Database type: PostgreSQL
? Connection string: postgres://user@localhost/mydb
? Save connection as: dev

✓ Configuration saved to ~/.sql2ai/config.yaml`
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                    3
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-h5 text-text-primary mb-2">Run Your First Analysis</h3>
                  <p className="text-small text-text-secondary mb-4">
                    Analyze your database schema to discover issues and optimization opportunities.
                  </p>
                  <TerminalBlock
                    commands={[
                      {
                        command: 'sql2ai analyze --connection dev',
                        output: `Connecting to PostgreSQL...
Analyzing schema...

Schema Analysis Complete

Tables: 23 | Views: 5 | Procedures: 12

✓ All tables have primary keys
⚠ 2 tables missing foreign keys
⚠ 3 unused indexes detected
✓ Naming conventions: 98% compliant

Full report saved to ./sql2ai-report.html`
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Documentation Categories */}
      <section className="section bg-bg-surface">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-h3 text-text-primary mb-4">Browse Documentation</h2>
            <p className="text-text-secondary">
              Find guides, references, and tutorials for every part of SQL2.AI.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {categories.map((category) => (
              <div key={category.title} className="card p-6 hover:border-border-emphasis transition-colors">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                  {category.icon}
                </div>
                <h3 className="text-h5 text-text-primary mb-2">{category.title}</h3>
                <p className="text-small text-text-muted mb-4">{category.description}</p>
                <ul className="space-y-2">
                  {category.links.map((link) => (
                    <li key={link.title}>
                      {link.href ? (
                        <Link
                          href={link.href}
                          className="text-small text-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1"
                        >
                          {link.title}
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      ) : (
                        <span className="text-small text-text-muted">
                          {link.title} <span className="text-xs">(coming soon)</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Database-Specific Guides */}
      <section className="section">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-h3 text-text-primary mb-4">Database-Specific Guides</h2>
            <p className="text-text-secondary">
              Detailed documentation for each supported database platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* PostgreSQL */}
            <div className="card p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-postgresql/10 flex items-center justify-center">
                  <span className="text-postgresql font-bold text-xl">PG</span>
                </div>
                <div>
                  <h3 className="text-h4 text-text-primary">PostgreSQL</h3>
                  <p className="text-small text-text-muted">Version 9.6 and above</p>
                </div>
              </div>
              <ul className="space-y-2 text-small text-text-secondary">
                <li>Analyze PostgreSQL-specific features (CTEs, window functions)</li>
                <li>Optimize EXPLAIN ANALYZE output</li>
                <li>Generate native PL/pgSQL procedures</li>
                <li>Index recommendations for JSONB columns</li>
              </ul>
            </div>

            {/* SQL Server */}
            <div className="card p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-sqlserver/10 flex items-center justify-center">
                  <span className="text-sqlserver font-bold text-xl">MS</span>
                </div>
                <div>
                  <h3 className="text-h4 text-text-primary">SQL Server</h3>
                  <p className="text-small text-text-muted">Version 2016 and above</p>
                </div>
              </div>
              <ul className="space-y-2 text-small text-text-secondary">
                <li>Parse execution plans with missing index hints</li>
                <li>Optimize T-SQL stored procedures</li>
                <li>Analyze columnstore index candidates</li>
                <li>Support for temporal tables and CDC</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Community & Support */}
      <section className="section bg-bg-surface">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-h3 text-text-primary mb-4">Need Help?</h2>
            <p className="text-text-secondary">
              Our team is here to help you succeed.
            </p>
          </div>

          <div className="max-w-sm mx-auto">
            <Link href="/contact/" className="card block p-6 text-center hover:border-border-emphasis transition-colors">
              <div className="w-12 h-12 rounded-lg bg-bg-elevated flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-h5 text-text-primary mb-2">Email Support</h3>
              <p className="text-small text-text-muted">For paid plans, get direct email support.</p>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
