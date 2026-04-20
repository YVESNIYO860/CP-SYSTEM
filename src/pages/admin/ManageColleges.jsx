import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, ConfirmDialog } from '../../components/ui/FormElements';
import Modal from '../../components/ui/Modal';
import { formatDate } from '../../lib/utils';

export default function ManageColleges() {
  const { getColleges, addCollege, updateCollege, deleteCollege } = useData();
  const colleges = getColleges();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', abbr: '' });

  const [deleteId, setDeleteId] = useState(null);

  const openModal = (college = null) => {
    if (college) {
      setEditingId(college.id);
      setFormData({ name: college.name, abbr: college.abbr });
    } else {
      setEditingId(null);
      setFormData({ name: '', abbr: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCollege(editingId, formData);
      } else {
        await addCollege(formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-50 tracking-tight">Manage Colleges</h1>
          <p className="text-surface-400 mt-1">Add or edit university colleges.</p>
        </div>
        <Button onClick={() => openModal()} className="shadow-primary-600/20">
          <Plus size={18} /> Add College
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-800/50 border-b border-surface-700/50">
              <tr>
                <th className="table-header">College Name</th>
                <th className="table-header">Abbreviation</th>
                <th className="table-header">Created Date</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {colleges.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-surface-400">No colleges found. Add one to get started.</td>
                </tr>
              ) : (
                colleges.map((college) => (
                  <tr key={college.id} className="table-row group">
                    <td className="table-cell font-medium text-surface-50">{college.name}</td>
                    <td className="table-cell">
                      <span className="bg-surface-700/50 text-surface-300 px-2 py-1 rounded text-xs border border-surface-600">
                        {college.abbr}
                      </span>
                    </td>
                    <td className="table-cell text-surface-400">{formatDate(college.createdAt)}</td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openModal(college)} className="p-1.5 text-surface-400 hover:text-surface-50 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => setDeleteId(college.id)} className="p-1.5 text-surface-400 hover:text-danger-400 bg-surface-800 hover:bg-surface-700 rounded transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit College' : 'Add New College'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="College Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. College of Science and Technology"
          />
          <Input
            label="Abbreviation"
            required
            value={formData.abbr}
            onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
            placeholder="e.g. CST"
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteCollege(deleteId)}
        title="Delete College"
        message="Are you sure you want to delete this college? This action cannot be undone."
      />
    </div>
  );
}
