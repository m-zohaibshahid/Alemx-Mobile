export interface PresignedUrlRequest {
    resource: "posts" | "stories" | "reels" | "musics" | "comments";
    file_type: "images" | "videos" | "documents" | "audio";
    mime_type: string;   // e.g. "image/jpeg", "video/mp4"
    file_size: number;   // in bytes
    filename: string;    // original filename (e.g. "photo.jpg")
    is_paid: boolean;    // true for paid posts, false for unpaid
  }

  export interface PresignedUrlResponse {
    success: boolean;
    data: {
      upload_url: string;   // S3 bucket upload endpoint
      fields: {
        "Content-Type": string;
        key: string;
        "x-amz-algorithm": string;
        "x-amz-credential": string;
        "x-amz-date": string;
        policy: string;
        "x-amz-signature": string;
      };
      key: string;       // S3 object key (path in bucket)
      file_url: string;  // Final CDN URL for accessing the file
    };
  }

  export interface UploadRegisterRequest {
    file_url: string; // S3 key from presigned upload
    resource: "posts" | "stories" | "reels" | "musics" | "comments";
    is_paid: boolean;
    filters: Record<string, any>; // e.g., brightness, contrast, etc.
    payment_data: Record<string, any>; // Payment data for paid content
    processing_metadata: {
      originalSize: number;   // Original file size in bytes
      processedSize: number;  // Processed file size in bytes
      processingTime: number; // Processing time in ms
    };
    original_filename: string; // Original filename before processing
    processing_type: "none" | "trimmed" | "cropped" | "filtered" | "compressed";
  }

  export interface UploadRegisterResponse {
    success: boolean;
    data: {
      id: number;
      url: string; // Final CDN URL
      is_paid: boolean;
      filters: Record<string, any>;
      payment_data: Record<string, any>;
      type: "image" | "video" | "document" | "audio";
      processing_metadata: {
        originalSize: number;
        processedSize: number;
        processingTime: number;
      };
      original_filename: string;
      processing_type: "none" | "trimmed" | "cropped" | "filtered" | "compressed";
    };
  }
  
  