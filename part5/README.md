# Part 5

- [bloglist-frontend](bloglist-frontend): React frontend for the blog list, exercises 5.1 to 5.16 and 5.24 to 5.31
- [bloglist-e2e](bloglist-e2e): Playwright tests, exercises 5.17 to 5.23 and 5.28

The backend is in [part4/bloglist](../part4/bloglist). It needs its `.env` file before anything here works.

## Run the app

1. In `part4/bloglist`, run `npm install` and `npm run dev`.
2. In `bloglist-frontend`, run `npm install` and `npm run dev`.
3. Open http://localhost:5173

## Tests

- React tests: `npm test` in `bloglist-frontend`.
- Playwright tests: stop the app first, then run `npm install` and `npm test` in `bloglist-e2e`. They use the Google Chrome on your computer, and start the backend and the frontend themselves. They empty the database in `TEST_MONGODB_URI`.
