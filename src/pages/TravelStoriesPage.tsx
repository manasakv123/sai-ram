import { useEffect, useState } from 'react';
import { MapPin, Calendar, Plus, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { TravelStory } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const TravelStoriesPage = () => {
  useAuth();
  const [stories, setStories] = useState<TravelStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    location: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadStories();
  }, []);

  // ✅ Fetch all stories
  const loadStories = async () => {
    try {
      const response = await api.getAllStories();
      setStories(response.stories || []);
    } catch (error) {
      console.error('Failed to load stories:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle image selection and preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // ✅ Submit story to backend (with token)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setError('');
    setCreating(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('location', formData.location);
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      await api.createStory(formDataToSend);
      // Only clear form and close modal on success
      setFormData({ title: '', content: '', location: '' });
      setImageFile(null);
      setImagePreview(null);
      setShowCreateModal(false);
      await loadStories(); // Reload to show new story
    } catch (err) {
      console.error('Story creation error:', err);
      if (err instanceof Error) {
        // Handle specific error cases
        if (err.message.includes('log in')) {
          setError('Please log in again to continue');
        } else if (err.message.includes('image')) {
          setError('Please upload a valid image file (JPG, PNG, GIF, etc)');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to create story. Please try again.');
      }
    } finally {
      setCreating(false);
    }

  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Travel Stories</h1>
          <p className="text-gray-600">Share and explore amazing travel experiences</p>
        </div>
        <button
          onClick={() => {
                setError('');
                setShowCreateModal(true);
          }}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus className="h-5 w-5" />
          <span>Share Story</span>
        </button>
      </div>

      {/* Story list */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading stories...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div
              key={story.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-200"
            >
              {story.image_url && (
                <div className="h-48 overflow-hidden">
                  <img src={story.image_url} alt={story.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{story.title}</h3>
                {story.location && (
                  <div className="flex items-center space-x-1 text-sm text-gray-600 mb-3">
                    <MapPin className="h-4 w-4" />
                    <span>{story.location}</span>
                  </div>
                )}
                <p className="text-gray-700 mb-4 line-clamp-3">{story.content}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="font-medium">{story.user?.name || 'Anonymous'}</span>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(story.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create story modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Share Your Travel Story</h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setError('');
                    setFormData({ title: '', content: '', location: '' });
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Story Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Story Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all duration-200"
                    placeholder="Give your story a catchy title"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all duration-200"
                      placeholder="Where did this happen?"
                    />
                  </div>
                </div>

                {/* Content */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Your Story</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all duration-200 resize-none"
                    placeholder="Share your travel experience..."
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Add Photo (Optional)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-600 transition-colors duration-200">
                    {imagePreview ? (
                      <div className="relative">
                        <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 mb-1">Click to upload an image</p>
                        <p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB</p>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setError('');
                      setFormData({ title: '', content: '', location: '' });
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="flex-1 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creating ? 'Sharing...' : 'Share Story'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
