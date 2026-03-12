import Button from 'components/button';
import ArrowLeftIcon from 'assets/svgs/stepper/arrow_left.svg';
import { TouchableOpacity } from 'react-native';

const BtnGoBackStep = ({
  currentStep,
  setCurrentStep
}: {
  currentStep: number;
  setCurrentStep: (step: number) => void;
}) => {
  return (
    <TouchableOpacity
      className='items-center justify-center w-5 h-5 '
      variant='secondary'
      onPress={() => {
        setCurrentStep(currentStep - 1);
      }}>
      <ArrowLeftIcon />
    </TouchableOpacity>
  );
};
export default BtnGoBackStep;
