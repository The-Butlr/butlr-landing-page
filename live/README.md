The demo screens on the landing page: the real app (butler-ai-app bd835918) built as static files.
live.js holds an invented property and answers every API call; shim.js blocks all other requests.
Do not edit assets/ by hand; rebuild it from the app.
After a rebuild, remove the two preconnect links to Google Fonts from index.html and assets/root-*.js, so nothing contacts Google before cookie consent.
