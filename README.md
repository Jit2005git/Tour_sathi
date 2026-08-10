<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/8b259097-2b4a-4585-bc57-b386e98c794f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
# Tour Sathi ✈️

**Tour Sathi** (*"Travel Day Companion"*) is a trip-planning web app that keeps every detail of a journey — flights, trains, itineraries, and schedules — in one clean, visual place. It's built with React, Vite, and TypeScript, and uses the Gemini API to power AI features.

## Features

- 🗓️ **Trip timeline** — see your whole trip laid out day by day
- ✈️🚆 **Flight & train details** — keep booking and schedule info organized in one spot
- 📅 **Calendar view** — visualize trips across dates
- ➕ **Add Trip modal** — quickly add a new trip with its details
- ⚙️ **Settings** — customize the app to your preferences

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) — build tool and dev server
- [Tailwind CSS](https://tailwindcss.com/) — styling
- [Motion](https://motion.dev/) — animations
- [Lucide React](https://lucide.dev/) — icons
- [Express](https://expressjs.com/) — server
- [Google Gemini API](https://ai.google.dev/) (`@google/genai`) — AI features

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- A [Gemini API key](https://aistudio.google.com/app/apikey)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/Jit2005git/Tour_sathi.git
   cd Tour_sathi
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure your environment
   Copy `.env.example` to `.env.local` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. Run the app
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

### Other Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the app for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Type-check the project with `tsc` |
| `npm run clean` | Remove build artifacts |

## Project Structure

```
Tour_sathi/
├── src/              # Application source code
├── index.html        # App entry HTML
├── metadata.json      # App metadata
├── .env.example       # Environment variable template
├── vite.config.ts     # Vite configuration
└── package.json       # Dependencies and scripts
```

## Contributing

Contributions are welcome! Feel free to fork the repo, create a feature branch, and open a pull request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

No license has been specified yet for this project.
