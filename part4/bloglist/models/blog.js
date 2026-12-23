const mongoose = require('mongoose')

const blogSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'title is missing'], trim: true },
  author: { type: String, trim: true },
  url: { type: String, required: [true, 'url is missing'], trim: true },
  likes: { type: Number, default: 0, min: [0, 'likes cannot be negative'] },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
})

blogSchema.set('toJSON', {
  transform: (document, returned) => {
    returned.id = returned._id.toString()
    delete returned._id
    delete returned.__v
  },
})

module.exports = mongoose.model('Blog', blogSchema)
