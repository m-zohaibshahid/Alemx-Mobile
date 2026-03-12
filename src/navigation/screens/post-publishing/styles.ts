import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937', // bg-dm-primary
  },
  
  // Header styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  
  // ScrollView styles
  scrollView: {
    flex: 1,
  },
  
  // Media grid styles
  mediaContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  mediaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  mediaTopItem: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  mediaTopImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  } as any,
  mediaBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  mediaBottomItem: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mediaBottomImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  } as any,
  
  // Text input styles
  textInputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  
  // Post options styles
  postOptionsContainer: {
    // paddingHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#22233A',
    borderColor: '#FFFFFF0D',
    borderWidth: 1,
    borderRadius: 16,
    marginHorizontal: 16,
  },
  sectionContainer: {
    marginTop: 8,
    backgroundColor: '#22233A',
    borderColor: '#FFFFFF0D',
    borderWidth: 1,
    borderRadius: 16,
    marginHorizontal: 16,
  },
  sectionTitle: {
    color: '#FFFFFFCC',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginBottom: 4,
    marginLeft: 16,
    marginTop: 16,
  },
  postOptionsTitle: {
    color: '#FFFFFFCC',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginBottom: 4,
    marginLeft: 16,
    marginTop: 16,
  },
  
  // Post option item styles
  postOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#374151', // border-gray-700
    minHeight: 68,
  },
  postOptionItemLast: {
    borderBottomWidth: 0,
  },
  postOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  postOptionIcon: {
    marginRight: 12,
  },
  postOptionContent: {
    flex: 1,
  },
  postOptionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    fontFamily: 'int-regular',
  },
  postOptionSubtitle: {
    color: '#9CA3AF', // text-gray-400
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginTop: 4,
  },
  postOptionValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'int-regular',
    marginRight: 16,
  },
  postOptionValuePlaceholder: {
    color: '#9CA3AF',
  },
  postOptionRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#151826',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
  },
  teaserModalContainer: {
    minHeight: '65%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  modalAction: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
  },
  modalBody: {
    // margin: 12,
  },
  modalLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 8,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  modalInput: {
    backgroundColor: '#1F2233',
    color: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  teaserInput: {
    minHeight: 160,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#151826',
  },
  modalActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2233',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalActionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  modalActionButtonHash: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 2,
  },
  
  // Switch styles
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  
  // Action buttons styles
  actionButtonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
  },
  previewButton: {
    backgroundColor: '#4B5563', // bg-gray-600
    marginRight: 8,
  },
  publishButton: {
    backgroundColor: '#DC2626', // bg-red-600
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#6B7280', // bg-gray-500
    opacity: 0.6,
  },
  actionButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  
  // Bottom sheet styles
  bottomSheetBackground: {
    backgroundColor: '#1F2937',
  },
  
  // Poll bottom sheet styles
  pollBottomSheetContainer: {
    flex: 1,
  },
  pollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  pollHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
  },
  pollDoneButton: {
    color: '#3B82F6', // text-blue-500
    fontSize: 18,
    fontWeight: '500',
  },
  
  pollScrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  
  // Poll question styles
  pollQuestionContainer: {
    marginBottom: 24,
  },
  pollQuestionSection: {
    marginBottom: 16,
  },
  pollQuestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pollQuestionLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  pollQuestionCounter: {
    color: '#9CA3AF',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  pollQuestionInput: {
    backgroundColor: '#374151', // bg-gray-700
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  
  // Poll variants styles
  pollVariantsContainer: {
    marginBottom: 24,
  },
  pollVariantsTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginBottom: 16,
  },
  pollVariantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  pollVariantRemoveButton: {
    marginRight: 12,
  },
  pollVariantRemoveIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pollVariantRemoveIconDisabled: {
    borderColor: '#4B5563', // border-gray-600
  },
  pollVariantRemoveIconEnabled: {
    borderColor: '#9CA3AF', // border-gray-400
  },
  pollVariantInput: {
    flex: 1,
    backgroundColor: '#374151', // bg-gray-700
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  pollAddVariantButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#374151', // bg-gray-700
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
  },
  pollAddVariantText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginLeft: 8,
  },
  
  // Poll settings styles
  pollSettingsContainer: {
    marginBottom: 24,
  },
  pollSettingsTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'int-regular',
    fontWeight: '400',
    marginBottom: 16,
  },
  pollSettingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  pollSettingItemLast: {
    borderBottomWidth: 0,
  },
  pollSettingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  
  // Other bottom sheet styles
  bottomSheetContent: {
    padding: 16,
  },
  bottomSheetTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 16,
  },
});
