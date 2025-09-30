import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import { ImportDialog } from './ImportDialog';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Plus, Edit, Trash2, Users, School, Upload } from 'lucide-react';

export function ClassManagement({ classes, students, onUpdate, onBack }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    level: '',
    capacity: 30,
    description: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      level: '',
      capacity: 30,
      description: ''
    });
    setEditingClass(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.level || !formData.capacity) {
      toast.error('Mohon lengkapi field yang diperlukan!');
      return;
    }

    // Check if class name already exists (except when editing)
    const existingClass = classes.find(c => 
      c.name === formData.name && c.id !== editingClass?.id
    );
    
    if (existingClass) {
      toast.error('Nama kelas sudah digunakan!');
      return;
    }

    const classData = {
      ...formData,
      id: editingClass?.id || Date.now(),
      capacity: parseInt(formData.capacity),
      currentCount: editingClass ? getStudentCount(editingClass.id) : 0
    };

    if (editingClass) {
      onUpdate(prev => prev.map(c => c.id === editingClass.id ? classData : c));
      toast.success('Data kelas berhasil diperbarui!');
    } else {
      onUpdate(prev => [...prev, classData]);
      toast.success('Kelas baru berhasil ditambahkan!');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (classItem) => {
    setEditingClass(classItem);
    setFormData({
      name: classItem.name,
      level: classItem.level,
      capacity: classItem.capacity,
      description: classItem.description || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (classId) => {
    const studentCount = getStudentCount(classId);
    if (studentCount > 0) {
      toast.error('Tidak dapat menghapus kelas yang masih memiliki siswa!');
      return;
    }

    if (window.confirm('Apakah Anda yakin ingin menghapus kelas ini?')) {
      onUpdate(prev => prev.filter(c => c.id !== classId));
      toast.success('Kelas berhasil dihapus!');
    }
  };

  const getStudentCount = (classId) => {
    return students.filter(s => s.classId === classId).length;
  };

  const getCapacityStatus = (current, capacity) => {
    const percentage = (current / capacity) * 100;
    if (percentage >= 90) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  const getCapacityColor = (status) => {
    switch (status) {
      case 'danger': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const handleImport = async (importData: any[]) => {
    const validClasses = [];
    const errors = [];

    for (let i = 0; i < importData.length; i++) {
      const row = importData[i];
      
      // Validate required fields
      if (!row.name || !row.level) {
        errors.push(`Baris ${i + 1}: Nama kelas dan level wajib diisi`);
        continue;
      }

      // Check if class name already exists
      if (classes.find(c => c.name === row.name)) {
        errors.push(`Baris ${i + 1}: Nama kelas '${row.name}' sudah digunakan`);
        continue;
      }

      validClasses.push({
        id: Date.now() + i,
        name: row.name,
        level: row.level,
        capacity: parseInt(row.capacity) || 30,
        currentCount: 0,
        description: row.description || ''
      });
    }

    if (errors.length > 0) {
      console.error('Import errors:', errors);
      toast.error(`Terdapat ${errors.length} error dalam data import`);
    }

    if (validClasses.length > 0) {
      onUpdate(prev => [...prev, ...validClasses]);
      toast.success(`Berhasil mengimpor ${validClasses.length} kelas`);
    }
  };

  const classImportSample = [
    {
      name: '10A',
      level: '10',  
      capacity: '30',
      description: 'Kelas 10 A - Reguler'
    },
    {
      name: '10B',
      level: '10',
      capacity: '30',
      description: 'Kelas 10 B - Reguler'
    },
    {
      name: '11IPA1',
      level: '11',
      capacity: '32',
      description: 'Kelas 11 IPA 1'
    }
  ];

  const classFieldMapping = {
    name: 'Nama kelas (wajib, contoh: 10A, 11IPA1)',
    level: 'Level/tingkat kelas (wajib, contoh: 10, 11, 12)',
    capacity: 'Kapasitas maksimal siswa (opsional, default: 30)',
    description: 'Deskripsi kelas (opsional)'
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
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Kelas</h2>
            <p className="text-gray-600">
              Kelola kelas dan kapasitas siswa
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
            <span>Import Kelas</span>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Tambah Kelas</span>
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingClass ? 'Edit Kelas' : 'Tambah Kelas Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingClass ? 'Perbarui informasi kelas' : 'Masukkan informasi kelas baru'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nama Kelas *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: 10A, XI IPA 1"
                  required
                />
              </div>
              <div>
                <Label htmlFor="level">Tingkat *</Label>
                <Select
                  value={formData.level}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, level: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tingkat kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">Kelas 10</SelectItem>
                    <SelectItem value="11">Kelas 11</SelectItem>
                    <SelectItem value="12">Kelas 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="capacity">Kapasitas Siswa *</Label>
                <Input
                  id="capacity"
                  type="number"
                  min="1"
                  max="50"
                  value={formData.capacity}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="Masukkan kapasitas maksimal"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Deskripsi</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Deskripsi kelas (opsional)"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">
                  {editingClass ? 'Perbarui' : 'Tambah'}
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
        title="Import Data Kelas"
        description="Upload file CSV untuk menambahkan beberapa kelas sekaligus"
        onImport={handleImport}
        sampleData={classImportSample}
        fieldMapping={classFieldMapping}
        templateName="kelas"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Kelas</p>
                <p className="text-2xl font-bold">{classes.length}</p>
              </div>
              <School className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Siswa</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kapasitas Total</p>
                <p className="text-2xl font-bold">
                  {classes.reduce((sum, c) => sum + c.capacity, 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rata-rata Pengisian</p>
                <p className="text-2xl font-bold">
                  {classes.length > 0 
                    ? Math.round((students.length / classes.reduce((sum, c) => sum + c.capacity, 0)) * 100) 
                    : 0}%
                </p>
              </div>
              <School className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Classes Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Kelas</CardTitle>
          <CardDescription>
            Kelola kelas dan monitor kapasitas siswa
          </CardDescription>
        </CardHeader>
        <CardContent>
          {classes.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Kelas</TableHead>
                    <TableHead>Tingkat</TableHead>
                    <TableHead>Jumlah Siswa</TableHead>
                    <TableHead>Kapasitas</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classes.map((classItem) => {
                    const currentCount = getStudentCount(classItem.id);
                    const capacityStatus = getCapacityStatus(currentCount, classItem.capacity);
                    const percentage = (currentCount / classItem.capacity) * 100;
                    
                    return (
                      <TableRow key={classItem.id}>
                        <TableCell className="font-medium">{classItem.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">Kelas {classItem.level}</Badge>
                        </TableCell>
                        <TableCell>{currentCount}</TableCell>
                        <TableCell>{classItem.capacity}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span>{currentCount}/{classItem.capacity}</span>
                              <span>{Math.round(percentage)}%</span>
                            </div>
                            <Progress 
                              value={percentage} 
                              className={`h-2 ${getCapacityColor(capacityStatus)}`}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          {classItem.description || <span className="text-gray-400">-</span>}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(classItem)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(classItem.id)}
                              className="text-red-600 hover:text-red-700"
                              disabled={currentCount > 0}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <School className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Belum ada data kelas</p>
              <Button onClick={() => setIsDialogOpen(true)} className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Tambah Kelas Pertama</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}