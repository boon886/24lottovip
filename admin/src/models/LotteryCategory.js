const mongoose = require('mongoose');

const lottoCatSchema = new mongoose.Schema({
    name: {
        th: String,
        en: String,
    },
    sortOrder: Number,
    items: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos"
    }],
});

module.exports = mongoose.model('lotto_categories', lottoCatSchema);
