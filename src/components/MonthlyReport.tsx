import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { ArrowLeft, FileText, Download, Calendar, Users, BookOpen, BarChart3 } from 'lucide-react';

export function MonthlyReport({ attendanceRecords, journalEntries, students, teacher, onBack }) {
  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });

  // Filter data based on selected period
  const filteredData = useMemo(() => {
    const filterByDate = (records) => {
      return records.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getMonth() + 1 === filters.month && 
               recordDate.getFullYear() === filters.year;
      });
    };

    return {
      attendance: filterByDate(attendanceRecords),
      journals: filterByDate(journalEntries)
    };
  }, [attendanceRecords, journalEntries, filters]);

  // Calculate summary statistics
  const summary = useMemo(() => {
    const totalSessions = filteredData.journals.length;
    const totalAttendanceRecords = filteredData.attendance.length;
    
    let totalPresent = 0;
    let totalStudentSessions = 0;

    filteredData.attendance.forEach(record => {
      Object.values(record.attendance).forEach(attendance => {
        totalStudentSessions++;
        if (attendance.present) totalPresent++;
      });
    });

    const attendanceRate = totalStudentSessions > 0 ? 
      Math.round((totalPresent / totalStudentSessions) * 100) : 0;

    const materialsCount = new Set(
      filteredData.journals.map(journal => journal.material)
    ).size;

    const methodsUsed = new Set(
      filteredData.journals.filter(j => j.method).map(j => j.method)
    ).size;

    return {
      totalSessions,
      totalAttendanceRecords,
      attendanceRate,
      materialsCount,
      methodsUsed,
      totalStudents: students.length
    };
  }, [filteredData, students]);

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const handleExportReport = () => {
    const reportContent = `
LAPORAN BULANAN JURNAL MENGAJAR
=====================================

Guru: ${teacher.name}
Mata Pelajaran: ${teacher.subject}
Kelas: ${teacher.class}
Periode: ${monthNames[filters.month - 1]} ${filters.year}

RINGKASAN
---------
Total Pertemuan: ${summary.totalSessions}
Jumlah Siswa: ${summary.totalStudents}
Tingkat Kehadiran: ${summary.attendanceRate}%
Materi yang Diajarkan: ${summary.materialsCount} topik
Metode Pembelajaran: ${summary.methodsUsed} variasi

JURNAL PEMBELAJARAN
-------------------
${filteredData.journals.map((journal, index) => `
${index + 1}. Tanggal: ${new Date(journal.date).toLocaleDateString('id-ID')}
   Jam: ${journal.time}
   Materi: ${journal.material}
   Kegiatan: ${journal.activities}
   Metode: ${journal.method || 'Tidak disebutkan'}
   Evaluasi: ${journal.evaluation || 'Tidak ada evaluasi'}
`).join('')}

REKAP KEHADIRAN
---------------
${students.map(student => {
  const studentAttendance = filteredData.attendance.map(record => 
    record.attendance[student.id]?.present ? 'H' : 'A'
  ).join(' ');
  const presentCount = filteredData.attendance.filter(record => 
    record.attendance[student.id]?.present
  ).length;
  const attendanceRate = filteredData.attendance.length > 0 ? 
    Math.round((presentCount / filteredData.attendance.length) * 100) : 0;
  
  return `${student.name} (${student.nim}): ${attendanceRate}% - ${studentAttendance}`;
}).join('\n')}

Laporan dibuat pada: ${new Date().toLocaleString('id-ID')}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-${filters.month}-${filters.year}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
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
            <h2 className="text-2xl font-bold text-gray-900">Laporan Bulanan</h2>
            <p className="text-gray-600">
              Rekap jurnal dan presensi untuk laporan administrasi
            </p>
          </div>
        </div>
        <Button onClick={handleExportReport} className="flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>Export Laporan</span>
        </Button>
      </div>

      {/* Period Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Periode Laporan</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Bulan</label>
              <Select
                value={filters.month.toString()}
                onValueChange={(value) => setFilters(prev => ({ ...prev, month: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthNames.map((month, index) => (
                    <SelectItem key={index} value={(index + 1).toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Tahun</label>
              <Select
                value={filters.year.toString()}
                onValueChange={(value) => setFilters(prev => ({ ...prev, year: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2026">2026</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Pertemuan</p>
                <p className="text-2xl font-bold">{summary.totalSessions}</p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tingkat Kehadiran</p>
                <p className="text-2xl font-bold">{summary.attendanceRate}%</p>
              </div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Materi Diajarkan</p>
                <p className="text-2xl font-bold">{summary.materialsCount}</p>
              </div>
              <FileText className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Metode Pembelajaran</p>
                <p className="text-2xl font-bold">{summary.methodsUsed}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Journal Entries */}
        <Card>
          <CardHeader>
            <CardTitle>Jurnal Pembelajaran</CardTitle>
            <CardDescription>
              Daftar jurnal mengajar untuk {monthNames[filters.month - 1]} {filters.year}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredData.journals.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {filteredData.journals.map((journal, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">
                        {journal.material}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        {new Date(journal.date).toLocaleDateString('id-ID')}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Jam: {journal.time}
                    </p>
                    <p className="text-sm text-gray-700 mb-2">
                      {journal.activities}
                    </p>
                    {journal.method && (
                      <Badge variant="secondary" className="text-xs">
                        {journal.method}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  Tidak ada jurnal untuk periode ini
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attendance Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Kehadiran</CardTitle>
            <CardDescription>
              Statistik kehadiran siswa per periode
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredData.attendance.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {summary.attendanceRate}%
                    </p>
                    <p className="text-sm text-gray-600">Rata-rata Kehadiran</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {summary.totalStudents}
                    </p>
                    <p className="text-sm text-gray-600">Total Siswa</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3">Detail per Pertemuan</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filteredData.attendance.map((record, index) => {
                      const presentCount = Object.values(record.attendance).filter(a => a.present).length;
                      const rate = Math.round((presentCount / students.length) * 100);
                      
                      return (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div>
                            <span className="text-sm font-medium">
                              {new Date(record.date).toLocaleDateString('id-ID')}
                            </span>
                            <span className="text-xs text-gray-500 ml-2">
                              {record.time}
                            </span>
                          </div>
                          <Badge variant={rate >= 80 ? 'default' : 'secondary'}>
                            {presentCount}/{students.length} ({rate}%)
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  Tidak ada data kehadiran untuk periode ini
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}