import College from '../models/College.js';
import Department from '../models/Department.js';

export const getColleges = async (req, res) => {
  try {
    const colleges = await College.find().sort({ createdAt: -1 });
    res.json(colleges);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const addCollege = async (req, res) => {
  try {
    const college = await College.create(req.body);
    res.status(201).json(college);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const updateCollege = async (req, res) => {
  try {
    const college = await College.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!college) return res.status(404).json({ message: 'College not found' });
    res.json(college);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const deleteCollege = async (req, res) => {
  try {
    await College.findByIdAndDelete(req.params.id);
    // Cascade delete departments
    await Department.deleteMany({ collegeId: req.params.id });
    res.json({ message: 'College deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().populate('collegeId', 'name abbr').sort({ createdAt: -1 });
    res.json(departments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const addDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

export const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
