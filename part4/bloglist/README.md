# Blog list backend

Exercises 4.1 to 4.23 of the Full Stack Open course. Built with Node.js, Express and MongoDB.

## Run it

1. Copy `.env.example` to `.env` and fill in the values.
2. Make a value for `SECRET` with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Run `npm install`, then `npm run dev`.

## Tests

`npm test` runs all tests. They empty the database in `TEST_MONGODB_URI` every time, so they only start if its name begins with `test`.

## Routes

| Method | Path | Token | What it does |
| --- | --- | --- | --- |
| GET | `/api/blogs` | no | All blogs with their creators |
| GET | `/api/blogs/:id` | no | One blog |
| POST | `/api/blogs` | yes | Adds a blog |
| PUT | `/api/blogs/:id` | no | Changes the likes |
| DELETE | `/api/blogs/:id` | creator only | Deletes a blog |
| GET | `/api/users` | no | All users with their blogs |
| POST | `/api/users` | no | Creates a user |
| POST | `/api/login` | no | Gives a token that lasts one hour |
