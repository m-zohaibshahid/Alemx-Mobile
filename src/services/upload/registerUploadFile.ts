import client from "lib/utils/client";
import { uploadConfig } from "./config";
import { UploadRegisterRequest, UploadRegisterResponse } from "types/services/uploadFile";


export async function registerUploadFile(PresignedUrlRequest: UploadRegisterRequest): Promise<UploadRegisterResponse> {
  console.log('📄 registerUploadFile - REQUEST:', {
    endpoint: uploadConfig.uploadRegisterFile,
    payload: PresignedUrlRequest,
  });

  const res = await client.post(`${uploadConfig.uploadRegisterFile}`, PresignedUrlRequest, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  console.log('📄 registerUploadFile - RESPONSE:', {
    status: res.status,
    dataKeys: res.data ? Object.keys(res.data) : [],
    data: res.data as UploadRegisterResponse
  });

  return res.data as UploadRegisterResponse;
}