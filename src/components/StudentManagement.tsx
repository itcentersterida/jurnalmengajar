import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ImportDialog } from './ImportDialog';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, UserPlus, Edit, Trash2, Users, GraduationCap, Upload } from 'lucide-react';

export function StudentManagement({ students, classes, onUpdate, onBack }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    nim: '',
    classId: '',
    email: '',
    phone: '',
    address: '',
    birthDate: '',
    gender: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      nim: '',
      classId: '',
      email: '',
      phone: '',
      address: '',
      birthDate: '',
      gender: ''
    });
    setEditingStudent(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.nim || !formData.classId) {
      toast.error('Mohon lengkapi field yang diperlukan!');
      return;
    }

    // Check if NIM already exists (except when editing)
    const existingStudent = students.find(s => 
      s.nim === formData.nim && s.id !== editingStudent?.id
    );
    
    if (existingStudent) {
      toast.error('NIM sudah digunakan!');
      return;
    }

    const studentData = {
      ...formData,
      id: editingStudent?.id || Date.now(),
      classId: parseInt(formData.classId)
    };

    if (editingStudent) {
      onUpdate(prev => prev.map(s => s.id === editingStudent.id ? studentData : s));
      toast.success('Data siswa berhasil diperbarui!');
    } else {
      onUpdate(prev => [...prev, studentData]);
      toast.success('Siswa baru berhasil ditambahkan!');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      nim: student.nim,
      classId: student.classId.toString(),
      email: student.email || '',
      phone: student.phone || '',
      address: student.address || '',
      birthDate: student.birthDate || '',
      gender: student.gender || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (studentId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus siswa ini?')) {
      onUpdate(prev => prev.filter(s => s.id !== studentId));
      toast.success('Siswa berhasil dihapus!');
    }
  };

  const getClassName = (classId) => {
    const cls = classes.find(c => c.id === classId);
    return cls ? cls.name : 'N/A';
  };

  const getClassStats = () => {
    const stats = {};
    classes.forEach(cls => {
      stats[cls.id] = students.filter(s => s.classId === cls.id).length;
    });
    return stats;
  };

  const classStats = getClassStats();

  const handleImport = async (importData: any[]) => {
    const validStudents = [];
    const errors = [];

    for (let i = 0; i < importData.length; i++) {
      const row = importData[i];
      
      // Validate required fields
      if (!row.name || !row.nim || !row.className) {
        errors.push(`Baris ${i + 1}: Nama, NIM, dan kelas wajib diisi`);
        continue;
      }

      // Check if NIM already exists
      if (students.find(s => s.nim === row.nim)) {
        errors.push(`Baris ${i + 1}: NIM '${row.nim}' sudah digunakan`);
        continue;
      }

      // Find class by name
      const classObj = classes.find(c => c.name === row.className);
      if (!classObj) {
        errors.push(`Baris ${i + 1}: Kelas '${row.className}' tidak ditemukan`);
        continue;
      }

      validStudents.push({
        id: Date.now() + i,
        name: row.name,
        nim: row.nim,
        classId: classObj.id,
        email: row.email || '',
        phone: row.phone || '',
        address: row.address || '',
        birthDate: row.birthDate || '',
        gender: row.gender || ''
      });
    }

    if (errors.length > 0) {
      console.error('Import errors:', errors);
      toast.error(`Terdapat ${errors.length} error dalam data import`);
    }

    if (validStudents.length > 0) {
      onUpdate(prev => [...prev, ...validStudents]);
      toast.success(`Berhasil mengimpor ${validStudents.length} siswa`);
    }
  };

  const studentImportSample = [
    {
      name: 'Ahmad Fadil',
      nim: '001',
      className: '10A',
      gender: 'Laki-laki',
      email: 'ahmad@email.com',
      phone: '081234567890',
      address: 'Jl. Sudirman No. 1',
      birthDate: '2008-01-15'
    },
    {
      name: 'Siti Nurhaliza',
      nim: '002', 
      className: '10A',
      gender: 'Perempuan',
      email: 'siti@email.com',
      phone: '081234567891',
      address: 'Jl. Thamrin No. 2',
      birthDate: '2008-02-20'
    }
  ];

  const studentFieldMapping = {
    name: 'Nama lengkap siswa (wajib)',
    nim: 'NIM/NIS siswa (wajib)',
    className: 'Nama kelas siswa (wajib)',
    gender: 'Jenis kelamin (Laki-laki/Perempuan)',
    email: 'Email siswa (opsional)',
    phone: 'No. telepon siswa (opsional)',
    address: 'Alamat siswa (opsional)',
    birthDate: 'Tanggal lahir (YYYY-MM-DD, opsional)'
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
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Siswa</h2>
            <p className="text-gray-600">
              Kelola data siswa dan kelasnya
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
            <span>Import Siswa</span>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Tambah Siswa</span>
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingStudent ? 'Edit Siswa' : 'Tambah Siswa Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingStudent ? 'Perbarui informasi siswa' : 'Masukkan informasi siswa baru'}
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
                <Label htmlFor="nim">NIM/NIS *</Label>
                <Input
                  id="nim"
                  value={formData.nim}
                  onChange={(e) => setFormData(prev => ({ ...prev, nim: e.target.value }))}
                  placeholder="Masukkan NIM/NIS"
                  required
                />
              </div>
              <div>
                <Label htmlFor="classId">Kelas *</Label>
                <Select
                  value={formData.classId}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, classId: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id.toString()}>
                        {cls.name} ({classStats[cls.id]}/{cls.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="gender">Jenis Kelamin</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis kelamin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="birthDate">Tanggal Lahir</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, birthDate: e.target.value }))}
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
                <Label htmlFor="address">Alamat</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Masukkan alamat"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">
                  {editingStudent ? 'Perbarui' : 'Tambah'}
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
        title="Import Data Siswa"
        description="Upload file CSV untuk menambahkan beberapa siswa sekaligus"
        onImport={handleImport}
        sampleData={studentImportSample}
        fieldMapping={studentFieldMapping}
        templateName="siswa"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Siswa</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Laki-laki</p>
                <p className="text-2xl font-bold">
                  {students.filter(s => s.gender === 'Laki-laki').length}
                </p>
              </div>
              <GraduationCap className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Perempuan</p>
                <p className="text-2xl font-bold">
                  {students.filter(s => s.gender === 'Perempuan').length}
                </p>
              </div>
              <GraduationCap className="w-8 h-8 text-pink-500" />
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
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Siswa</CardTitle>
          <CardDescription>
            Kelola informasi siswa dan kelas yang diikuti
          </CardDescription>
        </CardHeader>
        <CardContent>
          {students.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>NIM/NIS</TableHead>
                    <TableHead>Kelas</TableHead>
                    <TableHead>Jenis Kelamin</TableHead>
                    <TableHead>Kontak</TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.nim}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{getClassName(student.classId)}</Badge>
                      </TableCell>
                      <TableCell>
                        {student.gender ? (
                          <Badge variant={student.gender === 'Laki-laki' ? 'default' : 'secondary'}>
                            {student.gender}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {student.email && <div>{student.email}</div>}
                          {student.phone && <div>{student.phone}</div>}
                          {!student.email && !student.phone && <span className="text-gray-400">-</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(student)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(student.id)}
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
              <p className="text-gray-500 mb-4">Belum ada data siswa</p>
              <Button onClick={() => setIsDialogOpen(true)} className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Tambah Siswa Pertama</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}