import React from 'react';
import { AnimatePresence } from 'moti';

import FadedView from 'components/moti/faded-view';
import TextSecondary from 'components/typography/text-secondary';


interface Props {
  text: string;
}

function ListEmpty({ text }: Props) {
  return (
    <AnimatePresence exitBeforeEnter>
      <FadedView>
        <TextSecondary className='text-center'>
          {text ?? 'No data'}
        </TextSecondary>
      </FadedView>
    </AnimatePresence>
  );
}

export default ListEmpty;
