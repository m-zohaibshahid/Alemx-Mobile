import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { showErrorToast } from 'lib/utils/toast';
import { getUserIdFromJid } from 'lib/utils/chat';
import useNetworkStatus from 'hooks/useNetworkStatus';
import { MEDIA_STATUS_CONSTANTS } from 'lib/constants/chat';
import { currentChatUser } from 'navigation/screens/messages';
import { deleteProgress } from 'store/redux/progressDataSlice';
import { updateMediaStatus } from 'store/redux/chatMessageDataSlice';
import { getMediaProgress } from 'store/redux/reduxHook';

interface Props {
  msgId: string;
  uploadStatus: number;
  downloadStatus: number;
}

function useMediaProgress({
  uploadStatus = 0,
  downloadStatus = 0,
  msgId,
}: Props) {
  const userId = getUserIdFromJid(currentChatUser);
  const dispatch = useDispatch();
  const networkState = useNetworkStatus();

  /** 'NOT_DOWNLOADED' | 'NOT_UPLOADED' | 'DOWNLOADING' | 'UPLOADING' | 'DOWNLOADED' | 'UPLOADED'  */
  const [mediaStatus, setMediaStatus] = useState('');

  async function handleDownload() {
    if (!networkState) {
      showErrorToast();
      return;
    }

    if (networkState) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.DOWNLOADING);

      let mediaStatusObj = {
        msgId,
        statusCode: 200,
        fromUserId: userId,
        local_path: '',
        is_downloaded: 1,
      };

      dispatch(updateMediaStatus(mediaStatusObj));
    }
  }

  function handleUpload() {
    if (!networkState) {
      return;
    }

    const retryObj = {
      msgId,
      userId,
      is_uploading: 1,
    };

    dispatch(updateMediaStatus(retryObj));
  }

  const cancelProgress = () => {
    if (getMediaProgress(msgId)?.source) {
      if (getMediaProgress(msgId)?.downloadJobId) {
        getMediaProgress(msgId).source?.cancel?.(
          getMediaProgress(msgId)?.downloadJobId
        );
        const mediaStatusObj = {
          msgId,
          userId,
          is_downloaded: 0,
        };
        dispatch(updateMediaStatus(mediaStatusObj));
        dispatch(deleteProgress({ msgId }));
        setMediaStatus(MEDIA_STATUS_CONSTANTS.NOT_DOWNLOADED);
      } else {
        getMediaProgress(msgId).source?.cancel?.('User Cancelled!');
        const mediaStatusObj = {
          msgId,
          userId,
          uploadStatus: 3,
        };
        dispatch(updateMediaStatus(mediaStatusObj));
      }
    }
    if (uploadStatus === 8) {
      return true;
    }
  };

  useEffect(() => {
    if (downloadStatus === 1) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.DOWNLOADING);
    }
    if (uploadStatus === 2 && downloadStatus === 0) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.NOT_DOWNLOADED);
    }
    if (uploadStatus === 2 && downloadStatus === 2) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.LOADED);
    }
    if (uploadStatus === 3 && downloadStatus === 2) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.NOT_UPLOADED);
    }
    if (uploadStatus === 1 || uploadStatus === 0 || uploadStatus === 8) {
      setMediaStatus(MEDIA_STATUS_CONSTANTS.UPLOADING);
    }
  }, [uploadStatus, downloadStatus]);

  return {
    retryUploadMedia: handleUpload,
    cancelProgress,
    downloadMedia: handleDownload,
    mediaStatus: mediaStatus,
  };
}
export default useMediaProgress;
