import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, BookOpen, Save, Calendar, Clock } from 'lucide-react';

export function JournalEntry({ teacher, classes, subjects, onAddEntry, onBack }) {
  const [journalData, setJournalData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '',
    subject: teacher.subject,
    classId: '',
    material: '',
    activities: '',
    method: '',
    evaluation: '',
    followUp: '',
    notes: ''
  });

  const handleChange = (field, value) => {
    setJournalData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!journalData.time || !journalData.material || !journalData.activities || !journalData.classId) {
      toast.error('Mohon lengkapi field yang diperlukan!');
      return;
    }

    const entry = {
      ...journalData,
      teacher: teacher.name,
      createdAt: new Date().toISOString()
    };

    onAddEntry(entry);
    toast.success('Jurnal mengajar berhasil disimpan!');
    onBack();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Jurnal Mengajar</h2>
          <p className="text-gray-600">
            {teacher.subject} - Kelas {teacher.class}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Informasi Dasar</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="date">Tanggal</Label>
                <Input
                  id="date"
                  type="date"
                  value={journalData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Jam Pelajaran</Label>
                <Select
                  value={journalData.time}
                  onValueChange={(value) => handleChange('time', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jam pelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="07:30-08:15">07:30 - 08:15</SelectItem>
                    <SelectItem value="08:15-09:00">08:15 - 09:00</SelectItem>
                    <SelectItem value="09:00-09:45">09:00 - 09:45</SelectItem>
                    <SelectItem value="10:00-10:45">10:00 - 10:45</SelectItem>
                    <SelectItem value="10:45-11:30">10:45 - 11:30</SelectItem>
                    <SelectItem value="11:30-12:15">11:30 - 12:15</SelectItem>
                    <SelectItem value="13:00-13:45">13:00 - 13:45</SelectItem>
                    <SelectItem value="13:45-14:30">13:45 - 14:30</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="subject">Mata Pelajaran</Label>
                <Select
                  value={journalData.subject}
                  onValueChange={(value) => handleChange('subject', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih mata pelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects?.map(subject => (
                      <SelectItem key={subject.id} value={subject.name}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="classId">Kelas</Label>
                <Select
                  value={journalData.classId}
                  onValueChange={(value) => handleChange('classId', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacher.classes?.map(className => {
                      const classObj = classes?.find(c => c.name === className);
                      return classObj ? (
                        <SelectItem key={classObj.id} value={classObj.id.toString()}>
                          {classObj.name}
                        </SelectItem>
                      ) : null;
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5" />
              <span>Konten Pembelajaran</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="material">Materi Pembelajaran *</Label>
              <Input
                id="material"
                placeholder="Masukkan materi yang diajarkan"
                value={journalData.material}
                onChange={(e) => handleChange('material', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="activities">Kegiatan Pembelajaran *</Label>
              <Textarea
                id="activities"
                placeholder="Deskripsikan kegiatan pembelajaran yang dilakukan"
                value={journalData.activities}
                onChange={(e) => handleChange('activities', e.target.value)}
                rows={4}
                required
              />
            </div>
            <div>
              <Label htmlFor="method">Metode Pembelajaran</Label>
              <Select
                value={journalData.method}
                onValueChange={(value) => handleChange('method', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih metode pembelajaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ceramah">Ceramah</SelectItem>
                  <SelectItem value="diskusi">Diskusi</SelectItem>
                  <SelectItem value="praktikum">Praktikum</SelectItem>
                  <SelectItem value="presentasi">Presentasi</SelectItem>
                  <SelectItem value="tanya-jawab">Tanya Jawab</SelectItem>
                  <SelectItem value="kerja-kelompok">Kerja Kelompok</SelectItem>
                  <SelectItem value="demonstrasi">Demonstrasi</SelectItem>
                  <SelectItem value="project-based">Project Based Learning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Evaluation and Follow-up */}
        <Card>
          <CardHeader>
            <CardTitle>Evaluasi dan Tindak Lanjut</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="evaluation">Evaluasi Pembelajaran</Label>
              <Textarea
                id="evaluation"
                placeholder="Bagaimana hasil pembelajaran hari ini? Apakah tujuan pembelajaran tercapai?"
                value={journalData.evaluation}
                onChange={(e) => handleChange('evaluation', e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="followUp">Rencana Tindak Lanjut</Label>
              <Textarea
                id="followUp"
                placeholder="Apa yang akan dilakukan pada pertemuan selanjutnya?"
                value={journalData.followUp}
                onChange={(e) => handleChange('followUp', e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="notes">Catatan Tambahan</Label>
              <Textarea
                id="notes"
                placeholder="Catatan lain yang perlu diingat (hambatan, prestasi siswa, dll.)"
                value={journalData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={onBack}>
            Batal
          </Button>
          <Button type="submit" className="flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Simpan Jurnal</span>
          </Button>
        </div>
      </form>
    </div>
  );
}