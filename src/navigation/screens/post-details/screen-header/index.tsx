// import React from 'react';
// import { View } from 'react-native';
// import { useNavigation } from '@react-navigation/native';

// import useUser from 'store/user';
// import Avatar from 'components/avatar';
// import IconButton from 'components/icon-button';
// import StyledFastImage from 'components/styled/fast-image';
// import TextPrimary from 'components/typography/text-primary';
// import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';


// function PostDetailsScreenHeader() {
//   const navigation = useNavigation();
//   const user = useUser(state => state.user);

//   function handleBack() {
//     navigation.goBack();
//   }

//   return (
//     <View className='px-5 pt-3 border-b border-b-brdr-primary-dm'>
//       <View className='flex-row items-center justify-between'>
//         <StyledFastImage
//           className='w-20 h-10'
//           resizeMode='contain'
//           source={require('assets/images/logo-primary.webp')}
//         />
//         <Avatar
//           source={{ uri: user?.profile_photo }}
//         />
//       </View>
//       <View className='flex-row items-center my-5'>
//         <IconButton className='z-50' onPress={handleBack}>
//           <ArrowLeftIcon />
//         </IconButton>
//         <TextPrimary className='absolute w-full text-center'>
//           Post Details
//         </TextPrimary>
//       </View>
//     </View>
//   );
// }

// export default PostDetailsScreenHeader;
