import { COLORS } from 'lib/colors';


function useSkeletonCommonProps() {
  const SkeletonCommonProps = {
    colorMode: 'dark',
    transition: {
      type: 'timing',
      duration: 1000,
    },
    backgroundColor: COLORS.secondaryBg,
  } as const;

  return SkeletonCommonProps;
};

export default useSkeletonCommonProps;
