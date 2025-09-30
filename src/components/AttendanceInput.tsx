import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Users, Calendar, Clock, Save, CheckCircle2, UserCheck } from 'lucide-react';

export function AttendanceInput({ students, teacher, classes, onAddRecord, onBack }) {
  const [attendanceData, setAttendanceData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '',
    subject: teacher.subject,
    classId: '',
    material: '',
    attendance: students.reduce((acc, student) => {
      acc[student.id] = { status: 'hadir', note: '' };
      return acc;
    }, {})
  });

  const handleAttendanceChange = (studentId, field, value) => {
    setAttendanceData(prev => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [studentId]: {
          ...prev.attendance[studentId],
          [field]: value
        }
      }
    }));
  };

  const handleMarkAllPresent = () => {
    const newAttendance = {};
    students.forEach(student => {
      newAttendance[student.id] = { status: 'hadir', note: '' };
    });
    setAttendanceData(prev => ({
      ...prev,
      attendance: newAttendance
    }));
    toast.success('Semua siswa ditandai hadir!');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!attendanceData.time || !attendanceData.material || !attendanceData.classId) {
      toast.error('Mohon lengkapi semua field yang diperlukan!');
      return;
    }

    const record = {
      ...attendanceData,
      teacher: teacher.name,
      createdAt: new Date().toISOString()
    };

    onAddRecord(record);
    toast.success('Presensi berhasil disimpan!');
    onBack();
  };

  const getAttendanceStats = () => {
    const stats = {
      hadir: 0,
      sakit: 0,
      izin: 0,
      alpha: 0
    };
    
    Object.values(attendanceData.attendance).forEach(attendance => {
      stats[attendance.status]++;
    });
    
    return stats;
  };

  const stats = getAttendanceStats();

  const getStatusColor = (status) => {
    switch (status) {
      case 'hadir': return 'bg-green-100 text-green-800';
      case 'sakit': return 'bg-yellow-100 text-yellow-800';
      case 'izin': return 'bg-blue-100 text-blue-800';
      case 'alpha': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'hadir': return 'Hadir';
      case 'sakit': return 'Sakit';
      case 'izin': return 'Izin';
      case 'alpha': return 'Alpha';
      default: return status;
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100 mb-6">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onBack}
            className="bg-white hover:bg-gray-50 border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-blue-600">
              Input Presensi Siswa
            </h2>
            <p className="text-gray-600 flex items-center space-x-2 mt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-medium">
                {teacher.subject}
              </span>
              <span className="text-gray-400">•</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-sm font-medium">
                Kelas {teacher.class}
              </span>
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="shadow-lg border border-blue-100">
          <CardHeader className="bg-blue-50 rounded-t-lg">
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-gray-800">Informasi Pembelajaran</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="date">Tanggal</Label>
                <Input
                  id="date"
                  type="date"
                  value={attendanceData.date}
                  onChange={(e) => setAttendanceData(prev => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Jam Pelajaran</Label>
                <Select
                  value={attendanceData.time}
                  onValueChange={(value) => setAttendanceData(prev => ({ ...prev, time: value }))}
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
                <Input
                  id="subject"
                  value={attendanceData.subject}
                  onChange={(e) => setAttendanceData(prev => ({ ...prev, subject: e.target.value }))}
                  readOnly
                  className="bg-gray-50"
                />
              </div>
              <div>
                <Label htmlFor="classId">Kelas</Label>
                <Select
                  value={attendanceData.classId}
                  onValueChange={(value) => setAttendanceData(prev => ({ ...prev, classId: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    {teacher.classes?.map(className => {
                      const classObj = classes.find(c => c.name === className);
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
            <div>
              <Label htmlFor="material">Materi Pembelajaran</Label>
              <Input
                id="material"
                placeholder="Masukkan materi yang diajarkan"
                value={attendanceData.material}
                onChange={(e) => setAttendanceData(prev => ({ ...prev, material: e.target.value }))}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Attendance List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Daftar Kehadiran Siswa</span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleMarkAllPresent}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center space-x-2 rounded-lg transition-colors duration-200"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Semua Hadir</span>
                </Button>
              </div>
            </CardTitle>
            <CardDescription>
              Pilih status kehadiran untuk setiap siswa
            </CardDescription>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge className={getStatusColor('hadir')}>
                Hadir: {stats.hadir}
              </Badge>
              <Badge className={getStatusColor('sakit')}>
                Sakit: {stats.sakit}
              </Badge>
              <Badge className={getStatusColor('izin')}>
                Izin: {stats.izin}
              </Badge>
              <Badge className={getStatusColor('alpha')}>
                Alpha: {stats.alpha}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {students.map((student) => (
                <div key={student.id} className="p-4 border rounded-lg">
                  <div className="flex items-start space-x-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {student.name}
                          </h4>
                          <p className="text-sm text-gray-500">
                            NIM: {student.nim}
                          </p>
                        </div>
                        <Badge className={getStatusColor(attendanceData.attendance[student.id]?.status || 'hadir')}>
                          {getStatusLabel(attendanceData.attendance[student.id]?.status || 'hadir')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium mb-2 block">Status Kehadiran</Label>
                          <RadioGroup
                            value={attendanceData.attendance[student.id]?.status || 'hadir'}
                            onValueChange={(value) => handleAttendanceChange(student.id, 'status', value)}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="hadir" id={`hadir-${student.id}`} />
                              <Label htmlFor={`hadir-${student.id}`} className="text-sm">Hadir</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sakit" id={`sakit-${student.id}`} />
                              <Label htmlFor={`sakit-${student.id}`} className="text-sm">Sakit</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="izin" id={`izin-${student.id}`} />
                              <Label htmlFor={`izin-${student.id}`} className="text-sm">Izin</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="alpha" id={`alpha-${student.id}`} />
                              <Label htmlFor={`alpha-${student.id}`} className="text-sm">Alpha</Label>
                            </div>
                          </RadioGroup>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-medium mb-2 block">Keterangan</Label>
                          <Input
                            placeholder="Keterangan (opsional)"
                            value={attendanceData.attendance[student.id]?.note || ''}
                            onChange={(e) => 
                              handleAttendanceChange(student.id, 'note', e.target.value)
                            }
                            className="text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={onBack}>
            Batal
          </Button>
          <Button type="submit" className="flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Simpan Presensi</span>
          </Button>
        </div>
      </form>
    </div>
  );
}