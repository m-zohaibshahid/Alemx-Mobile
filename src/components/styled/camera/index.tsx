import { cssInterop } from 'nativewind';
import { forwardRef } from 'react';
import { Camera, CameraProps } from 'react-native-vision-camera';
type StyledCameraProps = CameraProps & {
  className?: string;
};
const CameraWithStyle = cssInterop(Camera, { className: 'style' });
const StyledCamera = forwardRef<Camera, StyledCameraProps>((props, ref) => {
//@ts-expect-error
  return <CameraWithStyle ref={ref} {...props} />;
});

export default StyledCamera;
