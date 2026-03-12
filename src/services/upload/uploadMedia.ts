import { getPresignedUrl } from "./getPresignedUrl";
import { registerUploadFile } from "./registerUploadFile";

type MediaFile = {
  uri: string;
  fileName: string;
  fileSize: number;
  type: string; // mime type e.g. "image/jpeg", "video/mp4", "application/pdf"
  width?: number;
  height?: number;
  duration?: number;
};

interface AdditionalData {
  price?: number;
  asset?: string;
  filters?: Record<string, any>;
  texts?: any[];
  stickers?: any[];
  [key: string]: any; // for flexibility
}

interface UploadOptions {
  onProgress?: (progress: number) => void;
  retryCount?: number;
  maxRetries?: number;
}

const uploadMedia = async (
  media: MediaFile | any, // for flexibility
  resource: 'posts' | 'stories' | 'reels' | 'musics' | 'comments',
  is_paid: boolean,
  additionalData: AdditionalData = {},
  options: UploadOptions = {}
) => {
  const { onProgress, retryCount = 0, maxRetries = 3 } = options;
  const startTime = Date.now();

  console.log('📤 uploadMedia - START', {
    resource,
    is_paid,
    retryCount,
    mediaInfo: {
      uri: media.uri,
      fileName: media.fileName,
      fileSize: media.fileSize,
      type: media.type,
      width: media.width,
      height: media.height,
      duration: media.duration
    },
    additionalData: {
      hasFilters: !!additionalData.filters,
      hasTexts: !!additionalData.texts,
      hasStickers: !!additionalData.stickers,
      price: additionalData.price
    }
  });

  try {
    // 1. Detect file_type dynamically
    let file_type: 'images' | 'videos' | 'documents' | 'audio' = 'images';
    if (media.type && typeof media.type === 'string') {
      if (media.type.startsWith('image/')) {
        file_type = 'images';
      } else if (media.type.startsWith('video/')) {
        file_type = 'videos';
      } else if (media.type.startsWith('application/')) {
        file_type = 'documents';
      } else if (media.type.startsWith('audio/')) {
        file_type = 'audio';
      }
    }
    console.log("File have_________", media)
    console.log('📤 Step 1: File type detected:', file_type);

    // 2. Prepare file object for FormData
    const file = {
      uri: media.uri.startsWith('/') ? `file://${media.uri}` : media.uri,
      type: media.type,
      name: media.fileName,
    };

    // Report initial progress
    onProgress?.(5);
    console.log('📤 Progress: 5% - Initial setup complete');


    const presigned = await getPresignedUrl({
      resource,
      file_type,
      mime_type: file.type,
      file_size: media.fileSize,
      filename: file.name,
      is_paid,
    });

    const { upload_url, fields, key, file_url } = presigned.data;
    onProgress?.(10);
    console.log('📤 Progress: 10% - Presigned URL obtained');

    // 4. Build FormData
    console.log('📤 Step 4: Building FormData...');
    const formData = new FormData();
    Object.keys(fields).forEach(k => {
      //@ts-ignore
      formData.append(k, fields[k]);
    });
    formData.append('file', file); // append actual file last
    console.log('📤 Step 4: FormData built with file:', file.name);

    // 5. Upload raw file to S3 with progress tracking
    console.log('📤 Step 5: Starting S3 upload to:', upload_url);
    const xhr = new XMLHttpRequest();

    const uploadPromise = new Promise<void>((resolve, reject) => {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          // Map upload progress to 10-80% range
          const uploadProgress = Math.round((event.loaded / event.total) * 70) + 10;
          console.log('📤 Upload progress:', {
            loaded: event.loaded,
            total: event.total,
            percentage: uploadProgress
          });
          onProgress(uploadProgress);
        }
      });

      xhr.addEventListener('load', () => {
        console.log('📤 XHR load event - Status:', xhr.status);
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log('📤 S3 upload successful');
          resolve();
        } else {
          console.error('📤 ❌ S3 upload failed:', {
            status: xhr.status,
            response: xhr.responseText
          });
          reject(new Error(`S3 Upload Failed with status ${xhr.status}: ${xhr.responseText}`));
        }
      });

      xhr.addEventListener('error', (error) => {
        console.error('📤 ❌ XHR network error:', error);
        reject(new Error('Network error during S3 upload'));
      });

      xhr.addEventListener('abort', () => {
        console.error('📤 ❌ Upload aborted');
        reject(new Error('Upload aborted'));
      });

      xhr.open('POST', upload_url);
      xhr.send(formData);
      console.log('📤 XHR request sent');
    });

    await uploadPromise;
    onProgress?.(85);
    console.log('📤 Progress: 85% - S3 upload complete');

    // 6. Calculate processing time
    const processingTime = Date.now() - startTime;

    // 7. Register file with backend using file_url from pre-signed response
    console.log('📤 Step 6: Registering file with backend...', {
      file_url,
      resource,
      is_paid,
      hasFilters: !!additionalData.filters,
      price: additionalData.price
    });

    const registerResponse = await registerUploadFile({
      file_url: file_url,
      resource,
      is_paid,
      filters: additionalData.filters || {},
      payment_data: {
        price: additionalData.price,
        asset: additionalData.asset,
        ...(additionalData.texts && { texts: additionalData.texts }),
        ...(additionalData.stickers && { stickers: additionalData.stickers }),
      },
      processing_metadata: {
        originalSize: media.fileSize,
        processedSize: media.fileSize, // replace if compression applied
        processingTime,
      },
      original_filename: media.fileName,
      processing_type: file_type === 'images' ? 'compressed' : 'none',
    });

    onProgress?.(100);
    console.log('✅ uploadMedia - SUCCESS:', {
      processingTime: `${processingTime}ms`,
      response: registerResponse.data
    });
    return registerResponse.data;

  } catch (err: any) {
    console.error('📤 ❌ uploadMedia - FAILED:', {
      attempt: retryCount + 1,
      maxRetries,
      error: err.message,
      response: err.response?.data,
      status: err.response?.status
    });

    // Don't retry on client errors (4xx)
    if (err.response?.status >= 400 && err.response?.status < 500) {
      throw err;
    }

    // Retry on network errors or 5xx server errors
    if (
      retryCount < maxRetries &&
      (err.message?.includes('Network') ||
        err.message?.includes('timeout') ||
        err.response?.status >= 500)
    ) {
      console.log(`Retrying upload (${retryCount + 1}/${maxRetries})...`);
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
      return uploadMedia(media, resource, is_paid, additionalData, {
        ...options,
        retryCount: retryCount + 1,
      });
    }

    throw err;
  }
};


export default uploadMedia;
