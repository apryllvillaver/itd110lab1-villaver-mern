const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    course: { type: String, required: true },
    prelimGrade: { type: Number, required: true, min: 0, max: 100 },
    midtermGrade: { type: Number, required: true, min: 0, max: 100 },
    finalGrade: { type: Number, required: true, min: 0, max: 100 },
    averageGrade: { type: Number },
    status: { type: String } 
}, { timestamps: true });

// 🛡️ Removed 'next' completely. Mongoose will automatically handle this!
studentSchema.pre('save', function() {
    this.averageGrade = Math.round((this.prelimGrade + this.midtermGrade + this.finalGrade) / 3);

    if (this.averageGrade === 0) {
        this.status = 'Dropped ⚪';
    } else if (this.averageGrade >= 75) {
        this.status = 'Passed 🟢';
    } else {
        this.status = 'Failed 🔴';
    }
});

module.exports = mongoose.model('Student', studentSchema);