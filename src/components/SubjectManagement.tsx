import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ImportDialog } from './ImportDialog';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Plus, Edit, Trash2, BookOpen, GraduationCap, Upload } from 'lucide-react';

export function SubjectManagement({ subjects, onUpdate, onBack }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    category: '',
    credits: 2
  });

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      category: '',
      credits: 2
    });
    setEditingSubject(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.code) {
      toast.error('Mohon lengkapi field yang diperlukan!');
      return;
    }

    // Check if subject name or code already exists (except when editing)
    const existingSubject = subjects.find(s => 
      (s.name === formData.name || s.code === formData.code) && s.id !== editingSubject?.id
    );
    
    if (existingSubject) {
      toast.error('Nama atau kode mata pelajaran sudah digunakan!');
      return;
    }

    const subjectData = {
      ...formData,
      id: editingSubject?.id || Date.now(),
      code: formData.code.toUpperCase(),
      credits: parseInt(formData.credits)
    };

    if (editingSubject) {
      onUpdate(prev => prev.map(s => s.id === editingSubject.id ? subjectData : s));
      toast.success('Data mata pelajaran berhasil diperbarui!');
    } else {
      onUpdate(prev => [...prev, subjectData]);
      toast.success('Mata pelajaran baru berhasil ditambahkan!');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      code: subject.code,
      description: subject.description || '',
      category: subject.category || '',
      credits: subject.credits || 2
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (subjectId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus mata pelajaran ini?')) {
      onUpdate(prev => prev.filter(s => s.id !== subjectId));
      toast.success('Mata pelajaran berhasil dihapus!');
    }
  };

  const categories = [
    'Matematika dan Sains',
    'Bahasa',
    'Ilmu Pengetahuan Alam',
    'Ilmu Pengetahuan Sosial',
    'Seni dan Budaya',
    'Pendidikan Jasmani',
    'Keterampilan',
    'Agama dan Moral'
  ];

  const getCategoryColor = (category) => {
    const colors = {
      'Matematika dan Sains': 'bg-blue-100 text-blue-800',
      'Bahasa': 'bg-green-100 text-green-800',
      'Ilmu Pengetahuan Alam': 'bg-purple-100 text-purple-800',
      'Ilmu Pengetahuan Sosial': 'bg-orange-100 text-orange-800',
      'Seni dan Budaya': 'bg-pink-100 text-pink-800',
      'Pendidikan Jasmani': 'bg-red-100 text-red-800',
      'Keterampilan': 'bg-yellow-100 text-yellow-800',
      'Agama dan Moral': 'bg-indigo-100 text-indigo-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getSubjectStats = () => {
    const stats = {};
    categories.forEach(category => {
      stats[category] = subjects.filter(s => s.category === category).length;
    });
    return stats;
  };

  const subjectStats = getSubjectStats();
  const totalCredits = subjects.reduce((sum, s) => sum + (s.credits || 0), 0);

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
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Mata Pelajaran</h2>
            <p className="text-gray-600">
              Kelola mata pelajaran dan kurikulum
            </p>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Tambah Mata Pelajaran</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingSubject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingSubject ? 'Perbarui informasi mata pelajaran' : 'Masukkan informasi mata pelajaran baru'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nama Mata Pelajaran *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Matematika, Bahasa Indonesia"
                  required
                />
              </div>
              <div>
                <Label htmlFor="code">Kode Mata Pelajaran *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  placeholder="Contoh: MTK, BIN"
                  maxLength="10"
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">Kategori</Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih kategori</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="credits">Jumlah SKS/Kredit</Label>
                <Input
                  id="credits"
                  type="number"
                  min="1"
                  max="6"
                  value={formData.credits}
                  onChange={(e) => setFormData(prev => ({ ...prev, credits: e.target.value }))}
                  placeholder="Masukkan jumlah SKS"
                />
              </div>
              <div>
                <Label htmlFor="description">Deskripsi</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Deskripsi mata pelajaran"
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">
                  {editingSubject ? 'Perbarui' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Mata Pelajaran</p>
                <p className="text-2xl font-bold">{subjects.length}</p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total SKS</p>
                <p className="text-2xl font-bold">{totalCredits}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kategori Aktif</p>
                <p className="text-2xl font-bold">
                  {Object.values(subjectStats).filter(count => count > 0).length}
                </p>
              </div>
              <BookOpen className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Overview */}
      {subjects.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Distribusi Berdasarkan Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map(category => {
                const count = subjectStats[category] || 0;
                return count > 0 ? (
                  <div key={category} className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-900">{category}</p>
                    <p className="text-2xl font-bold text-blue-600">{count}</p>
                  </div>
                ) : null;
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subjects Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Mata Pelajaran</CardTitle>
          <CardDescription>
            Kelola mata pelajaran yang tersedia dalam kurikulum
          </CardDescription>
        </CardHeader>
        <CardContent>
          {subjects.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Mata Pelajaran</TableHead>
                    <TableHead>Kode</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-center">SKS</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subjects.map((subject) => (
                    <TableRow key={subject.id}>
                      <TableCell className="font-medium">{subject.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{subject.code}</Badge>
                      </TableCell>
                      <TableCell>
                        {subject.category ? (
                          <Badge className={getCategoryColor(subject.category)}>
                            {subject.category}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">{subject.credits || '-'}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">
                          {subject.description || <span className="text-gray-400">-</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(subject)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(subject.id)}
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
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Belum ada data mata pelajaran</p>
              <Button onClick={() => setIsDialogOpen(true)} className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Tambah Mata Pelajaran Pertama</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}