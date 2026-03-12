// import React from 'react';
// import ReadMore from '@fawazahmed/react-native-read-more';
// import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

// import { COLORS } from 'lib/colors';


// interface Props extends TouchableOpacityProps {
//   text: string;
//   onReadMore: () => void;
// }

// function PostText({
//   text,
//   className,
//   onReadMore,
//   ...rest
// }: Props) {
//   return (
//     <TouchableOpacity
//       onPress={onReadMore}
//       className={`mt-5 ${className}`}
//       {...rest}
//     >
//       <ReadMore
//         seeMoreText='Read more'
//         animate={false}
//         numberOfLines={3}
//         onSeeMore={onReadMore}
//         style={{ color: COLORS.white }}
//         seeMoreStyle={{ color: COLORS.lightBlue }}
//       >
//         {text}
//       </ReadMore>
//     </TouchableOpacity>
//   );
// }

// export default PostText;
