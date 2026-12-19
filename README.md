# UA Vibe Christmas Post Office

English and Ukrainian postcard maker with optional OpenAI wishes and a moderated map of 31 UK cities. The card renderer runs in the browser. Only the detail and language are sent for generation. Public submissions are separate.

## Run

Use Node 22.14 or 24. No npm dependencies. Run `npm start` and open http://127.0.0.1:3000. Set OPENAI_API_KEY in the server environment for generation. Optionally set OPENAI_MODEL (default gpt-4o-mini). Never put keys in browser code or Git. Without a key the editor and map still work.

## Host

Run one persistent Node instance behind HTTPS at a domain root, for example christmas.getuavibe.com. Static GitHub Pages cannot run the API. Set HOST=0.0.0.0 for a container, PORT as needed, and DB_PATH to a writable persistent file outside the public site such as /data/wishes.sqlite. Default is wishes.sqlite in the working directory. Back up the volume. Configure proxy rate limits and provider spending controls before public launch. The built-in limit is six requests per socket IP per minute per endpoint and 30 globally per endpoint. A reverse proxy may share one IP across visitors.

## Review from the server

Use the same DB_PATH and working directory as the running instance.

- `npm run moderate -- list` shows all entries including pending submissions.
- `npm run moderate -- approve 12` publishes ID 12. Check for personal data, abuse and spam before approving.
- `npm run moderate -- remove 12` deletes the entry, including previously approved messages.

Visitors can refresh the map to see the latest 500 approved entries. The database retains submissions until removed. Set up a regular review and deletion schedule and provide a contact for removal requests.

Map outline derived from [Natural Earth 1:50m](https://www.naturalearthdata.com/), public domain. Pins are approximate city centres.
