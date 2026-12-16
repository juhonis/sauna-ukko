# Sauna-Ukko


**Sauna-Ukko** is an idle sauna management simulator set in the Finnish countryside. Recruit unique sauna workers (Ukkos & Akkas), manage your saunas, and balance heat against health to generate massive amounts of **Löyly** (steam). Earn **Sisu** when Ukkos die and spend it on better drafts. Use **Löyly** to build special structures.

## [Play Now](https://sauna-ukko.pages.dev)

## Screenshots

![Sauna-Ukko Gameplay Screenshot](./assets/screenshot-gameplay.png)

## Core Gameplay Loop

1.  **Draft:** Recruit new Ukkos from the **Public Sauna**.
2.  **Heat:** Assign workers to a sauna and use the slider to set the target temperature. Throw water on the stones to generate Löyly.
3.  **Manage:** Balance heat vs. health. Ukkos will faint if their stamina hits zero. Move them to cooling slots to recover.
4.  **Produce:** Higher heat + more Ukkos = massive Löyly generation.
5.  **Prestige:** When an Ukko dies, gain **Sisu** based on their lifetime Löyly and age.
6.  **Empower:** Spend Sisu to upgrade your Public Sauna drafts. Build the Heritage Hut for 200,000 Löyly.

## Key Features

- **Unique Ukkos & Akkas:** Drafted workers have randomized stats (Health, Stamina, Heat Resistance, Social, Wisdom) and up to three unique traits. Heirs can inherit more than three.
- **Male & Female Traits:** Ukkos draw from seven traits and one empty result. Akkas draw from nine traits. Heirs can inherit traits from both pools.
- **Sauna Management:** Buy, upgrade, and burn saunas. Manage heat, auto-rest, and auto-bucket toggles.
- **Prestige Systems:**
  - **Sisu:** Earned from dead Ukkos. Used for draft refreshes and Public Sauna prestige.
  - **Maine:** Reputation from the Spa. Provides a global Löyly multiplier.
  - **Henki:** Spirit points from the Spirit Uuni. Used for permanent blueprint ascension.
- **Special Buildings:** Unlock powerful structures like **The Spa**, **Spirit Uuni**, **Heritage Hut** (for breeding), and the **Soul-Bearer's Cabin**.
- **Drag & Drop Interface:** Intuitively manage your workers and buildings on the Village Map.

## Tech Stack

- **Frontend:** React + Vite + TypeScript
- **State Management:** Zustand
- **UI:** Tailwind CSS + shadcn/ui
- **Renderer:** Phaser (for sauna visuals)
- **Deployment:** Cloudflare Pages

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Setup

```bash
# Clone the repository
git clone https://github.com/your-username/sauna-ukko.git
cd sauna-ukko

# Install dependencies (from the frontend directory)
cd frontend
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Detailed Design Docs

For in-depth game design documentation, balance values, and technical architecture, see the [`/docs`](./docs) directory.

## License

This project is open source and available under the [MIT License](LICENSE).
