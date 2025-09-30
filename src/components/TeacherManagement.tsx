import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { ImportDialog } from './ImportDialog';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, UserPlus, Edit, Trash2, Users, BookOpen, Upload } from 'lucide-react';

export function TeacherManagement({ teachers, subjects, classes, onUpdate, onBack }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    email: '',
    phone: '',
    subject: '',
    classes: []
  });

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      password: '',
      email: '',
      phone: '',
      subject: '',
      classes: []
    });
    setEditingTeacher(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.username || !formData.subject) {
      toast.error('Mohon lengkapi field yang diperlukan!');
      return;
    }

    // Check if username already exists (except when editing)
    const existingTeacher = teachers.find(t => 
      t.username === formData.username && t.id !== editingTeacher?.id
    );
    
    if (existingTeacher) {
      toast.error('Username sudah digunakan!');
      return;
    }

    const teacherData = {
      ...formData,
      id: editingTeacher?.id || Date.now(),
      password: formData.password || 'password123' // Default password
    };

    if (editingTeacher) {
      onUpdate(prev => prev.map(t => t.id === editingTeacher.id ? teacherData : t));
      toast.success('Data guru berhasil diperbarui!');
    } else {
      onUpdate(prev => [...prev, teacherData]);
      toast.success('Guru baru berhasil ditambahkan!');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      username: teacher.username,
      password: '',
      email: teacher.email || '',
      phone: teacher.phone || '',
      subject: teacher.subject,
      classes: teacher.classes || []
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (teacherId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus guru ini?')) {
      onUpdate(prev => prev.filter(t => t.id !== teacherId));
      toast.success('Guru berhasil dihapus!');
    }
  };

  const handleClassToggle = (className, checked) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        classes: [...prev.classes, className]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        classes: prev.classes.filter(c => c !== className)
      }));
    }
  };

  const handleImport = async (importData: any[]) => {
    const validTeachers = [];
    const errors = [];

    for (let i = 0; i < importData.length; i++) {
      const row = importData[i];
      
      // Validate required fields
      if (!row.name || !row.username || !row.subject) {
        errors.push(`Baris ${i + 1}: Nama, username, dan mata pelajaran wajib diisi`);
        continue;
      }

      // Check if username already exists
      if (teachers.find(t => t.username === row.username)) {
        errors.push(`Baris ${i + 1}: Username '${row.username}' sudah digunakan`);
        continue;
      }

      // Parse classes (comma-separated)
      const teacherClasses = row.classes ? row.classes.split(',').map(c => c.trim()).filter(c => c) : [];

      validTeachers.push({
        id: Date.now() + i,
        name: row.name,
        username: row.username,
        password: row.password || 'password123',
        email: row.email || '',
        phone: row.phone || '',
        subject: row.subject,
        classes: teacherClasses
      });
    }

    if (errors.length > 0) {
      console.error('Import errors:', errors);
      toast.error(`Terdapat ${errors.length} error dalam data import`);
    }

    if (validTeachers.length > 0) {
      onUpdate(prev => [...prev, ...validTeachers]);
      toast.success(`Berhasil mengimpor ${validTeachers.length} guru`);
    }
  };

  const teacherImportSample = [
    {
      name: 'Bu Sari Wulandari',
      username: 'sari_wulandari',
      password: 'password123',
      email: 'sari@sekolah.com',
      phone: '081234567890',
      subject: 'Matematika',
      classes: '10A,10B'
    },
    {
      name: 'Pak Ahmad Hidayat',
      username: 'ahmad_hidayat',
      password: 'password123',
      email: 'ahmad@sekolah.com',
      phone: '081234567891',
      subject: 'Bahasa Indonesia',
      classes: '10A,10C'
    }
  ];

  const teacherFieldMapping = {
    name: 'Nama lengkap guru (wajib)',
    username: 'Username untuk login (wajib)',
    password: 'Password (opsional, default: password123)',
    email: 'Email guru (opsional)',
    phone: 'No. telepon guru (opsional)',
    subject: 'Mata pelajaran yang diampu (wajib)',
    classes: 'Kelas yang diampu, pisahkan dengan koma (opsional)'
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Guru</h2>
            <p className="text-gray-600">
              Kelola data guru dan pengajarannya
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button
            onClick={() => setIsImportDialogOpen(true)}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>Import Guru</span>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Tambah Guru</span>
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingTeacher ? 'Edit Guru' : 'Tambah Guru Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingTeacher ? 'Perbarui informasi guru' : 'Masukkan informasi guru baru'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nama Lengkap *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>
              <div>
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="Masukkan username"
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">
                  Password {editingTeacher ? '(kosongkan jika tidak ingin mengubah)' : '*'}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Masukkan password"
                  required={!editingTeacher}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Masukkan email"
                />
              </div>
              <div>
                <Label htmlFor="phone">No. Telepon</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Masukkan no. telepon"
                />
              </div>
              <div>
                <Label htmlFor="subject">Mata Pelajaran *</Label>
                <Select
                  value={formData.subject}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, subject: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih mata pelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.name}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kelas yang Diampu</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {classes.map(cls => (
                    <div key={cls.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`class-${cls.id}`}
                        checked={formData.classes.includes(cls.name)}
                        onCheckedChange={(checked) => handleClassToggle(cls.name, checked)}
                      />
                      <Label htmlFor={`class-${cls.id}`} className="text-sm">
                        {cls.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">
                  {editingTeacher ? 'Perbarui' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Import Dialog */}
      <ImportDialog
        isOpen={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        title="Import Data Guru"
        description="Upload file CSV untuk menambahkan beberapa guru sekaligus"
        onImport={handleImport}
        sampleData={teacherImportSample}
        fieldMapping={teacherFieldMapping}
        templateName="guru"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Guru</p>
                <p className="text-2xl font-bold">{teachers.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Mata Pelajaran</p>
                <p className="text-2xl font-bold">{subjects.length}</p>
              </div>
              <BookOpen className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kelas Aktif</p>
                <p className="text-2xl font-bold">{classes.length}</p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Teachers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Guru</CardTitle>
          <CardDescription>
            Kelola informasi guru dan mata pelajaran yang diampu
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teachers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Mata Pelajaran</TableHead>
                    <TableHead>Kelas</TableHead>
                    <TableHead>Kontak</TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell className="font-medium">{teacher.name}</TableCell>
                      <TableCell>{teacher.username}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{teacher.subject}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {teacher.classes?.map((className, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {className}
                            </Badge>
                          )) || <span className="text-gray-400">-</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {teacher.email && <div>{teacher.email}</div>}
                          {teacher.phone && <div>{teacher.phone}</div>}
                          {!teacher.email && !teacher.phone && <span className="text-gray-400">-</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(teacher)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(teacher.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Belum ada data guru</p>
              <Button onClick={() => setIsDialogOpen(true)} className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Tambah Guru Pertama</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}