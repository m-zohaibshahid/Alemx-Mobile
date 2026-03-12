import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { WatchAndLearnConfig } from 'services/watch-and-learn/config';
import type { WatchAndLearnAnswerResponse } from 'types/services/watch-and-learn';


async function sendAnswer({ question_id, answer_id }: { question_id: number, answer_id: number | null }) {
  const res = await client.post(WatchAndLearnConfig.answer, {
    question_id,
    answer_id,
  });

  return res.data as WatchAndLearnAnswerResponse;
}

function useSendAnswer() {
  return useMutation({
    mutationFn: sendAnswer,
  });
}

export default useSendAnswer;
