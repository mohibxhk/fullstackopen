require('dotenv').config({ quiet: true })

const isTest = process.env.NODE_ENV === 'test'
const uriName = isTest ? 'TEST_MONGODB_URI' : 'MONGODB_URI'

const { SECRET, PORT = 3003 } = process.env
const MONGODB_URI = process.env[uriName]

if (!MONGODB_URI || !SECRET) {
  throw new Error(`${uriName} and SECRET must be set, see .env.example`)
}

// the tests delete everything, so never let them open a real database
if (isTest) {
  const database = new URL(MONGODB_URI).pathname.slice(1)

  if (!/^test/i.test(database)) {
    throw new Error(
      `refusing to run tests on database "${database}", its name must start with "test"`,
    )
  }
}

module.exports = { MONGODB_URI, SECRET, PORT, isTest }
