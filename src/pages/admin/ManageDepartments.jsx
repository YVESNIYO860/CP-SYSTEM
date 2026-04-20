import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, Select, ConfirmDialog } from '../../components/ui/FormElements';
import Modal from '../../components/ui/Modal';


export default function ManageDepartments() {
  const { getDepartments, getColleges, addDepartment, updateDepartment, deleteDepartment } = useData();
  const departments = getDepartments();
  const colleges = getColleges();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', collegeId: '' });

  const [deleteId, setDeleteId] = useState(null);

  const openModal = (dept = null) => {
    if (dept) {
      setEditingId(dept.id);
      setFormData({ name: dept.name, collegeId: dept.collegeId });
    } else {
      setEditingId(null);
      setFormData({ name: '', collegeId: colleges[0]?.id || '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateDepartment(editingId, formData);
    } else {
      addDepartment(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-50 tracking-tight">Manage Departments</h1>
          <p className="text-surface-400 mt-1">Configure academic departments within colleges.</p>
        </div>
        <Button onClick={() => openModal()} disabled={colleges.length === 0}>
          <Plus size={18} /> Add Department
        </Button>
      </div>

      {colleges.length === 0 && (
        <div className="bg-warning-500/10 border border-warning-500/20 text-warning-400 p-4 rounded-xl text-sm">
          Please add a College first before creating departments.
        </div>
      )}

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-800/50 border-b border-surface-700/50">
              <tr>
                <th className="table-header">Department Name</th>
                <th className="table-header">Parent College</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-8 text-center text-surface-400">No departments found.</td>
                </tr>
              ) : (
                departments.map((dept) => {
                  const parentCollege = colleges.find(c => c.id === dept.collegeId);
                  return (
                    <tr key={dept.id} className="table-row group">
                      <td className="table-cell font-medium text-surface-50">{dept.name}</td>
                      <td className="table-cell">
                        {parentCollege ? (
                          <span className="text-surface-300">
                            {parentCollege.name} <span className="text-surface-500 text-xs">({parentCollege.abbr})</span>
                          </span>
                        ) : (
                          <span className="text-danger-400 text-xs italic">Unknown College</span>
                        )}
                      </td>
                      <td className="table-cell text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openModal(dept)} className="p-1.5 text-surface-400 hover:text-surface-50 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => setDeleteId(dept.id)} className="p-1.5 text-surface-400 hover:text-danger-400 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Department' : 'Add New Department'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Department Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Computer Science"
          />
          <Select
            label="Select College"
            required
            value={formData.collegeId}
            onChange={(e) => setFormData({ ...formData, collegeId: e.target.value })}
          >
            {colleges.map(c => <option key={c.id} value={c.id}>{c.name} ({c.abbr})</option>)}
          </Select>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteDepartment(deleteId)}
        title="Delete Department"
        message="Are you sure you want to delete this department? Classes associated will be affected."
      />
    </div>
  );
}
