import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  BarChart3, 
  PlusCircle,
  Clock,
  CheckCircle2,
  UserCog,
  GraduationCap,
  School,
  Settings
} from 'lucide-react';

export function Dashboard({ teacher, onNavigate, recentEntries, totalStudents }) {
  const quickStats = [
    {
      title: 'Total Siswa',
      value: totalStudents?.toString() || '0',
      icon: Users,
      color: 'stats-blue',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Jurnal Bulan Ini',
      value: recentEntries.length.toString(),
      icon: BookOpen,
      color: 'stats-emerald',
      bgColor: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
      textColor: 'text-emerald-600'
    },
    {
      title: 'Kehadiran Hari Ini',
      value: '92%',
      icon: CheckCircle2,
      color: 'stats-purple',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
      textColor: 'text-purple-600'
    }
  ];

  const mainMenuItems = [
    {
      title: 'Input Presensi',
      description: 'Catat kehadiran siswa untuk kelas hari ini',
      icon: Users,
      action: () => onNavigate('attendance'),
      color: 'bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 hover:border-blue-300',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-500'
    },
    {
      title: 'Tulis Jurnal',
      description: 'Buat jurnal mengajar untuk pembelajaran hari ini',
      icon: BookOpen,
      action: () => onNavigate('journal'),
      color: 'bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 border-emerald-200 hover:border-emerald-300',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-500'
    },
    {
      title: 'Rekap Presensi',
      description: 'Lihat rekap kehadiran siswa per periode',
      icon: Calendar,
      action: () => onNavigate('attendance-recap'),
      color: 'bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border-purple-200 hover:border-purple-300',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-500'
    },
    {
      title: 'Laporan Bulanan',
      description: 'Generate laporan jurnal dan presensi bulanan',
      icon: BarChart3,
      action: () => onNavigate('monthly-report'),
      color: 'bg-gradient-to-br from-amber-50 to-orange-100 hover:from-amber-100 hover:to-orange-200 border-amber-200 hover:border-orange-300',
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-500'
    }
  ];

  const managementMenuItems = [
    {
      title: 'Manajemen Guru',
      description: 'Kelola data guru dan mata pelajaran yang diampu',
      icon: UserCog,
      action: () => onNavigate('teacher-management'),
      color: 'bg-gradient-to-br from-indigo-50 to-indigo-100 hover:from-indigo-100 hover:to-indigo-200 border-indigo-200 hover:border-indigo-300',
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-500'
    },
    {
      title: 'Manajemen Siswa',
      description: 'Kelola data siswa dan kelas yang diikuti',
      icon: GraduationCap,
      action: () => onNavigate('student-management'),
      color: 'bg-gradient-to-br from-cyan-50 to-cyan-100 hover:from-cyan-100 hover:to-cyan-200 border-cyan-200 hover:border-cyan-300',
      iconColor: 'text-cyan-600',
      iconBg: 'bg-cyan-500'
    },
    {
      title: 'Manajemen Kelas',
      description: 'Kelola kelas dan kapasitas siswa',
      icon: School,
      action: () => onNavigate('class-management'),
      color: 'bg-gradient-to-br from-teal-50 to-teal-100 hover:from-teal-100 hover:to-teal-200 border-teal-200 hover:border-teal-300',
      iconColor: 'text-teal-600',
      iconBg: 'bg-teal-500'
    },
    {
      title: 'Manajemen Mata Pelajaran',
      description: 'Kelola mata pelajaran dalam kurikulum',
      icon: BookOpen,
      action: () => onNavigate('subject-management'),
      color: 'bg-gradient-to-br from-rose-50 to-rose-100 hover:from-rose-100 hover:to-rose-200 border-rose-200 hover:border-rose-300',
      iconColor: 'text-rose-600',
      iconBg: 'bg-rose-500'
    }
  ];

  return (
    <div>
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100">
          <h2 className="text-3xl font-bold text-blue-600 mb-2">
            Dashboard Jurnal Mengajar
          </h2>
          <p className="text-gray-600 flex items-center space-x-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
              {teacher.name}
            </span>
            <span className="text-gray-400">•</span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-medium">
              {teacher.subject}
            </span>
            {teacher.classes && (
              <>
                <span className="text-gray-400">•</span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-sm font-medium">
                  Kelas {teacher.classes.join(', ')}
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {quickStats.map((stat, index) => (
          <Card key={index} className={`hover:shadow-lg transition-all duration-300 ${stat.bgColor} border`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-semibold mb-1 ${stat.textColor}`}>
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-800">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg`}>
                  <stat.icon className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Menu */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
          <h3 className="text-xl font-bold text-gray-800">Menu Utama</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mainMenuItems.map((item, index) => (
            <Card 
              key={index} 
              className={`cursor-pointer transition-all duration-300 hover:shadow-xl ${item.color} border-2`}
              onClick={item.action}
            >
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 ${item.iconBg} rounded-xl shadow-lg`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold text-gray-800 mb-2 ${item.iconColor}`}>
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Management Menu - Only show for admin */}
      {teacher.username === 'admin' && (
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gray-600 rounded-lg">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Manajemen Data</h3>
            <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
              Admin Only
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {managementMenuItems.map((item, index) => (
              <Card 
                key={index} 
                className={`cursor-pointer transition-all duration-300 hover:shadow-xl ${item.color} border-2`}
                onClick={item.action}
              >
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 ${item.iconBg} rounded-xl shadow-lg`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-gray-800 mb-2 ${item.iconColor}`}>
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recent Entries */}
      <Card className="shadow-lg border border-gray-200">
        <CardHeader className="bg-blue-50 rounded-t-lg">
          <CardTitle className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <span className="text-gray-800">Jurnal Terbaru</span>
          </CardTitle>
          <CardDescription className="text-gray-600">
            Jurnal mengajar yang baru saja dibuat
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {recentEntries.length > 0 ? (
            <div className="space-y-4">
              {recentEntries.map((entry, index) => (
                <div key={index} className="flex items-start justify-between p-5 bg-white rounded-xl border border-blue-100 hover:shadow-md transition-all duration-200">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 mb-2">
                      {entry.subject} - {entry.class}
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">
                      Materi: {entry.material}
                    </p>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs font-medium">
                        {new Date(entry.date).toLocaleDateString('id-ID')}
                      </Badge>
                      <Badge variant="outline" className="border-emerald-200 text-emerald-700 text-xs font-medium">
                        {entry.time}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-500 mb-6 text-lg">Belum ada jurnal yang dibuat</p>
              <Button 
                onClick={() => onNavigate('journal')} 
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors duration-200"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Buat Jurnal Pertama</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}