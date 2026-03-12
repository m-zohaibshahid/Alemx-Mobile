import { GoogleSignin } from '@react-native-google-signin/google-signin';

export async function clearGoogleCredentials() {
  try {
    await GoogleSignin.revokeAccess();
    await GoogleSignin.signOut();
  } catch (error) {
    console.log(error);
  }
}
