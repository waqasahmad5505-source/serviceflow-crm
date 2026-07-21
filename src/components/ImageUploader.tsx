import React, { useState, useRef } from 'react';
import { Upload, Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase, BUCKET_NAME } from '../lib/supabase';
import { toast } from 'react-hot-toast';

interface ImageUploaderProps {
  imageUrl: string;
  onUploadSuccess: (url: string) => void;
  onDelete?: () => void;
  folder: 'hero' | 'about' | 'gallery' | 'reviews' | 'logos' | 'services';
  label?: string;
  className?: string;
}

export function ImageUploader({
  imageUrl,
  onUploadSuccess,
  onDelete,
  folder,
  label = 'Upload Image',
  className = ''
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Downscale to reasonable dimensions (max 1200px)
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          }, 'image/jpeg', 0.82); // 82% quality compression is excellent
        };
        img.onerror = () => resolve(file);
        img.src = event.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setProgress(10);
    try {
      // Validate format
      const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
      const allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
      if (!allowed.includes(fileExt)) {
        toast.error('Only image formats (JPG, PNG, WebP, GIF) are supported.');
        setIsUploading(false);
        return;
      }

      setProgress(30);
      // Compress the image
      const compressed = await compressImage(file);
      setProgress(50);

      // Generate clean path
      const storedName = `${folder}/${Date.now()}_${Math.random().toString(36).substring(7)}.${compressed.name.split('.').pop()}`;
      
      let bucket = 'service-images';
      let uploadError = null;

      try {
        const { error } = await supabase.storage
          .from(bucket)
          .upload(storedName, compressed, { cacheControl: '3600', upsert: true });
        uploadError = error;
      } catch (e: any) {
        uploadError = e;
      }

      // Fallback to documents bucket if service-images doesn't exist
      if (uploadError && (uploadError.message?.toLowerCase().includes('bucket') || (uploadError as any).status === 404)) {
        bucket = BUCKET_NAME;
        const { error: fallbackErr } = await supabase.storage
          .from(bucket)
          .upload(storedName, compressed, { cacheControl: '3600', upsert: true });
        uploadError = fallbackErr;
      }

      if (uploadError) {
        throw uploadError;
      }

      setProgress(90);
      const { data } = supabase.storage.from(bucket).getPublicUrl(storedName);
      setProgress(100);
      onUploadSuccess(data.publicUrl);
      toast.success('Image uploaded successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Upload failed: ' + (error.message || 'Unknown error'));
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {imageUrl ? (
        <div className="relative group rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50 h-40 flex items-center justify-center">
          <img 
            src={imageUrl} 
            alt="Uploaded preview" 
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={triggerSelect}
              className="p-2 bg-white hover:bg-neutral-100 text-neutral-800 rounded-lg text-xs font-bold transition-transform hover:scale-105"
            >
              Replace
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-transform hover:scale-105"
                title="Delete Image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerSelect}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[140px] ${
            isDragging 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-neutral-300 hover:border-neutral-400 bg-neutral-50 hover:bg-neutral-100/50'
          }`}
        >
          {isUploading ? (
            <div className="space-y-2 flex flex-col items-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-xs text-neutral-500 font-medium">Uploading... {progress}%</p>
              <div className="w-24 bg-neutral-200 h-1 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="mx-auto w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-600">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-neutral-700">{label}</p>
              <p className="text-[10px] text-neutral-400">Drag & Drop or click to browse</p>
            </div>
          )}
        </div>
      )}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />
    </div>
  );
}
