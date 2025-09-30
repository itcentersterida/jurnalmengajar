import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { User, Lock } from 'lucide-react';

export function LoginForm({ onLogin, teachers = [] }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Use default teachers if none provided
    const defaultTeachers = [
      { id: 0, username: 'admin', password: 'admin123', name: 'Administrator', subject: 'Semua Mata Pelajaran', classes: ['Semua Kelas'] },
      { id: 1, username: 'guru1', password: 'password123', name: 'Bu Sari Wulandari', subject: 'Matematika', classes: ['10A', '10B'] },
      { id: 2, username: 'guru2', password: 'password123', name: 'Pak Ahmad Hidayat', subject: 'Bahasa Indonesia', classes: ['10A', '10C'] },
      { id: 3, username: 'guru3', password: 'password123', name: 'Bu Dewi Kusuma', subject: 'Bahasa Inggris', classes: ['10B', '10C'] },
    ];

    const teachersList = teachers.length > 0 ? teachers : defaultTeachers;
    const teacher = teachersList.find(
      t => t.username === formData.username && t.password === formData.password
    );

    if (teacher) {
      toast.success(`Selamat datang, ${teacher.name}!`);
      onLogin(teacher);
    } else {
      toast.error('Username atau password salah!');
    }

    setIsLoading(false);
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <Card className="w-full max-w-md shadow-xl border border-blue-200 relative z-10">
      <CardHeader className="space-y-4 bg-blue-50 rounded-t-lg">
        <div className="flex justify-center mb-2">
          <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">J</span>
          </div>
        </div>
        <CardTitle className="text-2xl text-center font-bold text-blue-600">
          Login Guru
        </CardTitle>
        <CardDescription className="text-center text-gray-600">
          Masuk ke sistem jurnal mengajar
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-blue-500" />
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Masukkan username"
                value={formData.username}
                onChange={handleChange}
                className="pl-10 border-blue-200 focus:border-blue-400 focus:ring-blue-400 bg-white/70"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-blue-500" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Masukkan password"
                value={formData.password}
                onChange={handleChange}
                className="pl-10 border-blue-200 focus:border-blue-400 focus:ring-blue-400 bg-white/70"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold rounded-lg transition-colors duration-200" disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>
        
        <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-sm font-semibold text-amber-800 mb-3 flex items-center space-x-2">
            <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
            <span>Demo Login:</span>
          </p>
          <div className="space-y-2 text-xs">
            <div className="bg-red-100 rounded p-2 border border-red-200">
              <span className="font-medium text-red-700">Username:</span> <span className="text-red-800">admin</span> | 
              <span className="font-medium text-red-700"> Password:</span> <span className="text-red-800">admin123</span>
              <br />
              <span className="text-red-600 text-xs font-semibold">(Administrator - Full Access)</span>
            </div>
            <div className="bg-white rounded p-2 border border-amber-100">
              <span className="font-medium text-amber-700">Username:</span> <span className="text-amber-800">guru1</span> | 
              <span className="font-medium text-amber-700"> Password:</span> <span className="text-amber-800">password123</span>
              <br />
              <span className="text-amber-600 text-xs">(Bu Sari - Matematika)</span>
            </div>
            <div className="bg-white rounded p-2 border border-amber-100">
              <span className="font-medium text-amber-700">Username:</span> <span className="text-amber-800">guru2</span> | 
              <span className="font-medium text-amber-700"> Password:</span> <span className="text-amber-800">password123</span>
              <br />
              <span className="text-amber-600 text-xs">(Pak Ahmad - B. Indonesia)</span>
            </div>
            <div className="bg-white rounded p-2 border border-amber-100">
              <span className="font-medium text-amber-700">Username:</span> <span className="text-amber-800">guru3</span> | 
              <span className="font-medium text-amber-700"> Password:</span> <span className="text-amber-800">password123</span>
              <br />
              <span className="text-amber-600 text-xs">(Bu Dewi - B. Inggris)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}