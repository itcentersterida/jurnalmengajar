import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowLeft, Users, Calendar, Download, Filter } from 'lucide-react';

export function AttendanceRecap({ records, students, classes, onBack }) {
  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    studentId: 'all'
  });

  // Filter records based on selected filters
  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const recordDate = new Date(record.date);
      const matchMonth = recordDate.getMonth() + 1 === filters.month;
      const matchYear = recordDate.getFullYear() === filters.year;
      
      return matchMonth && matchYear;
    });
  }, [records, filters.month, filters.year]);

  // Calculate attendance statistics
  const attendanceStats = useMemo(() => {
    const stats = {};
    
    students.forEach(student => {
      stats[student.id] = {
        name: student.name,
        nim: student.nim,
        totalSessions: 0,
        presentSessions: 0,
        absentSessions: 0,
        attendanceRate: 0,
        notes: []
      };
    });

    filteredRecords.forEach(record => {
      Object.entries(record.attendance).forEach(([studentId, attendance]) => {
        if (stats[studentId]) {
          stats[studentId].totalSessions++;
          if (attendance.status === 'hadir') {
            stats[studentId].presentSessions++;
          } else {
            stats[studentId].absentSessions++;
            if (attendance.note) {
              stats[studentId].notes.push({
                date: record.date,
                note: attendance.note,
                status: attendance.status
              });
            }
          }
        }
      });
    });

    // Calculate attendance rate
    Object.keys(stats).forEach(studentId => {
      const stat = stats[studentId];
      if (stat.totalSessions > 0) {
        stat.attendanceRate = Math.round((stat.presentSessions / stat.totalSessions) * 100);
      }
    });

    return stats;
  }, [filteredRecords, students]);

  const getAttendanceColor = (rate) => {
    if (rate >= 90) return 'bg-green-100 text-green-800';
    if (rate >= 75) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const handleExport = () => {
    // Create CSV content
    const headers = ['Nama', 'NIM', 'Total Pertemuan', 'Hadir', 'Tidak Hadir', 'Persentase Kehadiran'];
    const rows = Object.values(attendanceStats).map(stat => [
      stat.name,
      stat.nim,
      stat.totalSessions,
      stat.presentSessions,
      stat.absentSessions,
      `${stat.attendanceRate}%`
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-presensi-${filters.month}-${filters.year}.csv`;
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
            <h2 className="text-2xl font-bold text-gray-900">Rekap Presensi</h2>
            <p className="text-gray-600">
              Laporan kehadiran siswa per periode
            </p>
          </div>
        </div>
        <Button onClick={handleExport} className="flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filter Periode</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="month">Bulan</Label>
              <Select
                value={filters.month.toString()}
                onValueChange={(value) => setFilters(prev => ({ ...prev, month: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Januari</SelectItem>
                  <SelectItem value="2">Februari</SelectItem>
                  <SelectItem value="3">Maret</SelectItem>
                  <SelectItem value="4">April</SelectItem>
                  <SelectItem value="5">Mei</SelectItem>
                  <SelectItem value="6">Juni</SelectItem>
                  <SelectItem value="7">Juli</SelectItem>
                  <SelectItem value="8">Agustus</SelectItem>
                  <SelectItem value="9">September</SelectItem>
                  <SelectItem value="10">Oktober</SelectItem>
                  <SelectItem value="11">November</SelectItem>
                  <SelectItem value="12">Desember</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="year">Tahun</Label>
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
            <div className="flex items-end">
              <div className="text-sm text-gray-600">
                <p>Total Pertemuan: {filteredRecords.length}</p>
                <p>Periode: {filters.month}/{filters.year}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Statistik Kehadiran</span>
          </CardTitle>
          <CardDescription>
            Ringkasan kehadiran siswa untuk periode {filters.month}/{filters.year}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(attendanceStats).length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Siswa</TableHead>
                    <TableHead>NIM</TableHead>
                    <TableHead className="text-center">Total Pertemuan</TableHead>
                    <TableHead className="text-center">Hadir</TableHead>
                    <TableHead className="text-center">Tidak Hadir</TableHead>
                    <TableHead className="text-center">Persentase</TableHead>
                    <TableHead>Keterangan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.values(attendanceStats).map((stat, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{stat.name}</TableCell>
                      <TableCell>{stat.nim}</TableCell>
                      <TableCell className="text-center">{stat.totalSessions}</TableCell>
                      <TableCell className="text-center">{stat.presentSessions}</TableCell>
                      <TableCell className="text-center">{stat.absentSessions}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={getAttendanceColor(stat.attendanceRate)}>
                          {stat.attendanceRate}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {stat.notes.length > 0 ? (
                          <div className="space-y-1">
                            {stat.notes.slice(0, 2).map((note, noteIndex) => (
                              <div key={noteIndex} className="text-xs text-gray-600">
                                {new Date(note.date).toLocaleDateString('id-ID')}: {note.note}
                              </div>
                            ))}
                            {stat.notes.length > 2 && (
                              <div className="text-xs text-gray-400">
                                +{stat.notes.length - 2} catatan lainnya
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                Tidak ada data presensi untuk periode {filters.month}/{filters.year}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}