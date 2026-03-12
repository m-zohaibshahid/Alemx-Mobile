import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function uploadContentReel(formData: FormData, retryCount = 0) {
  const maxRetries = 3;
  const timeout = 300000;


  console.log('uploading content reel❤️❤️❤️❤️❤️❤️', formData);
  try {
    const res = await client.post(
      `${ReelsConfig.uploadContentReel}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: timeout,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        onUploadProgress: progressEvent => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Upload progress: ${percentCompleted}%`);
          }
        }
      }
    );
    return res;
  } catch (error: any) {
    console.log(`Upload attempt ${retryCount + 1} failed:`, error.message);

    if (error.response?.status >= 400 && error.response?.status < 500) {
      throw error;
    }

    if (
      retryCount < maxRetries &&
      (error.code === 'NETWORK_ERROR' ||
        error.code === 'ECONNABORTED' ||
        error.message?.includes('timeout') ||
        error.message?.includes('Network Error'))
    ) {
      await new Promise(resolve =>
        setTimeout(resolve, Math.pow(2, retryCount) * 1000)
      );
      return uploadContentReel(formData, retryCount + 1);
    }

    throw error;
  }
}
