import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FileUpload } from '../types';

export const Upload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<FileUpload | null>(null);
  const [generating, setGenerating] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [numQuestions, setNumQuestions] = useState(10);
  const [title, setTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadedFile(response.data);
      toast.success('File uploaded successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!uploadedFile) {
      toast.error('Please upload a file first');
      return;
    }

    setGenerating(true);
    setStreamContent('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/upload/generate-quiz/${uploadedFile.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            difficulty,
            numQuestions,
            title: title || 'Untitled Quiz',
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to start quiz generation');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (!reader) {
        throw new Error('No response body');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim() && line.startsWith('data: ')) {
            try {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;
              
              const data = JSON.parse(jsonStr);
              
              if (data.type === 'start') {
                // Initial connection message
                console.log('Quiz generation started');
              } else if (data.type === 'chunk') {
                fullContent += data.content;
                setStreamContent(fullContent);
              } else if (data.type === 'complete') {
                toast.success('Quiz generated successfully!');
                navigate(`/quiz/${data.quiz.id}`);
                setGenerating(false);
                return;
              } else if (data.type === 'error') {
                toast.error(data.message || 'Generation failed');
                setGenerating(false);
                return;
              }
            } catch (error) {
              console.error('Error parsing SSE data:', error, 'Line:', line);
              // Continue processing other lines
            }
          }
        }
      }
      
      // If we get here, the stream ended without a complete or error message
      toast.error('Stream ended unexpectedly');
      setGenerating(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate quiz');
      setGenerating(false);
    }
  };

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create AI Quiz</h1>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* File Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Study Material
          </label>
          <div className="flex items-center space-x-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Choose File
            </button>
            {file && (
              <span className="text-sm text-gray-600">{file.name}</span>
            )}
          </div>
          {file && !uploadedFile && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Upload File'}
            </button>
          )}
        </div>

        {/* Uploaded File Info */}
        {uploadedFile && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <p className="text-sm text-green-800">
              ✓ File uploaded: {uploadedFile.filename} ({Math.round(uploadedFile.size / 1024)} KB)
            </p>
          </div>
        )}

        {/* Quiz Configuration */}
        {uploadedFile && (
          <div className="space-y-4 border-t pt-6">
            <h2 className="text-xl font-semibold text-gray-900">Quiz Settings</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quiz Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter quiz title"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Questions
              </label>
              <input
                type="number"
                min="5"
                max="50"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <button
              onClick={handleGenerateQuiz}
              disabled={generating}
              className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50 font-medium"
            >
              {generating ? 'Generating Quiz...' : 'Generate Quiz with AI'}
            </button>
          </div>
        )}

        {/* Streaming Output */}
        {generating && streamContent && (
          <div className="border-t pt-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Generating...</h3>
            <div className="bg-gray-50 rounded-md p-4 max-h-64 overflow-y-auto">
              <pre className="text-xs text-gray-600 whitespace-pre-wrap">{streamContent}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

