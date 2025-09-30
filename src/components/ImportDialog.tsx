import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Card, CardContent } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { Upload, FileText, AlertCircle, CheckCircle, Download } from 'lucide-react';

interface ImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  onImport: (data: any[]) => Promise<void>;
  sampleData: any[];
  fieldMapping: Record<string, string>;
  templateName: string;
}

export function ImportDialog({
  isOpen,
  onClose,
  title,
  description,
  onImport,
  sampleData,
  fieldMapping,
  templateName
}: ImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<any[]>([]);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      setError('Hanya file CSV yang diperbolehkan');
      return;
    }

    setFile(selectedFile);
    setError('');
    
    // Read and preview CSV
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(row => row.trim());
      const headers = rows[0]?.split(',').map(h => h.trim().replace(/"/g, ''));
      const data = rows.slice(1).map(row => {
        const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
        const obj: any = {};
        headers?.forEach((header, index) => {
          obj[header] = values[index] || '';
        });
        return obj;
      }).filter(row => Object.values(row).some(val => val)); // Filter out empty rows
      
      setPreview(data.slice(0, 5)); // Show first 5 rows as preview
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    if (!file || preview.length === 0) return;

    setImporting(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        const rows = text.split('\n').filter(row => row.trim());
        const headers = rows[0]?.split(',').map(h => h.trim().replace(/"/g, ''));
        const data = rows.slice(1).map(row => {
          const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
          const obj: any = {};
          headers?.forEach((header, index) => {
            obj[header] = values[index] || '';
          });
          return obj;
        }).filter(row => Object.values(row).some(val => val));

        await onImport(data);
        toast.success(`Berhasil mengimpor ${data.length} data`);
        handleClose();
      };
      reader.readAsText(file);
    } catch (error) {
      toast.error('Gagal mengimpor data');
      console.error('Import error:', error);
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview([]);
    setError('');
    setImporting(false);
    onClose();
  };

  const downloadTemplate = () => {
    const headers = Object.keys(fieldMapping);
    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => 
        headers.map(header => `"${row[header] || ''}"`).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${templateName}_template.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>{title}</span>
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Template Download */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Template CSV</h3>
                  <p className="text-sm text-gray-600">
                    Unduh template untuk format yang benar
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={downloadTemplate}
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Template</span>
                </Button>
              </div>
              
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Format Kolom:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  {Object.entries(fieldMapping).map(([field, description]) => (
                    <div key={field} className="flex">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs mr-2 min-w-[120px]">
                        {field}
                      </span>
                      <span>{description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File Upload */}
          <div>
            <Label htmlFor="csvFile">Upload File CSV</Label>
            <Input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="mt-2"
            />
            {error && (
              <Alert className="mt-2" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Preview */}
          {preview.length > 0 && (
            <div>
              <h3 className="font-medium mb-2">Preview Data (5 baris pertama)</h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.keys(preview[0]).map((header, index) => (
                        <th key={index} className="px-3 py-2 text-left border-b">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, index) => (
                      <tr key={index} className="border-b">
                        {Object.values(row).map((value: any, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <Alert className="mt-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Ditemukan {preview.length} baris data untuk diimpor
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Import Progress */}
          {importing && (
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm">Mengimpor data...</span>
              </div>
              <Progress value={100} className="w-full" />
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleClose} disabled={importing}>
              Batal
            </Button>
            <Button
              onClick={handleImport}
              disabled={!file || preview.length === 0 || importing}
              className="flex items-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>
                {importing ? 'Mengimpor...' : `Impor ${preview.length} Data`}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}