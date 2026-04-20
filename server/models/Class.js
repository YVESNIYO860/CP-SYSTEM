import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
  name: { type: String, required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  year: { type: Number, required: true },
  capacity: { type: Number, required: true },
  bookedById: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  startTime: { type: String, default: null },
  endTime: { type: String, default: null }
}, { timestamps: true });

const Class = mongoose.model('Class', classSchema);
export default Class;
