const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'username is missing'],
    minLength: [3, 'username must be at least 3 characters long'],
    unique: true,
  },
  name: String,
  passwordHash: { type: String, required: true },
  blogs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
})

userSchema.set('toJSON', {
  transform: (document, returned) => {
    returned.id = returned._id.toString()
    delete returned._id
    delete returned.__v
    // the hash must never leave the server
    delete returned.passwordHash
  },
})

module.exports = mongoose.model('User', userSchema)
