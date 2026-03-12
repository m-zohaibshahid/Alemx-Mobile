import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Permission,
  PermissionsAndroid,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import MapView, { Marker } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';

import { useSearchLocations, LocationItem } from 'services/locations/search-locations';
import { fetchLocationData } from 'services/location';

import SearchReels from 'components/search-reels';
import Skeleton from 'components/skeleton';

import LocationIcon from 'assets/svgs/location-reels.svg';
import LocationNotFoundIcon from 'assets/svgs/location-not-found.svg';
import { IS_ANDROID } from 'lib/constants/platform';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Location } from 'types/services/posts';

interface AddLocationSheetProps {
  location: {
    latitude: number;
    longitude: number;
  } | null;
  setLocation: (
    location: {
      latitude: number;
      longitude: number;
    } | null
  ) => void;
  sheetRef: React.RefObject<BottomSheetModal>;
  activeLocation: any | null;
  onLocationSave?: (locationData: any) => void;
}

function AddLocationSheet({
  location,
  setLocation,
  sheetRef,
  activeLocation,
  onLocationSave
}: AddLocationSheetProps) {
  const height = useMemo(() => {
    return Dimensions.get('window').height * 0.8;
  }, []);

  const mapRef = useRef<MapView>(null);

  // Local state/helpers required by component
  const keyboardHeight = React.useRef(new Animated.Value(0)).current;
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const AnyFlashList = FlashList as any;

  useEffect(() => {
    if (!activeLocation) {
      setSearchQuery('');
      setLocations([]);
      setHasSearched(false);
    }
  }, [activeLocation]);


  const handleSaveLocation = useCallback((locationDetails?: any) => {
      try {
        // Handle both lat/lon and latitude/longitude field names
       
        const lat = locationDetails?.lat; 
        const lon = locationDetails?.lon;
        const name = locationDetails.name;
        const display_name = locationDetails.display_name;
        const __raw = locationDetails.__raw || locationDetails;
        
        // Get city, country, state from __raw
        const city = __raw?.city || locationDetails.city || '';
        const country = __raw?.country || locationDetails.country || '';
        const state = __raw?.state || locationDetails.state || '';
        
        const finalLat = lat || '0';
        const finalLon = lon || '0';
        
        const locationData = {
          name: name || 'Selected Location',
          display_name: display_name || 'Selected Location',
          address: {
            city: city || state || '', // Use state as fallback for city
            state: state || '',
            country: country || ''
          },
          lat: String(finalLat),
          lon: String(finalLon)
        };
        // Save the location data via callback
        if (onLocationSave) {
          onLocationSave(locationData);
        }
        
        // Reset search state
        setSearchQuery('');
        setLocations([]);
        setHasSearched(false);
        
        // Close the sheet
        sheetRef.current?.dismiss();
        
      } catch (error) {
        // Optionally silently fail or add error handling logic here
      }
    },
    [sheetRef, onLocationSave]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');
  
  // Use the paginated search hook
  const locationsQuery = useSearchLocations(searchQuery.trim() || null, 10);

  useEffect(() => {
    // Update loading state
    setIsSearching(Boolean(locationsQuery.isFetching));

    // When data arrives map it to the expected UI shape
    if (locationsQuery.data) {
      const pages = locationsQuery.data.pages as { data: LocationItem[]; page: number }[];
      const items = pages.flatMap(p => p.data || []);
      const mapped = items.map(it => ({
        // keep compatible fields expected in this component
        name: it.name,
        display_name: it.display_name,
        lat: it.latitude,
        lon: it.longitude,
        osm_id: it.id,
        place_id: it.id,
        // keep original in case other fields are used
        __raw: it
      }));
      setLocations(mapped);
    }
  }, [locationsQuery.data, locationsQuery.isFetching]);

  const parseCoordinate = (value: any): number => {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  const checkLocationPermission = async (): Promise<boolean> => {
    if (IS_ANDROID) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    } else {
      try {
        const hasPermission = await new Promise<boolean>(resolve => {
          Geolocation.requestAuthorization('whenInUse');
          resolve(true);
        });
        return hasPermission;
      } catch (err) {
        return false;
      }
    }
  };

  const requestUserLocation = async () => {
    const hasPermission = await checkLocationPermission();
    if (!hasPermission) {
      return;
    }

    setIsLoadingLocation(true);

    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setIsLoadingLocation(false);
      },
      error => {
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
        forceRequestLocation: true,
        showLocationDialog: true
      }
    );
  };

  function handleSearch(value: string) {
    setSearchQuery(value);
    setHasSearched(true); // Auto-trigger search as user types
    setLocations([]);
  }

  function handleSearchSubmit() {
    if (!searchQuery.trim()) return;

    setHasSearched(true);
    // trigger/refetch the hook
    locationsQuery.refetch();
  }

  const memoizedMapView = useMemo(() => {
    const initialRegion = location
      ? {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01
        }
      : userLocation
      ? {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01
        }
      : {
          latitude: 50,
          longitude: 30,
          latitudeDelta: 50,
          longitudeDelta: 50
        };

    return (
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        onPress={e => {
          const { latitude, longitude } = e.nativeEvent.coordinate;
          setLocation({ 
            latitude, 
            longitude
          });
        }}
        zoomEnabled={true}
        scrollEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
        initialRegion={initialRegion}
        toolbarEnabled={false}
        onPoiClick={e => {
          const { coordinate } = e.nativeEvent;
          setLocation({ 
            latitude: coordinate.latitude, 
            longitude: coordinate.longitude
          });
        }}>
        {location && <Marker coordinate={location} pinColor="red" />}
        {!location && userLocation && <Marker coordinate={userLocation} pinColor="blue" />}
      </MapView>
    );
  }, [location, userLocation]);

  useEffect(() => {
    if (activeLocation && activeLocation.lat && activeLocation.lon) {
      const lat = parseCoordinate(activeLocation.lat);
      const lon = parseCoordinate(activeLocation.lon);
      if (lat !== 0 && lon !== 0) {
        setLocation({ 
          latitude: lat, 
          longitude: lon
        });
      }
    } else {
      setLocation(null);
    }
  }, [activeLocation, setLocation]);

  // Animate map to location when it changes
  useEffect(() => {
    if (location && mapRef.current && activeTab === 'map') {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      }, 500);
    }
  }, [location, activeTab]);

  // Removed auto-request on mount - permission is handled before sheet opens
  // useEffect(() => {
  //   requestUserLocation();
  // }, []);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      event => {
        keyboardHeight.setValue(event.endCoordinates.height);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        keyboardHeight.setValue(0);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  return (
    <ActionSheet
      ref={sheetRef}
      height={height}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Location'
      // rightElement={
      //   <TouchableOpacity
      //     onPress={() => {
      //       setActiveTab(prev => (prev === 'search' ? 'map' : 'search'));
      //     }}>
      //     <LocationIcon />
      //   </TouchableOpacity>
      // }
      >
      {/* <View className='flex flex-row w-full mt-1 mb-3'>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'search' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => handleSwitchTab('search')}>
          <Text
            className={`font-inter text-xs font-normal  ${
              activeTab === 'search' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Search
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'map' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => handleSwitchTab('map')}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'map' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Map
          </Text>
        </TouchableOpacity>
      </View> */}
      {activeTab === 'search' && (
        <Animated.View
          style={{ marginBottom: keyboardHeight }}
          className='flex-1'>
          <View className=''>
            <SearchReels value={searchQuery} handleChange={handleSearch} />
          </View>
          {/* Get My Location Button - Commented out as per requirements */}
          {/* {!isLoadingLocation && !userLocation && !activeLocation && !searchQuery && (
            <View className='mt-4 bg-[#131420] rounded-lg p-4 border border-gray-2'>
              <Text className='font-inter text-sm text-white text-center mb-2'>
                Quickly add your current location
              </Text>
              <TouchableOpacity
                className='bg-red-1 rounded-lg p-3'
                onPress={requestUserLocation}>
                <Text className='font-inter text-sm font-semibold text-lm-primary text-center'>
                  Get My Location
                </Text>
              </TouchableOpacity>
            </View>
          )} */}
          {activeLocation && !searchQuery ? (
            <View className='mt-4 mb-2'>
              <View className='bg-[#131420] rounded-lg p-4 border border-gray-2'>
                <Text className='font-inter text-xs text-gray-20 mb-2'>
                  CURRENT LOCATION
                </Text>
                <Text className='font-inter font-semibold text-base text-lm-primary mb-1'>
                  {activeLocation.address?.city
                    ? `${activeLocation.address.city}, ${activeLocation.address.country}`
                    : activeLocation.address?.country || activeLocation.name}
                </Text>
                <Text className='font-inter text-sm text-gray-21'>
                  {activeLocation.display_name}
                </Text>
              </View>
              <Text className='font-inter text-xs text-gray-20 mt-4 mb-2'>
                Search for a different location:
              </Text>
            </View>
          ) : (
            <>
              <AnyFlashList
                data={isSearching ? [] : locations}
                // estimatedItemSize={200}
                keyExtractor={(item: any) =>
                  item?.osm_id?.toString() ||
                  item?.place_id?.toString() ||
                  Math.random().toString()
                }
                ListHeaderComponent={
                  <View>
                    {!isSearching && (
                      <View>
                        {(!activeLocation &&
                          !searchQuery &&
                          locations.length === 0) ||
                        (searchQuery && locations.length === 0) ? (
                          <View className='mt-[22px] flex-col justify-center items-center px-[40px]'>
                            <LocationNotFoundIcon
                              width={60}
                              height={60}
                              color='#ffffff99'
                            />
                            <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                              {!searchQuery
                                ? 'No locations yet'
                                : 'No locations found'}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    )}
                    {isSearching && (
                      <View className='gap-4 mt-4'>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <View className='my-4 flex-col' key={idx}>
                            <Skeleton
                              width={75}
                              height={12}
                              borderRadius={8}
                              style={{ marginBottom: 10 }}
                            />
                            <Skeleton
                              width={100}
                              height={12}
                              borderRadius={8}
                            />
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                }
                showsVerticalScrollIndicator={false}
                extraData={locations}
                renderItem={({ item }: { item: any }) => (
                  <TouchableOpacity
                    className='flex-col my-[9px] px-2 py-3 rounded-lg active:bg-gray-2'
                    activeOpacity={0.7}
                    onPress={() => {
                      // Just call handleSaveLocation directly with the item
                      handleSaveLocation(item);
                    }}>
                    <Text className='font-inter font-normal text-base text-lm-primary'>
                      {item.name}
                    </Text>
                    <Text className='font-inter font-normal text-sm text-gray-21 mt-1'>
                      {item.display_name}
                    </Text>
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
                onEndReached={() => {
                  if (locationsQuery.hasNextPage && !locationsQuery.isFetchingNextPage) {
                    locationsQuery.fetchNextPage();
                  }
                }}
              />
              {/* Find Locations Button - Commented out, search happens automatically */}
              {/* {searchQuery.trim() && !hasSearched && (
                <View className='absolute bottom-7 w-full'>
                  <TouchableOpacity
                    className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
                    onPress={handleSearchSubmit}
                    disabled={isSearching}>
                    <Text className='font-inter text-sm font-semibold text-lm-primary'>
                      {isSearching ? 'Searching...' : 'Find Locations'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )} */}
            </>
          )}
        </Animated.View>
      )}
      {/* Map Tab - Commented out as per requirements */}
      {/* {activeTab === 'map' && (
        <View className='relative flex-1'>
          {memoizedMapView}
          {isLoadingLocation && (
            <View className='absolute top-4 left-4 right-4 bg-[#131420] rounded-lg p-3 border border-gray-2'>
              <Text className='font-inter text-sm text-white text-center'>
                Getting your location...
              </Text>
            </View>
          )}
          {!isLoadingLocation && !userLocation && !location && (
            <View className='absolute top-4 left-4 right-4 bg-[#131420] rounded-lg p-3 border border-gray-2'>
              <Text className='font-inter text-sm text-white text-center mb-2'>
                Tap anywhere on the map to select a location
              </Text>
              <TouchableOpacity
                className='bg-red-1 rounded-lg p-2 mt-2'
                onPress={requestUserLocation}>
                <Text className='font-inter text-sm font-semibold text-lm-primary text-center'>
                  Get My Location
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {location && (
            <View className='absolute top-4 left-4 right-4 bg-[#131420] rounded-lg p-3 border border-gray-2'>
              <View className='flex-row justify-between items-start'>
                <View className='flex-1'>
                  <Text className='font-inter text-sm font-semibold text-lm-primary mb-1'>
                    Selected Location
                  </Text>
                  <Text className='font-inter text-xs text-gray-20'>
                    Lat: {location.latitude.toFixed(6)}, Lon: {location.longitude.toFixed(6)}
                  </Text>
                </View>
                <TouchableOpacity
                  className='ml-2 bg-gray-2 rounded-lg px-3 py-1'
                  onPress={() => setLocation(null)}>
                  <Text className='font-inter text-xs text-lm-primary'>
                    Clear
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          <View className='absolute left-0 bottom-7 w-full px-4 z-50'>
            <TouchableOpacity
              className={`flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg ${
                !location && 'opacity-50'
              }`}
              disabled={!location}
              onPress={async () => {
                if (handleSaveLocation && location) {
                  try {
                    // Try to fetch location details from coordinates
                    const locationData = await fetchLocationData(location.latitude, location.longitude);
                    handleSaveLocation(locationData);
                  } catch (error) {
                    // Fallback: create a basic location object
                    const fallbackLocation = {
                      name: 'Selected Location',
                      display_name: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
                      lat: location.latitude,
                      lon: location.longitude,
                      __raw: {
                        city: '',
                        state: '',
                        country: ''
                      }
                    };
                    handleSaveLocation(fallbackLocation);
                  }
                }
              }}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                SET LOCATION
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )} */}
    </ActionSheet>
  );
}

export default AddLocationSheet;