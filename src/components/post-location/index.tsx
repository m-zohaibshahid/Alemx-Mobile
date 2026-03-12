// import ActionSheet from 'components/bottom-sheets/action-sheet';
// import React, {RefObject, useState, useEffect} from 'react';
// import {BottomSheetModalMethods} from '@gorhom/bottom-sheet/lib/typescript/types';
// import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
// import OpenStreetMapView from 'react-native-open-street-map';
// import Geolocation from 'react-native-geolocation-service';
// import {PermissionsAndroid} from 'react-native';

// type Location = {
//   latitude: number;
//   longitude: number;
// };

// const PostLocation = ({
//   sheetProfileRef,
// }: {
//   sheetProfileRef: RefObject<BottomSheetModalMethods>;
// }) => {
//   const [location, setLocation] = useState<Location | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);

//   async function requestLocationPermission() {
//     try {
//       const permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
//       if (!permission) {
//         console.error('Permission not available on this platform');
//         return false;
//       }

//       const granted = await PermissionsAndroid.request(permission, {
//         title: 'Location Permission',
//         message: 'This app needs access to your location.',
//         buttonNeutral: 'Ask Me Later',
//         buttonNegative: 'Cancel',
//         buttonPositive: 'OK',
//       });
//       return granted === PermissionsAndroid.RESULTS.GRANTED;
//     } catch (err) {
//       console.warn(err);
//       return false;
//     }
//   }

//   useEffect(() => {
//     async function getPermissions() {
//       const granted = await requestLocationPermission();
//       if (!granted) {
//         console.error('Location permission denied');
//         setLoading(false);
//       }
//     }
//     getPermissions();
//   }, []);

//   useEffect(() => {
//     Geolocation.requestAuthorization('whenInUse').then(status => {
//       if (status !== 'granted') {
//         console.error('Permission not granted');
//         setLoading(false);
//         return;
//       }

//       Geolocation.getCurrentPosition(
//         position => {
//           setLocation({
//             latitude: position.coords.latitude,
//             longitude: position.coords.longitude,
//           });
//           setLoading(false);
//         },
//         error => {
//           console.error('Error getting location:', error);
//           setLoading(false);
//         },
//         {enableHighAccuracy: true, timeout: 20000, maximumAge: 1000},
//       );
//     });
//   }, []);

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#0000ff" />
//       </View>
//     );
//   }

//   if (!location) {
//     return (
//       <View style={styles.errorContainer}>
//         <Text>Не удалось определить местоположение</Text>
//       </View>
//     );
//   }

//   return (
//     // <ActionSheet height={480} ref={sheetProfileRef} isLine>
//     <View style={styles.container}>
//       <OpenStreetMapView
//         style={styles.map}
//         region={{
//           latitude: location.latitude,
//           longitude: location.longitude,
//           latitudeDelta: 0.01,
//           longitudeDelta: 0.01,
//         }}
//         onMapPress={(e: any) => console.log('Map pressed at:', e.nativeEvent)}
//       />
//       <View
//         style={[
//           styles.markerContainer,
//           {
//             top: '50%',
//             left: '50%',
//             marginLeft: -10,
//             marginTop: -10,
//           },
//         ]}>
//         <View style={styles.marker} />
//       </View>
//     </View>
//     // </ActionSheet>
//   );
// };

// const styles = StyleSheet.create({
//   container: {flex: 1},
//   map: {flex: 1},
//   loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
//   errorContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
//   markerContainer: {
//     position: 'absolute',
//     width: 20,
//     height: 20,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   marker: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     backgroundColor: '#FF0000',
//   },
// });

// export default PostLocation;
