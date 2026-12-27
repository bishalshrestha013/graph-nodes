# Kith

A 3D map of nodes and how they are connected. It is a static site: there is no server, and everything
you add is saved in your own browser (localStorage).

```sh
npm install
npm run dev    # http://localhost:5173
npm test
npm run build  # static site in dist/
```

## Your data

- Data belongs to one browser at one address. `localhost` and your Vercel URL each have their own copy.
- **Export** downloads everything as a JSON file. **Import** replaces what is saved in this browser with a file.
- Clearing the browser's site data deletes it, so export a backup now and then.

## Deploy to Vercel

Vercel detects Vite by itself; no settings or environment variables are needed. Either run `npx vercel --prod`,
or push to GitHub and import the repository at vercel.com/new.

The `data/` folder holds private exports. It is git-ignored, which also keeps the Vercel CLI from uploading it.
