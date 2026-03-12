import { cssInterop } from 'nativewind';
import FastImage from 'react-native-fast-image';

const StyledFastImage = cssInterop(FastImage,{
   className:"style"
});

export default StyledFastImage;
