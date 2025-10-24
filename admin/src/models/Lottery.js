const mongoose = require('mongoose');

const lottoSchema = new mongoose.Schema({
    name: Array,
    timeopen: String,
    timeclose: String,
    interval: String,
    sortOrder: Number,
    createdAt: String,
    updatedAt: String,
    updateBy: String,
});

module.exports = mongoose.model('lottos', lottoSchema);



