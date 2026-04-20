import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  abbr: { type: String, required: true, unique: true }
}, { timestamps: true });

const College = mongoose.model('College', collegeSchema);
export default College;
