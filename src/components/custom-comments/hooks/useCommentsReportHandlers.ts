import { useCallback } from 'react';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { ContentType, CommentsItemData } from '../types';
import { reportCommentAPI } from '../services-adapter';

interface UseCommentsReportHandlersProps {
  contentType: ContentType;
  activeCommentMenu: CommentsItemData | null;
  reportCommentMutation: any;
  handleCloseReportSheet: () => void;
  updateState: (patch: any) => void;
}

export function useCommentsReportHandlers({
  contentType,
  activeCommentMenu,
  reportCommentMutation,
  handleCloseReportSheet,
  updateState
}: UseCommentsReportHandlersProps) {
  const { showSuccess, showError } = useAppToast();
  const handleSendReport = useCallback(
    async (reason: string) => {
      if (reason && activeCommentMenu?.comment_id) {
        try {
          const contentTypes: Record<ContentType, string> = {
            post: 'POST_COMMENT',
            reel: 'REEL_COMMENT',
            story: 'STORY_COMMENT'
          };

          const data = {
            content_type: contentTypes[contentType],
            content_id: Number(activeCommentMenu?.comment_id),
            report: reason
          };

          console.log('--- REPORTING COMMENT DATA (Hook) ---');
          console.log('Content Type:', contentType);
          console.log('Payload:', data);
          console.log('--------------------------------------');

          handleCloseReportSheet();

          if (contentType === 'post' && reportCommentMutation) {
            reportCommentMutation.mutate(data, {
              onSuccess: () => {
                updateState({ activeCommentMenu: null });
              },
              onError: (err: any) => {
                const errorMessage = err?.response?.data?.error;
                if (errorMessage === 'DuplicateReportWindow') {
                  showError('Already Reported');
                } else {
                  showError('Failed to send report');
                }
              }
            });
          } else {
            try {
              await reportCommentAPI(contentType, data);
              updateState({ activeCommentMenu: null });
              showSuccess('Report sent successfully');
            } catch (e: any) {
              const errorMessage = e?.response?.data?.error;
              if (errorMessage === 'DuplicateReportWindow') {
                showError('Already Reported');
              } else {
                showError('Failed to send report');
              }
            }
          }
          updateState({ isOpenFilterMenu: false });
        } catch (e) {
          console.log('Error send report: ' + e);
        }
      }
    },
    [activeCommentMenu, reportCommentMutation, handleCloseReportSheet, updateState, contentType]
  );

  return {
    handleSendReport
  };
}

