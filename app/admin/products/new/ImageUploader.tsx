"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X, UploadCloud } from "lucide-react";

type Props = {
  images: string[];
  onChange: (images: string[]) => void;
};

export default function ImageUploader({ images, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    setError("");

    const selectedFiles = Array.from(files);

    if (images.length + selectedFiles.length > 10) {
      setError("Maximum 10 images are allowed.");
      return;
    }

    for (const file of selectedFiles) {
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be under 5MB.");
        return;
      }
    }

    setUploading(true);

    try {
      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
      }

      onChange([...images, ...data.images]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <button
        type="button"
        disabled={uploading || images.length >= 10}
        onClick={() => inputRef.current?.click()}
        className="w-full min-h-36 border-2 border-dashed border-white/15 hover:border-[#D8A73B] rounded-xl bg-[#080808] flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-[#D8A73B] transition-colors disabled:opacity-50"
      >
        {uploading ? (
          <LoaderCircle size={30} className="animate-spin" />
        ) : (
          <UploadCloud size={30} />
        )}

        <span className="text-sm font-medium">
          {uploading ? "Uploading images..." : "Click to upload images"}
        </span>
      </button>

      {uploading && (
        <p className="text-xs text-[#D8A73B] mt-3">
          Please wait while your images upload to Cloudinary.
        </p>
      )}

      {error && (
        <p className="text-sm text-red-400 mt-3">{error}</p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-5">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="relative group aspect-square rounded-lg overflow-hidden border border-white/10 bg-[#080808]"
            >
              <img
                src={url}
                alt={`Product image ${index + 1}`}
                className="w-full h-full object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                aria-label={`Remove image ${index + 1}`}
              >
                <X size={16} />
              </button>

              {index === 0 && (
                <span className="absolute bottom-0 left-0 right-0 bg-black/75 text-[#D8A73B] text-xs text-center py-2">
                  Main Image
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-500 mt-3">
        {images.length}/10 images uploaded
      </p>
    </div>
  );
}
