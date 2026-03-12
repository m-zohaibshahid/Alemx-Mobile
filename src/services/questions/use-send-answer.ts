import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QuestionsConfig } from 'services/questions/config';
import type { SendAnswerData } from 'types/services/questions';


async function sendAnswer(data: SendAnswerData) {
  await client.post(QuestionsConfig.answers, data);
}

function useSendAnswer() {
  return useMutation({
    mutationFn: sendAnswer,
  });
}

export default useSendAnswer;
