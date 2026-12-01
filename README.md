# Feathered Filibuster

A living ecosystem simulator that runs fully in the browser, with no server and no internet connection. You are the warden of a nature reserve full of starlings, hawks, insects and plants. Shape the land, then watch murmurations form, populations rise and crash, and species adapt across the seasons.

Built with React, TypeScript, Tailwind and Vite.

## Run

```
npm install
npm run dev
```

Then open http://localhost:5173/.

## Current state

- 300 starlings flocking with the three classic boid rules: cohesion, alignment and separation
- One hawk that chases the nearest starling and catches it on contact
- Starlings flee when the hawk is close
- Sliders for the four rules, a button to release 50 more starlings, and a reset
- A counter for starlings, catches and frames per second
- Every bird checks every other bird, so it slows down past a few hundred birds
- Uses `Math.random`, so every run is different
- No food, energy, breeding, genes, seasons, terrain or scoring

## Planned

- A fast agent engine with spatial hashing, workers and possibly the GPU
- Many species with behaviour driven by energy and fear
- Ageing, breeding and genes with mutation
- A food web of plants, insects, fish, birds and predators
- Seasons, weather and migration
- A habitat map the player can reshape, with threats and interventions
- Population charts, a field guide and a yearly biodiversity score
- Seeded, replayable years and a dev panel opened with `?dev`

## Licence

MIT
