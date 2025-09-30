import React, { useState, useEffect } from 'react';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import { AttendanceInput } from './components/AttendanceInput';
import { JournalEntry } from './components/JournalEntry';
import { AttendanceRecap } from './components/AttendanceRecap';
import { MonthlyReport } from './components/MonthlyReport';
import { TeacherManagement } from './components/TeacherManagement';
import { StudentManagement } from './components/StudentManagement';
import { ClassManagement } from './components/ClassManagement';
import { SubjectManagement } from './components/SubjectManagement';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { LogOut } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);

  // Clear all records on component mount
  useEffect(() => {
    setAttendanceRecords([]);
    setJournalEntries([]);
  }, []);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  // Load data on component mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    // Clear all database except admin login
    // Only keeping Administrator account with the requested credentials
    setTeachers([
      { id: 0, username: 'admin', password: 'Bismillah123!', name: 'Administrator', subject: 'Semua Mata Pelajaran', classes: ['Semua Kelas'] },
    ]);

    // Clear all other data
    setStudents([]);
    setClasses([]);
    setSubjects([]);
  };

  const addAttendanceRecord = (record) => {
    setAttendanceRecords(prev => [...prev, { ...record, id: Date.now() }]);
  };

  const addJournalEntry = (entry) => {
    setJournalEntries(prev => [...prev, { ...entry, id: Date.now() }]);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
        <LoginForm onLogin={handleLogin} teachers={teachers} />
        <Toaster />
      </div>
    );
  }

  const renderCurrentView = () => {
    // Get students for current teacher's classes
    const teacherStudents = students.filter(student => {
      const studentClass = classes.find(c => c.id === student.classId);
      return currentUser.classes && currentUser.classes.includes(studentClass?.name);
    });

    switch (currentView) {
      case 'attendance':
        return (
          <AttendanceInput
            students={teacherStudents}
            teacher={currentUser}
            classes={classes}
            onAddRecord={addAttendanceRecord}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'journal':
        return (
          <JournalEntry
            teacher={currentUser}
            classes={classes}
            subjects={subjects}
            onAddEntry={addJournalEntry}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'attendance-recap':
        return (
          <AttendanceRecap
            records={attendanceRecords}
            students={teacherStudents}
            classes={classes}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'monthly-report':
        return (
          <MonthlyReport
            attendanceRecords={attendanceRecords}
            journalEntries={journalEntries}
            students={teacherStudents}
            teacher={currentUser}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'teacher-management':
        return (
          <TeacherManagement
            teachers={teachers}
            subjects={subjects}
            classes={classes}
            onUpdate={setTeachers}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'student-management':
        return (
          <StudentManagement
            students={students}
            classes={classes}
            onUpdate={setStudents}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'class-management':
        return (
          <ClassManagement
            classes={classes}
            students={students}
            onUpdate={setClasses}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'subject-management':
        return (
          <SubjectManagement
            subjects={subjects}
            onUpdate={setSubjects}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      default:
        return (
          <Dashboard
            teacher={currentUser}
            onNavigate={setCurrentView}
            recentEntries={journalEntries.slice(-3)}
            totalStudents={teacherStudents.length}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">J</span>
                </div>
                <h1 className="text-xl font-bold text-blue-600">
                  Jurnal Mengajar
                </h1>
              </div>
              <div className="h-6 w-px bg-gray-300"></div>
              <span className="text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded-full">
                Selamat datang, {currentUser.name}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-2 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderCurrentView()}
      </main>

      <Toaster />
    </div>
  );
}