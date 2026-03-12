import { PresignedUrlRequest, PresignedUrlResponse } from 'types/services/uploadFile';
import client from 'lib/utils/client';
import { uploadConfig } from './config';

export async function getPresignedUrl(PresignedUrlRequest: PresignedUrlRequest):Promise <PresignedUrlResponse>{
  console.log('🔑 getPresignedUrl - REQUEST:', {
    endpoint: uploadConfig.uploadPresignedUrl,
    payload: PresignedUrlRequest
  });

  try {
    const res = await client.post(`${uploadConfig.uploadPresignedUrl}`, PresignedUrlRequest, {
      headers: {
          'Content-Type': 'application/json'
      }
    });

    console.log('🔑 getPresignedUrl - SUCCESS:', {
      status: res.status,
      hasData: !!res.data,
      dataKeys: res.data ? Object.keys(res.data) : []
    });

    return res.data as PresignedUrlResponse;
  } catch (error: any) {
    console.error('🔑 ❌ getPresignedUrl - FAILED:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    throw error;
  }
}
