import { useState } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, Select, Badge, ConfirmDialog, Avatar } from '../../components/ui/FormElements';
import Modal from '../../components/ui/Modal';



export default function ManageCPs() {
  const { getCPs, getColleges, getDepartments, getClasses, addUser, updateUser, deleteUser, unbookClass, resetCPPassword } = useData();
  const cps = getCPs();
  const colleges = getColleges();
  const departments = getDepartments();
  const classes = getClasses();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [resetInfo, setResetInfo] = useState(null); // For showing the newly generated password
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    whatsapp: '',
    regNo: '',
    classGroup: '',
    studentCount: '',
    college: 'College of Arts and Social Sciences (CASS)', 
    department: 'School of Law',
    password: 'CP@2026' 
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [unbookId, setUnbookId] = useState(null);

  const openModal = (cp = null) => {
    setError('');
    const firstCollege = colleges.length > 0 ? colleges[0].name : '';
    const childDepts = colleges.length > 0 ? departments.filter(d => d.collegeId === colleges[0].id) : [];
    const firstDept = childDepts.length > 0 ? childDepts[0].name : '';

    if (cp) {
      setEditingId(cp.id);
      setFormData({ 
        name: cp.name, 
        email: cp.email, 
        phone: cp.phone || '', 
        whatsapp: cp.whatsapp || '',
        regNo: cp.regNo || '',
        classGroup: cp.classGroup || '',
        studentCount: cp.studentCount || '',
        college: cp.college || firstCollege, 
        department: cp.department || firstDept,
        password: cp.password 
      });
    } else {
      setEditingId(null);
      setFormData({ 
        name: '', 
        email: '', 
        phone: '', 
        whatsapp: '',
        regNo: '',
        classGroup: '',
        studentCount: '',
        college: firstCollege, 
        department: firstDept,
        password: 'CP@2026' 
      });
    }
    setIsModalOpen(true);
  };

  const handleCollegeChange = (collegeName) => {
    const parentCol = colleges.find(c => c.name === collegeName);
    const childDepts = parentCol ? departments.filter(d => d.collegeId === parentCol.id) : [];
    setFormData({ 
      ...formData, 
      college: collegeName, 
      department: childDepts.length > 0 ? childDepts[0].name : '' 
    });
  };

  const handleResetPassword = (cp) => {
    const newPassword = resetCPPassword(cp.id);
    const cleanPhone = (cp.whatsapp || cp.phone || '').replace(/\D/g, '');
    const message = encodeURIComponent(`Hello ${cp.name}, your UR Booking CP Portal access key has been reset.\n\nNew Key: ${newPassword}\n\nPlease keep this key secure.`);
    const waLink = `https://wa.me/${cleanPhone}?text=${message}`;
    
    setResetInfo({ name: cp.name, password: newPassword, link: waLink });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        role: 'CP',
        studentCount: parseInt(formData.studentCount, 10) || 0
      };
      if (editingId) {
        await updateUser(editingId, payload);
        setSuccess('CP updated successfully!');
      } else {
        await addUser(payload);
        setSuccess('CP successfully enrolled and active!');
      }
      setIsModalOpen(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Management Suite</h1>
          <p className="text-surface-500 mt-1 font-medium">Provisioning and security of Class Representatives.</p>
        </div>
        <Button onClick={() => openModal()} disabled={departments.length === 0} className="shadow-lg shadow-primary-500/20 text-surface-50">
          <Plus size={18} /> Register Representative
        </Button>
      </div>

      {success && (
        <div className="p-4 mb-4 bg-success-50 text-success-700 border border-success-200 rounded-xl font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          {success}
        </div>
      )}

      <Card className="p-0 overflow-hidden bg-white border border-surface-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-50 border-b border-surface-200">
              <tr>
                <th className="table-header text-surface-900 font-black tracking-widest text-[10px]">Representative</th>
                <th className="table-header text-surface-900 font-black tracking-widest text-[10px]">Academic Profile</th>
                <th className="table-header text-surface-900 font-black tracking-widest text-[10px]">Contact/WhatsApp</th>
                <th className="table-header text-surface-900 font-black tracking-widest text-[10px]">Deployment</th>
                <th className="table-header text-right text-surface-900 font-black tracking-widest text-[10px]">Security / Edit</th>
              </tr>
            </thead>
            <tbody>
              {cps.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-surface-400 font-medium">Zero assets deployed. Register a CP to begin.</td>
                </tr>
              ) : (
                cps.map((cp) => {
                  const dept = departments.find(d => d.id === cp.departmentId);
                  const assignedClass = classes.find(c => c.id === cp.assignedClassId);
                  
                  return (
                    <tr key={cp.id} className="table-row group border-b border-surface-100 last:border-0 hover:bg-surface-50/50">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <Avatar name={cp.name} email={cp.email} size="md" />
                          <div>
                            <p className="font-bold text-surface-900 leading-tight">{cp.name}</p>
                            <p className="text-[10px] uppercase font-black tracking-widest text-primary-600 mt-0.5">{cp.department || 'General'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="text-[11px] font-black text-surface-900 uppercase tracking-tight">{cp.regNo || 'NO REG'}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-surface-500 font-medium">{cp.classGroup || 'No Group'}</p>
                          {cp.yearOfStudy && (
                            <span className="text-[9px] font-black bg-primary-50 text-primary-600 px-1.5 py-0.5 rounded border border-primary-100 uppercase">{cp.yearOfStudy}</span>
                          )}
                        </div>
                        <p className="text-[10px] text-surface-400 font-bold bg-surface-100 w-fit px-1.5 py-0.5 rounded mt-1">{cp.studentCount || 0} Students</p>
                      </td>
                      <td className="table-cell">
                        <p className="text-xs text-surface-700 font-bold leading-none">{cp.email}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <svg className="w-3.5 h-3.5 fill-[#25D366]" viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.028c0 2.119.554 4.188 1.61 6.01L0 24l6.135-1.61a11.75 11.75 0 005.912 1.599h.005c6.637 0 12.032-5.395 12.035-12.03a11.77 11.77 0 00-3.489-8.502" />
                           </svg>
                           <span className="text-[10px] text-surface-500 font-bold">{cp.whatsapp || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        {assignedClass ? (
                          <div className="flex items-center gap-2">
                             <div className="w-2.5 h-2.5 rounded-full bg-success-500 shadow-sm shadow-success-500/30" />
                            <span className="text-xs font-black text-surface-700">{assignedClass.name}</span>
                          </div>
                        ) : (
                          <Badge variant="neutral" className="bg-surface-100 text-surface-500 border-surface-200">STANDBY</Badge>
                        )}
                      </td>
                      <td className="table-cell text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleResetPassword(cp)}
                            className="p-2 text-surface-400 hover:text-success-600 hover:bg-success-50 rounded-xl transition-all"
                            title="Reset Secure Key & Send WhatsApp"
                          >
                             <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.028c0 2.119.554 4.188 1.61 6.01L0 24l6.135-1.61a11.75 11.75 0 005.912 1.599h.005c6.637 0 12.032-5.395 12.035-12.03a11.77 11.77 0 00-3.489-8.502" />
                           </svg>
                          </button>
                          <button onClick={() => openModal(cp)} className="p-2 text-surface-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => setDeleteId(cp.id)} className="p-2 text-surface-400 hover:text-danger-600 hover:bg-danger-50 rounded-xl transition-all">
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

      <Modal isOpen={!!resetInfo} onClose={() => setResetInfo(null)} title="Security Key Provisioned">
         <div className="p-1 space-y-6">
            <div className="p-6 bg-success-50 rounded-2xl border border-success-100 flex flex-col items-center text-center">
               <div className="h-12 w-12 bg-success-500 rounded-full flex items-center justify-center text-surface-50 mb-4 shadow-lg shadow-success-500/20">
                  <ShieldAlert size={24} />
               </div>
               <h3 className="text-lg font-black text-surface-900">New Key Generated</h3>
               <p className="text-sm text-surface-500 mt-1">A secure 10-character access key has been generated for <strong>{resetInfo?.name}</strong>.</p>
               
               <div className="mt-6 p-4 bg-white rounded-xl border-2 border-dashed border-success-200 w-full">
                  <p className="text-2xl font-black tracking-[0.2em] text-success-700">{resetInfo?.password}</p>
               </div>
            </div>

            <div className="flex flex-col gap-3">
               <a 
                 href={resetInfo?.link} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="w-full py-4 bg-[#25D366] hover:bg-[#128C7E] text-surface-50 font-black text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-[#25D366]/20"
               >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.028c0 2.119.554 4.188 1.61 6.01L0 24l6.135-1.61a11.75 11.75 0 005.912 1.599h.005c6.637 0 12.032-5.395 12.035-12.03a11.77 11.77 0 00-3.489-8.502" />
                  </svg>
                  Notify via WhatsApp
               </a>
               <Button variant="secondary" onClick={() => setResetInfo(null)} className="py-4 text-[10px] font-black uppercase tracking-widest rounded-xl">Dismiss</Button>
            </div>
         </div>
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Modify CP Metadata' : 'Enroll New Asset'}>
        <form onSubmit={handleSubmit} className="p-1 space-y-4">
          {error && <div className="p-3 bg-danger-50 border border-danger-200 text-danger-700 rounded-xl text-sm font-bold animate-shake">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Full CP Name"
            />
            <Input
              label="Registration Number"
              required
              value={formData.regNo}
              onChange={(e) => setFormData({ ...formData, regNo: e.target.value })}
              placeholder="e.g. 219012345"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-surface-700 ml-1">College</label>
              <select
                value={formData.college}
                onChange={(e) => handleCollegeChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
              >
                {colleges.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-surface-700 ml-1">School / Dept</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
              >
                {departments.filter(d => d.collegeId === colleges.find(c => c.name === formData.college)?.id).map(d => (
                   <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="email@ur.ac.rw"
            />
             <Input
              label="WhatsApp Number"
              required
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              placeholder="25078..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="My Class Group Name"
              required
              value={formData.classGroup}
              onChange={(e) => setFormData({ ...formData, classGroup: e.target.value })}
              placeholder="e.g. BSIT Year 2 Group A"
            />
            <Input
              label="Student Count"
              type="number"
              required
              value={formData.studentCount}
              onChange={(e) => setFormData({ ...formData, studentCount: e.target.value })}
              placeholder="Total students"
            />
          </div>

          {!editingId && (
            <Input
              label="Default Security Key"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          )}

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-surface-100">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="btn-primary">{editingId ? 'Update Record' : 'Enroll CP'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteUser(deleteId)}
        title="Delete CP"
        message="Are you sure you want to delete this Class Representative? If they are assigned to a class, the class will be unbooked."
      />

      <ConfirmDialog
        isOpen={!!unbookId}
        onClose={() => setUnbookId(null)}
        onConfirm={() => unbookClass(unbookId.classId, unbookId.cpId)}
        title="Unassign Class"
        message="Are you sure you want to unassign this CP from their class? They will need to book again."
        confirmLabel="Unassign"
      />
    </div>
  );
}
