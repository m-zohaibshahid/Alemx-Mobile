import Button from 'components/button';

interface BtnSubmitProps {
  handleContinue: () => void;
  disabled: boolean;
  title: string;
  className?: string;
}

const BtnSubmit = ({
  handleContinue,
  disabled,
  title,
  className
}: BtnSubmitProps) => {
  return (
    <Button
      className={` py-[14px] h-[54px] rounded-2xl mb-2 ${'bg-[#d 6334e]'} ${className}`}
      onPress={handleContinue}
      disabled={disabled}>
      {title}
    </Button>
  );
};

export default BtnSubmit;
