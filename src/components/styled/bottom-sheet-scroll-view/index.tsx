import { cssInterop } from 'nativewind';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

const StyledSheetScrollView = cssInterop(BottomSheetScrollView, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle'
});

export default StyledSheetScrollView;

