# KuisBisnis — Pengantar Bisnis (Quiz)

KuisBisnis is a single-page web application designed for multiple-choice quizzes on the Introduction to Business course. It runs entirely on the frontend using React, with all data and user progress stored locally in the browser via IndexedDB (no server-side persistence required). The app provides a polished, responsive quiz experience with autosave functionality, progress tracking, and result summaries.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/trisetyop/pengantar-bisnis-quiz)

## Features

- **Complete Quiz Flow**: Start, answer questions, navigate (prev/next), submit, and view summaries.
- **Offline-First Storage**: Progress and results automatically saved to IndexedDB for seamless resume capability.
- **Interactive UI**: Beautiful card-based question display, radio button options, progress bar, and micro-interactions.
- **Review Mode**: Post-submission review with highlighted correct/incorrect answers.
- **Responsive Design**: Mobile-first layout that works flawlessly across devices.
- **Visual Excellence**: Modern, minimalist design with gradients, shadows, and smooth animations.
- **Accessibility**: Keyboard navigation, ARIA labels, and high-contrast elements.
- **History & Settings**: View past results, clear progress, and adjust quiz settings (e.g., question count).

The quiz draws from a comprehensive dataset of 135 questions covering easy, medium, and hard difficulty levels, including case studies.

## Technology Stack

- **Frontend**: React 18, React Router DOM 6, TypeScript
- **Styling**: Tailwind CSS 3, shadcn/ui components, Framer Motion (animations)
- **State Management**: Zustand (lightweight)
- **UI/UX**: Lucide React (icons), Sonner (toasts), date-fns (formatting)
- **Storage**: Native IndexedDB (wrapper for progress and results)
- **Build Tools**: Vite, Bun (package manager)
- **Deployment**: Cloudflare Workers/Pages
- **Other**: ESLint, PostCSS, Immer (immutable updates)

No external IndexedDB libraries are used to ensure lightweight, offline reliability.

## Installation

This project uses Bun as the package manager for faster performance. Ensure you have Bun installed (version 1.0+ recommended).

1. Clone the repository:
   ```
   git clone <repository-url>
   cd kuis-bisnis
   ```

2. Install dependencies:
   ```
   bun install
   ```

3. (Optional) Set up Cloudflare Wrangler for deployment:
   ```
   bun add -D wrangler
   wrangler login
   ```

## Usage

### Running the Development Server

Start the local development server:
```
bun run dev
```

The app will be available at `http://localhost:3000`. It includes hot module replacement (HMR) for instant updates during development.

### Building for Production

Build the optimized production bundle:
```
bun run build
```

The output will be in the `dist/` directory, ready for deployment.

### Testing the Quiz

- Open the app in your browser.
- If previous progress exists, a "Resume" banner appears; otherwise, start a new quiz.
- Select answers via radio buttons or keyboard (1-4 keys).
- Navigate with Next/Prev buttons or arrow keys.
- Submit to view score summary and review options.
- Access settings via the sidebar for history and reset.

All interactions persist across sessions via IndexedDB.

## Development Instructions

### Project Structure

- `src/pages/HomePage.tsx`: Main quiz interface (rewrite as needed).
- `src/components/ui/*`: shadcn/ui primitives (do not modify; import and compose).
- `src/lib/indexedDB.ts`: Custom IndexedDB wrapper for storage.
- `src/data/quizQuestions.ts`: Static quiz data import.
- `worker/*`: Cloudflare Worker routes (extend via `userRoutes.ts` only).

### Adding Features

- For new routes: Update `src/main.tsx` router configuration.
- State Management: Use Zustand stores with primitive selectors to avoid re-renders.
- Styling: Extend `tailwind.config.js` theme; use existing utilities.
- Animations: Leverage Framer Motion for micro-interactions (e.g., card transitions).
- Testing: Add unit tests for IndexedDB helpers using Vitest (install via `bun add -D vitest`).

### Linting and Formatting

Run ESLint:
```
bun run lint
```

Fix issues automatically where possible:
```
bun run lint --fix
```

### Common Commands

- Preview production build: `bun run preview`
- Type generation for Workers: `bun run cf-typegen`

## Deployment

Deploy to Cloudflare Pages or Workers for global, edge-cached performance. The app is configured as a single-page application (SPA) with assets handled automatically.

1. Ensure Wrangler is authenticated: `wrangler login`.
2. Build and deploy:
   ```
   bun run build
   bun run deploy
   ```
   This bundles the app and deploys via Cloudflare Workers/Pages.

For custom domains or environment variables, edit `wrangler.toml` (e.g., add bindings).

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/trisetyop/pengantar-bisnis-quiz)

## Contributing

Contributions are welcome! Please:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

Adhere to the codebase standards: TypeScript strict mode, no forbidden patterns (e.g., Zustand object selectors), and focus on visual polish.

## License

This project is licensed under the MIT License. See the LICENSE file for details.