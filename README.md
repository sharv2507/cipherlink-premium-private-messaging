# Cloudflare Workers Template

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/sharv2507/cipherlink-premium-private-messaging)

A production-ready full-stack starter template for building scalable applications on Cloudflare's global network. This template demonstrates best practices with Durable Objects for stateful entities, a modern React frontend, and a clean API layer powered by Hono.

## Features

- **Entity-based architecture** with reusable `IndexedEntity` and `Entity` base classes for Users, Chats, and more
- **Durable Objects** for reliable, globally distributed state management with built-in indexing and pagination
- **Type-safe shared models** between frontend and backend using a common `shared/` directory
- **Modern React UI** with shadcn/ui components, Tailwind CSS, and dark mode support
- **Ready-to-use API routes** for CRUD operations on entities with proper error handling
- **Client error reporting** endpoint for production observability
- **Hot module reloading** and fast local development with Vite

## Technology Stack

- **Backend**: Cloudflare Workers + Hono + Durable Objects
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State & Data**: React Query + shared TypeScript types
- **Tools**: Bun (package manager), Wrangler (deployment)

## Getting Started

### Prerequisites

- Bun (recommended) or Node.js 18+
- A Cloudflare account (for deployment)

### Installation

```bash
bun install
```

### Development

Start the local development server:

```bash
bun dev
```

The application will be available at `http://localhost:3000`.

Key development commands:

- `bun dev` – Start development server with hot reload
- `bun run build` – Create production build
- `bun run lint` – Run ESLint checks
- `bun cf-typegen` – Generate Cloudflare Worker types

## Usage Examples

The template includes a working chat demo:

- Create and list users (`/api/users`)
- Create and list chat boards (`/api/chats`)
- Send and retrieve messages within chat boards (`/api/chats/:chatId/messages`)

All API endpoints return consistent `{ success: boolean, data?: T, error?: string }` responses.

Extend the application by adding new entities in `worker/entities.ts` and corresponding routes in `worker/user-routes.ts`.

## Deployment

This project is designed for seamless deployment to Cloudflare Workers.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/sharv2507/cipherlink-premium-private-messaging)

### Manual Deployment

```bash
bun run deploy
```

The configuration in `wrangler.jsonc` includes Durable Object bindings and migrations for production use.

## Project Structure

```
worker/          # Backend logic, routes, and entity definitions
src/             # React frontend and UI components
shared/          # Shared TypeScript types and mock data
```

## Contributing

Pull requests are welcome. Please ensure your changes follow the existing code style and include proper TypeScript types.

## License

MIT License

---

Built with ❤️ on Cloudflare Workers.