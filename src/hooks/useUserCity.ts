import { useState, useCallback, useRef, useEffect } from 'react';
import { PermissionsAndroid, Permission, Linking, Alert } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { fetchLocationData } from 'services/location';
import { IS_ANDROID } from 'lib/constants/platform';

interface UserCityResult {
  city: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useUserCity() {
  const [result, setResult] = useState<UserCityResult>({
    city: null,
    isLoading: false,
    error: null
  });
  
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      // Cancel any ongoing requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const openAppSettings = useCallback(() => {
    Alert.alert(
      'Location Permission Required',
      'Location permission is needed to find places near you. Please enable it in your device Settings > Apps > Alemx > Permissions > Location.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
  }, []);

  const checkLocationPermission = useCallback(async (): Promise<boolean> => {
    console.log("🔵 Checking location permission...")
    if (IS_ANDROID) {
      try {
        // First check if permission already granted
        const checkResult = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
        );
        
        console.log("🔵 Permission check result:", checkResult);
        
        if (checkResult) {
          console.log("✅ Permission already granted");
          return true;
        }

        // Request permission with custom dialog
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission,
          {
            title: 'Location Permission',
            message: 'Alemx needs access to your location to find nearby places and enhance your experience.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'Allow'
          }
        );
        
        console.log("🔵 Permission request result:", granted);
        
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log("✅ Permission GRANTED");
          return true;
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          console.log("🔴 Permission NEVER_ASK_AGAIN - need to open settings");
          setTimeout(() => openAppSettings(), 500);
          return false;
        } else {
          console.log("🔴 Permission DENIED");
          return false;
        }
      } catch (err) {
        console.warn('🔴 Error requesting location permission:', err);
        return false;
      }
    } else {
      // iOS - permission handled by Geolocation
      try {
        const hasPermission = await new Promise<boolean>(resolve => {
          Geolocation.requestAuthorization('whenInUse');
          resolve(true);
        });
        return hasPermission;
      } catch (err) {
        console.warn('🔴 Error checking iOS location permission:', err);
        return false;
      }
    }
  }, [openAppSettings]);

  const fetchUserCity = useCallback(async (): Promise<string | null> => {
    // Top-level safety wrapper
    try {
      console.log('🔵 fetchUserCity called');
      
      // Check if component is mounted
      if (!isMountedRef.current) {
        console.log('🔴 Component not mounted, aborting');
        return null;
      }
      
      // Create new abort controller for this request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      
    } catch (initError) {
      console.error('🔴 Init error:', initError);
      return null;
    }
    
    try {
      if (!isMountedRef.current) return null;
      setResult({ city: null, isLoading: true, error: null });

      // Check permission with error handling
      let hasPermission = false;
      try {
        hasPermission = await checkLocationPermission();
        console.log('🔵 Permission granted:', hasPermission);
        
        if (!isMountedRef.current) {
          console.log('🔴 Unmounted after permission check');
          return null;
        }
      } catch (permError) {
        console.warn('🔴 Permission check failed:', permError);
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'Failed to check location permission'
          });
        }
        return null;
      }
      
      if (!hasPermission) {
        console.log('🔴 Permission not granted');
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'Location permission not granted'
          });
        }
        return null;
      }

      // Get current position with timeout and error handling
      console.log('🔵 Requesting current position...');
      let position: any = null;
      
      try {
        position = await Promise.race([
          new Promise((resolve, reject) => {
            Geolocation.getCurrentPosition(
              (pos) => {
                console.log('🔵 Got position:', pos.coords);
                if (isMountedRef.current) {
                  resolve(pos);
                }
              },
              (error) => {
                console.warn('🔴 Geolocation error:', error.code, error.message);
                reject(new Error(`Location error: ${error.message}`));
              },
              {
                enableHighAccuracy: false, // Use false for faster response
                timeout: 10000, // 10 second timeout
                maximumAge: 30000, // Accept cached location up to 30 seconds
                forceRequestLocation: true,
                showLocationDialog: true
              }
            );
          }),
          // Timeout fallback
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Location request timeout')), 12000)
          )
        ]);
        
        if (!isMountedRef.current) {
          console.log('🔴 Unmounted after getting position');
          return null;
        }
      } catch (geoError: any) {
        console.warn('🔴 Failed to get position:', geoError);
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: geoError?.message || 'Failed to get your location'
          });
        }
        return null;
      }

      if (!position || !position.coords) {
        console.warn('🔴 No position data received');
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'No location data received'
          });
        }
        return null;
      }

      const { latitude, longitude } = position.coords;
      console.log('🔵 Coordinates:', latitude, longitude);

      // Validate coordinates
      if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
        console.warn('🔴 Invalid coordinates');
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'Invalid location coordinates'
          });
        }
        return null;
      }

      // Check if still mounted before network request
      if (!isMountedRef.current) {
        console.log('🔴 Unmounted before geocoding');
        return null;
      }

      // Reverse geocode with error handling and timeout
      console.log('🔵 Fetching location data...');
      let locationData: any = null;
      
      try {
        locationData = await Promise.race([
          fetchLocationData(latitude, longitude),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Geocoding timeout')), 10000)
          )
        ]);
        
        if (!isMountedRef.current) {
          console.log('🔴 Unmounted after geocoding');
          return null;
        }
        
        console.log('🔵 Location data:', locationData);
      } catch (geocodeError: any) {
        console.warn('🔴 Failed to fetch location data:', geocodeError);
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'Failed to get location details'
          });
        }
        return null;
      }

      if (!locationData || !locationData.address) {
        console.warn('🔴 No address data in response');
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'No address information available'
          });
        }
        return null;
      }
      
      // Extract city with fallbacks
      const city = locationData?.address?.city || 
                   locationData?.address?.town || 
                   locationData?.address?.suburb ||
                   locationData?.address?.village ||
                   locationData?.address?.county ||
                   locationData?.address?.state ||
                   null;

      console.log('🔵 Extracted city:', city);
      
      if (!city) {
        console.warn('🔴 No city found in location data');
        if (isMountedRef.current) {
          setResult({
            city: null,
            isLoading: false,
            error: 'Could not determine city from your location'
          });
        }
        return null;
      }

      if (isMountedRef.current) {
        setResult({ city, isLoading: false, error: null });
      }
      return city;
    } catch (error: any) {
      // Catch any unexpected errors
      const errorMessage = error?.message || 'Unexpected error while fetching location';
      console.error('🔴 Unexpected error in fetchUserCity:', error);
      
      // Ensure state is updated even on error
      if (isMountedRef.current) {
        try {
          setResult({ city: null, isLoading: false, error: errorMessage });
        } catch (stateError) {
          console.error('🔴 Failed to update state:', stateError);
        }
      }
      
      return null;
    } finally {
      // Clean up abort controller - with safety
      try {
        if (abortControllerRef.current) {
          abortControllerRef.current = null;
        }
      } catch (cleanupError) {
        console.error('🔴 Cleanup error:', cleanupError);
      }
    }
  }, [checkLocationPermission]);

  return {
    ...result,
    fetchUserCity
  };
}

