const mongoose = require('mongoose');

const lottoCatSchema = new mongoose.Schema({
  name: {
    th: String,
    en: String,
  },
  sortOrder: Number,
  items: [
    {
      _id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
      },
      name: {
        th: String,
        en: String,
      },
      sortOrder: Number,
    },
  ],
});

module.exports = mongoose.model('lotto_categories', lottoCatSchema);
