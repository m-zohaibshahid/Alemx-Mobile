import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


export async function sendFcmToken(token: string) {
  console.log('🚀 Sending FCM Token to API:', NotificationConfig.registerToken);
  console.log('📱 FCM Token:', token);
  console.log('📦 Request Payload:', { token });
  
  try {
    const response = await client.post(NotificationConfig.registerToken, { token });
    console.log('✅ FCM Token sent successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error sending FCM Token:', error);
    throw error;
  }
}
