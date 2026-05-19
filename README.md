# Judicator UI

Frontend for the **Judicator AI Grading System** — an automated code grading platform.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript (strict mode)
- **Runtime / Package Manager:** Bun
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **State:** Zustand (client), TanStack Query (server)
- **HTTP:** Axios
- **Forms:** React Hook Form + Zod
- **Notifications:** Sonner

## Getting Started

```bash
# Install dependencies
bun install

# Run development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command              | Description                     |
|----------------------|---------------------------------|
| `bun run dev`        | Start development server        |
| `bun run build`      | Build for production            |
| `bun run start`      | Start production server         |
| `bun run check-types`| TypeScript type checking        |
| `bun run lint`       | Run ESLint                      |
| `bun run lint:fix`   | Run ESLint with auto-fix        |
| `bun run format`     | Format code with Prettier       |

## Environment Variables

Create a `.env` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

For production, set `NEXT_PUBLIC_API_URL` to your deployed API Gateway URL.

## Project Structure

```
src/
  app/                  # Next.js App Router pages
    (protected)/        # Auth-guarded route group
      admin/            # System Admin dashboard
      instructor/       # Instructor dashboard
      staff/            # Staff dashboard
      student/          # Student dashboard
    auth/login/         # Login page
  components/           # Shared UI components
    ui/                 # shadcn/ui primitives
  hooks/                # Custom React hooks
  lib/                  # Utilities, API client, helpers
  providers/            # React context providers
  service/              # API service functions & types
  stores/               # Zustand stores
```

## License

Private — OmniGrade Labs.
