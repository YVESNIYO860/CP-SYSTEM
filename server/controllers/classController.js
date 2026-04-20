import Class from '../models/Class.js';
import User from '../models/User.js';

export const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('departmentId', 'name')
      .populate('bookedById', 'name email')
      .sort({ createdAt: -1 });
    res.json(classes);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const addClass = async (req, res) => {
  try {
    const cls = await Class.create(req.body);
    res.status(201).json(cls);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const updateClass = async (req, res) => {
  try {
    const cls = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    res.json(cls);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const deleteClass = async (req, res) => {
  try {
    const cls = await Class.findById(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    // Unassign from the user if booked
    if (cls.bookedById) {
      await User.findByIdAndUpdate(cls.bookedById, { assignedClassId: null });
    }
    await cls.deleteOne();
    res.json({ message: 'Class deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const bookClass = async (req, res) => {
  const { classId, startTime, endTime } = req.body;
  const userId = req.user._id;
  try {
    // One booking per CP constraint
    const user = await User.findById(userId);
    if (user.assignedClassId) {
      return res.status(400).json({ message: 'You have already booked a room. Please release your current booking first.' });
    }

    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    if (cls.bookedById) return res.status(400).json({ message: 'This room is already booked by another CP.' });

    cls.bookedById = userId;
    cls.startTime = startTime || '08:00 AM';
    cls.endTime = endTime || '12:00 PM';
    await cls.save();

    user.assignedClassId = classId;
    await user.save();

    res.json({ message: 'Room booked successfully', class: cls });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const unbookClass = async (req, res) => {
  const { classId } = req.body;
  const userId = req.user._id;
  try {
    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    cls.bookedById = null;
    cls.startTime = null;
    cls.endTime = null;
    await cls.save();

    await User.findByIdAndUpdate(userId, { assignedClassId: null });

    res.json({ message: 'Booking released successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
