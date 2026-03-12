// import React, { lazy, Suspense } from 'react';
// import { View } from 'react-native';
// import { useMMKVBoolean } from 'react-native-mmkv';
// import { CommonActions } from '@react-navigation/native';

// import { StorageConfig } from 'lib/config/storage';
// import LoadingIndicator from 'components/loading-indicator';
// import type { RootStackScreenProps } from 'types/navigation';


// const Enrollment = lazy(() =>
//   import('@yeomessaging/yeo-react-native-cfr-sdk/src').then(module => ({
//     default: module.Enrollment
//   }))
// );

// function FaceEnrollmentScreen({ navigation, route }: RootStackScreenProps<'FaceEnrollment'>) {
//   const navigateToScreen = route.params?.navigateTo;
//   const [_, setFaceEnrolled] = useMMKVBoolean(StorageConfig.faceEnrolled);

//   function handleOnSuccess() {
//     setFaceEnrolled(true);

//     if (navigateToScreen === 'Home') {
//       navigation.dispatch(
//         CommonActions.reset({
//           index: 1,
//           routes: [
//             {
//               name: 'BottomTabs',
//               state: {
//                 index: 0,
//                 routes: [
//                   {
//                     name: 'HomeStack',
//                     state: {
//                       index: 0,
//                       routes: [
//                         { name: 'Home' },
//                       ],
//                     },
//                   },
//                 ],
//               },
//             },
//           ],
//         })
//       );
//     } else {
//       navigation.navigate('WatchAndEarn');
//     }
//   }

//   function handleOnSkip() {
//     if (navigateToScreen === 'Home') {
//       navigation.dispatch(
//         CommonActions.reset({
//           index: 1,
//           routes: [
//             {
//               name: 'BottomTabs',
//               state: {
//                 index: 0,
//                 routes: [
//                   {
//                     name: 'HomeStack',
//                     state: {
//                       index: 0,
//                       routes: [
//                         { name: 'Home' },
//                       ],
//                     },
//                   },
//                 ],
//               },
//             },
//           ],
//         })
//       );
//     } else {
//       navigation.goBack();
//     }
//   }

//   return (
//     <View className='flex-1'>
//       <Suspense
//         fallback={(
//           <View className='flex-1 items-center justify-center'>
//             <LoadingIndicator size={50} />
//           </View>
//         )}
//       >
//         <Enrollment
//           backgroundColour={"#000000"} 
//           textColour={"#ffffff"} 
//           buttonColour={"#01463B"} 
//           buttonTextColour={"#ffffff"} 
//           onSuccess={handleOnSuccess}
//           onSkip={handleOnSkip}
//         />
//       </Suspense>
//     </View>
//   );
// }

// export default FaceEnrollmentScreen;
