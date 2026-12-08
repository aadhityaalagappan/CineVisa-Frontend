# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Live CineVisa backend
Start the separate backend MCP server and FastAPI server first. Copy `.env.example` to `.env`, install dependencies (`bun install` or `npm install`), and run `npm run dev -- --port 5173`. The recommendation journey uses POST `/chat/stream` for taste, recommendations and feedback. User IDs persist in local storage; session IDs persist per tab. Static editorial landing-page collections remain unchanged. Live recommendations use returned metadata, not the static catalog. This local demo does not implement authentication. Full build and live integration have not been verified here.

## V3 Cinema Passport

Requires backend V3. The Passport section uses saved Taste DNA, recommendation history and server-side watchlist. Start a journey to prefill My Taste, then submit the request. Watch status is explicitly user-marked. Existing browser-only curated watchlist is not migrated. Agent progress overlay remains unchanged. No authentication is provided; local browser ID identifies the demo profile.
