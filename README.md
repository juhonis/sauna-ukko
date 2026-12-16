# Sauna-Ukko

[Play Sauna-Ukko](https://sauna-ukko.pages.dev) · [Game design](docs/GDD_Main.md) · [Development guide](frontend/README.md)

Build a sauna village in the Finnish countryside. Recruit Ukkos and Akkas, throw water on hot stones, and decide how long each worker can stay in the heat. Hotter saunas produce more **Löyly**, but pushing workers too far can cost them their lives.

## Your first sauna

1. Spend your starting 100 Löyly on **Old Rusty Electric** in the Sauna Shop. Click a free spot on the Village Map to place it.
2. Open **Public Sauna**, recruit a worker and drag them from the Yard to a hot seat.
3. Set the target temperature and click the heater when it’s ready. Each throw produces a burst of Löyly followed by steam.
4. Buy a cooling seat under **Upgrades**. Move tired workers there to recover health and stamina. The Yard provides no recovery.

Press **Space** to pause or resume. The game saves automatically in the current browser. See the [interface guide](docs/technical/ui-layout-plan.md) for controls and unlocks.

## Growing the village

- Spend **Löyly** on seven sauna designs, special buildings, bigger benches and automation. Auto-Bucket throws water and Auto-Rest moves tired workers to cooling seats.
- Earn **Sisu** when workers die. Spend it on draft refreshes and Draft Prestige to improve future recruits and unlock Akkas.
- Build the **Heritage Hut** to raise heirs. Drafted workers can have up to three traits. Heirs can inherit more than three and combine traits from both parents’ pools.
- Earn **Maine** at the Spa. Holding it boosts village Löyly income. Spending it can expand the map or unlock Massage Therapy.
- Bring deceased workers to the **Spirit Uuni** to earn **Henki** for sauna tier upgrades. The Soul-Bearer’s Cabin automates deliveries.

## Run locally

Use Node.js 24 and npm for the development and test commands below. The application and its lockfile are in [frontend](frontend/).

```sh
git clone https://github.com/juhonis/sauna-ukko.git
cd sauna-ukko/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. To run the regression tests from `frontend/`, use `node --test tests/*.test.mjs`.

The game uses React, TypeScript, Zustand, Tailwind CSS and dnd-kit. Vite builds the static site for Cloudflare Pages. The [development guide](frontend/README.md) covers the source layout, tests, static checks and production build.

## Project documentation

- [Game design and architecture](docs/GDD_Main.md)
- [Workers](docs/entities/ukko.md), [saunas](docs/entities/saunas.md) and [special buildings](docs/entities/special-buildings.md)
- [Drafting](docs/systems/draft-system.md), [economy](docs/systems/economy.md) and [Sisu rewards](docs/systems/prestige-sisu.md)
- [Data models](docs/technical/data-models.md), [state management](docs/technical/state-management.md) and [drag and drop](docs/technical/dnd-architecture.md)

## License

[MIT](LICENSE)
