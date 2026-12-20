# Frontend

React and TypeScript app for the lawn care API. Admins and clients sign in at the same place and see different screens. Visitors without an account see the public pages: Home, About and FAQ.

The phone and email shown to visitors are set in `src/data/business.ts`.

## Run

Set up the API as described in the main [README](../README.md), then start it from the repository root:

```
dotnet run --project LawnCareApp --launch-profile http
```

Then the frontend:

```
npm --prefix web install
npm --prefix web run dev
```

Open http://localhost:5173. Set `VITE_API_URL` if the API is not on http://localhost:5072.

## Where things are

- `src/api`: requests to the API and the types they return
- `src/auth`: login session
- `src/data`: the data shared by every screen
- `src/forms`: forms, all built on `EntityForm`
- `src/components`: shared UI pieces
- `src/pages`: one file per screen
- `src/i18n`: Spanish and English text, and date and number formatting
