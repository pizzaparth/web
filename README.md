# Parth Pancholi's portfolio

A portfolio set in a cherry blossom garden. MongoDB, Express, React and Node, in TypeScript. The garden is drawn in the browser with three.js.

## Run it

You need Node 22 or later and MongoDB running locally.

```sh
npm install
npm run dev      # site on http://localhost:5173, API on http://localhost:4000
```

For production, `npm run build` then `npm start` serves the site and the API together on port 4000. Settings are listed in `.env.example`.

## Where things are

- `shared/content.ts`: every word on the site. Text in `[brackets]` is a placeholder and shows with a dashed underline. The server copies this file into MongoDB when it starts, if the file has changed.
- `client/src/garden/garden.ts`: the garden.
- `client/src/pages`, `client/src/components`: the React pages.
- `server/src`: the API. `GET /api/content` returns the site copy and `POST /api/messages` stores a note from the contact form.

Run `npm run messages` to read the notes people have left.
