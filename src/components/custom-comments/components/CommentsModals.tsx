import React, { memo } from 'react';
import { Modal, View, Text } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import NoticeModal from 'components/NoticeModal';
import ReportActionSheet from 'components/report-action-sheet';
import type { CommentsItemData } from '../types';

interface CommentsModalsProps {
  isVisibleNotice: boolean;
  showCopiedModal: boolean;
  reportRef: React.RefObject<BottomSheetModal | null>;
  onSetIsVisibleNotice: (value: boolean) => void;
  onCloseCopiedModal: () => void;
  onDeleteComment: () => Promise<void>;
  onSendReport: (reason: string) => Promise<void>;
  onCancelReport?: () => void;
}

const CommentsModals = memo<CommentsModalsProps>(({
  isVisibleNotice,
  showCopiedModal,
  reportRef,
  onSetIsVisibleNotice,
  onCloseCopiedModal,
  onDeleteComment,
  onSendReport,
  onCancelReport
}) => {
  return (
    <>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={onSetIsVisibleNotice}
        title='Are you sure you want to delete your comment?'
        btnText='Delete comment'
        handleBtnClick={onDeleteComment}
        type='bad'
      />
      <ReportActionSheet
        sheetRef={reportRef as any}
        handleSendReport={onSendReport}
        onCancel={onCancelReport}
      />
      {showCopiedModal && (
        <Modal
          transparent
          visible={showCopiedModal}
          animationType="fade"
          onRequestClose={onCloseCopiedModal}>
          <View className='flex-1 items-center justify-center bg-black/50'>
            <View className='bg-[#2B2C34] rounded-2xl px-5 py-4 mx-5 items-center'>
              <View className='w-12 h-12 rounded-full bg-green-500/20 items-center justify-center mb-4'>
                <Text style={{ color: 'white', fontSize: 20 }}>✓</Text>
              </View>
              <Text className='font-inter text-xl font-semibold text-lm-primary mb-2'>
                Copied
              </Text>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
});

CommentsModals.displayName = 'CommentsModals';

export default CommentsModals;

