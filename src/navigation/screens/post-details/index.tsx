// import React, { useMemo } from 'react';
// import { ScrollView } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import Post from 'components/post';
// import { POSTS_DATA } from 'lib/constants/posts';
// import TextPrimary from 'components/typography/text-primary';
// import type { HomeStackScreenProps } from 'types/navigation';


// function PostDetailsScreen({ route }: HomeStackScreenProps<'PostDetails'>) {
//   const id = route.params.id;

//   const post = useMemo(() => POSTS_DATA.find(item => item.id == id), [id]);

//   return (
//     <SafeAreaView className='flex-1' edges={['bottom']}>
//       <ScrollView
//         className='flex-1 px-3'
//         bounces={false}
//         showsVerticalScrollIndicator={false}
//       >
//         {post && (
//           <Post className='mt-5'>
//             <Post.Header />
//             {!!post.text && (
//               <TextPrimary className='mt-5'>
//                 {post.text}
//               </TextPrimary>
//             )}
//             {!!post.imageUrl && (
//               <Post.Image
//                 uri={post.imageUrl}
//               />
//             )}
//             {!!post.videoUrl && (
//               <Post.Video
//                 uri={post.videoUrl}
//               />
//             )}
//             <Post.Footer />
//           </Post>
//         )}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// export default PostDetailsScreen;
