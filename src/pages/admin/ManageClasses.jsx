import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, Select, Badge, ConfirmDialog } from '../../components/ui/FormElements';
import Modal from '../../components/ui/Modal';

export default function ManageClasses() {
  const { getClasses, getDepartments, getCPs, addClass, updateClass, deleteClass } = useData();
  const classes = getClasses();
  const departments = getDepartments();
  const cps = getCPs();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', departmentId: '', year: 1, capacity: 40 });

  const [deleteId, setDeleteId] = useState(null);

  const openModal = (cls = null) => {
    if (cls) {
      setEditingId(cls.id);
      setFormData({ name: cls.name, departmentId: cls.departmentId, year: cls.year, capacity: cls.capacity });
    } else {
      setEditingId(null);
      setFormData({ name: '', departmentId: departments[0]?.id || '', year: 1, capacity: 40 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateClass(editingId, formData);
    } else {
      addClass(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-50 tracking-tight">Manage Classes</h1>
          <p className="text-surface-400 mt-1">Create classes. CPs will be able to book these.</p>
        </div>
        <Button onClick={() => openModal()} disabled={departments.length === 0}>
          <Plus size={18} /> Add Class
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-800/50 border-b border-surface-700/50">
              <tr>
                <th className="table-header">Class Name</th>
                <th className="table-header">Department / Year</th>
                <th className="table-header">Capacity</th>
                <th className="table-header">Status</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-surface-400">No classes found.</td>
                </tr>
              ) : (
                classes.map((cls) => {
                  const dept = departments.find(d => d.id === cls.departmentId);
                  const bookedBy = cps.find(c => c.id === cls.bookedById);
                  
                  return (
                    <tr key={cls.id} className="table-row group">
                      <td className="table-cell font-medium text-surface-50">{cls.name}</td>
                      <td className="table-cell">
                        <div>
                          <span className="text-surface-200">{dept?.name || 'Unknown'}</span>
                          <span className="text-surface-500 text-xs ml-2">Yr {cls.year}</span>
                        </div>
                      </td>
                      <td className="table-cell text-surface-300">{cls.capacity} students</td>
                      <td className="table-cell">
                        {cls.bookedById ? (
                          <Badge variant="primary">Booked by {bookedBy?.name || 'Unknown'}</Badge>
                        ) : (
                          <Badge variant="success">Available</Badge>
                        )}
                      </td>
                      <td className="table-cell text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openModal(cls)} className="p-1.5 text-surface-400 hover:text-surface-50 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => setDeleteId(cls.id)} className="p-1.5 text-surface-400 hover:text-danger-400 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Class' : 'Add New Class'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Class Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. CS Year 2 Group A"
          />
          <Select
            label="Department"
            required
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
          >
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Academic Year"
              type="number"
              required
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 1 })}
              placeholder="e.g. 1"
            />
            <Input
              label="Classroom Capacity"
              type="number"
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
              placeholder="e.g. 120"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteClass(deleteId)}
        title="Delete Class"
        message="Are you sure you want to delete this class? This action cannot be undone."
      />
    </div>
  );
}
