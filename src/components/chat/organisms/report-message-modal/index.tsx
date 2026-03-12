import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, ScrollView, Dimensions, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';
import { COLORS } from 'lib/colors';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import BackIcon from 'assets/svgs/arrow-left.svg';
import Button from 'components/button';

interface ReportMessageModalProps {
  visible: boolean;
  onClose: () => void;
  message: ReduxMessage | null;
  currentUserId: string | null;
  onReportCategorySelect: (category: string, subcategory?: string) => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const REPORT_CATEGORIES = [
  'Spam',
  'Illegal product',
  'Fraud',
  'Hate or violence',
  'Explicit content',
  'Copyright issue'
];

const REPORT_CATEGORIES_INFO = {
  'Spam': {
    title: 'Spam',
    description: 'Report this if someone posted ads where they don\'t belong.',
    hasSubcategories: false
  },
  'Illegal product': {
    title: 'Illegal product',
    description: 'Report this if someone is selling illegal products.',
    hasSubcategories: true,
    subcategories: [
      'Weapons',
      'Drugs',
      'Prostitution',
      'Alcohol',
      'Nicotine',
      'Fake documents',
      'Other'
    ],
    question: 'What product are you reporting?'
  },
  'Fraud': {
    title: 'Fraud',
    description: 'Report this if you suspect fraudulent activity.',
    hasSubcategories: false
  },
  'Hate or violence': {
    title: 'Hate or violence',
    description: 'Report this if the content contains hate speech or violence.',
    hasSubcategories: true,
    subcategories: [
      {
        title: 'Violence against people or animals',
        description: 'Physical abuse, cruelty, or graphic violence'
      },
      {
        title: 'Insults',
        description: 'Offensive or derogatory language'
      },
      {
        title: 'Encouraging self-harm or suicide',
        description: 'Content that promotes self-harm or suicide'
      },
      {
        title: 'Hate speech',
        description: 'Content that attacks or discriminates against groups'
      },
      {
        title: 'Extremism',
        description: 'Content promoting extremist ideologies'
      },
      {
        title: 'Harassment and bullying',
        description: 'Content that harasses or bullies individuals'
      }
    ],
    question: 'What are you reporting?'
  },
  'Explicit content': {
    title: 'Explicit content',
    description: 'Report this if the post contains nudity, sexual material, or other adult content.',
    hasSubcategories: false
  },
  'Copyright issue': {
    title: 'Copyright issue',
    description: 'Report this if the post uses your content without permission or violates intellectual property rights.',
    hasSubcategories: false
  }
};

export function ReportMessageModal({
  visible,
  onClose,
  message,
  currentUserId,
  onReportCategorySelect
}: ReportMessageModalProps) {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!message) return null;

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: false
    });
    return `${month} ${day}, ${timeStr}`;
  };

  const handleCategoryPress = (category: string) => {
    setSelectedCategory(category);
  };

  const handleBack = () => {
    if (selectedSubcategory) {
      setSelectedSubcategory(null);
    } else {
      setSelectedCategory(null);
    }
  };

  const handleSubcategoryPress = (subcategory: string) => {
    setSelectedSubcategory(subcategory);
  };

  // Map UI category names to API category format
  const mapCategoryToAPI = (category: string): string => {
    const categoryMap: Record<string, string> = {
      'Spam': 'SPAM',
      'Illegal product': 'ILLEGAL_PRODUCT',
      'Fraud': 'FRAUD',
      'Hate or violence': 'HARASSMENT',
      'Explicit content': 'EXPLICIT_CONTENT',
      'Copyright issue': 'COPYRIGHT_ISSUE'
    };
    return categoryMap[category] || category.toUpperCase().replace(/\s+/g, '_');
  };

  // Map subcategory names to API format
  const mapSubcategoryToAPI = (subcategory: string): string => {
    // Subcategories are stored as strings (title for object subcategories)
    return subcategory.toUpperCase().replace(/\s+/g, '_');
  };

  const handleSendReport = async () => {
    if (!selectedCategory) return;
    
    // For categories with subcategories, require a subcategory to be selected
    const categoryInfo = REPORT_CATEGORIES_INFO[selectedCategory as keyof typeof REPORT_CATEGORIES_INFO];
    if (categoryInfo?.hasSubcategories && !selectedSubcategory) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      // Map category and subcategory to API format
      const apiCategory = mapCategoryToAPI(selectedCategory);
      const apiSubcategory = selectedSubcategory ? mapSubcategoryToAPI(selectedSubcategory) : undefined;
      
      // Call the callback to handle the report
      onReportCategorySelect(apiCategory, apiSubcategory);
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
        setSelectedCategory(null);
        setSelectedSubcategory(null);
        setIsSubmitting(false);
      }, 500);
    } catch (error) {
      console.error('Error submitting report:', error);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    onClose();
  };

  // Get thumbnail image from message
  const thumbnailImage = message.mediaUrl || message.linkPreview?.imageUrl;
  
  // Truncate message text for preview
  const truncatedText = message.content.length > 80 
    ? message.content.substring(0, 80) + '...' 
    : message.content;

  const categoryInfo = selectedCategory 
    ? REPORT_CATEGORIES_INFO[selectedCategory as keyof typeof REPORT_CATEGORIES_INFO]
    : null;

  const showSubcategories = categoryInfo?.hasSubcategories;
  const showDescription = categoryInfo && !categoryInfo.hasSubcategories;

  return (
    <Modal
      visible={visible}
      transparent
      animationType='slide'
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.container,
            { 
              paddingBottom: insets.bottom,
            }
          ]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={selectedCategory ? handleBack : handleClose}
              activeOpacity={0.7}>
              {selectedCategory ? (
                <BackIcon width={24} height={24} color="#FFFFFF" />
              ) : (
                <TextPrimary className='text-base text-white font-regular'>
                  Cancel
                </TextPrimary>
              )}
            </TouchableOpacity>
            <TextPrimary className='text-lg text-white font-semibold'>
              {selectedCategory ? categoryInfo?.title : 'Report'}
            </TextPrimary>
            <View style={{ width: 60 }} />
          </View>

          {selectedCategory && (showSubcategories || showDescription) ? (
            // Details View
            <>
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>
                {/* Message Preview Section */}
                <View style={styles.messagePreviewContainer}>
                  <View style={styles.messagePreviewCard}>
                    <Avatar
                      uri={message.senderAvatar}
                      size={40}
                      className='mr-3'
                    />
                    <View style={styles.messagePreviewContent}>
                      <View style={styles.messagePreviewHeader}>
                        <TextPrimary className='text-sm text-white font-medium font-int-medium'>
                          {message.senderName || 'Unknown'}
                        </TextPrimary>
                        <TextSecondary className='text-xs text-[#8E8E93] ml-2'>
                          {formatTimestamp(message.timestamp)}
                        </TextSecondary>
                      </View>
                      <View style={styles.messagePreviewTextRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <TextSecondary className='text-sm text-white font-normal'>
                            {truncatedText}
                          </TextSecondary>
                        </View>
                        {thumbnailImage && (
                          <Image
                            source={{ uri: thumbnailImage }}
                            style={styles.thumbnailImage}
                            resizeMode="cover"
                          />
                        )}
                      </View>
                    </View>
                  </View>
                </View>

                {showSubcategories && (
                  <View style={styles.subcategoriesContainer}>
                    <TextPrimary className='text-lg text-white font-semibold font-int-semibold mb-4'>
                      {categoryInfo?.question}
                    </TextPrimary>
                    {categoryInfo?.subcategories?.map((subcategory, index) => {
                      const subcategoryTitle = typeof subcategory === 'string' ? subcategory : subcategory.title;
                      const subcategoryDescription = typeof subcategory === 'object' ? subcategory.description : undefined;
                      
                      return (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.subcategoryItem,
                            index === (categoryInfo.subcategories?.length || 0) - 1 && styles.subcategoryItemLast
                          ]}
                          onPress={() => handleSubcategoryPress(subcategoryTitle)}
                          activeOpacity={0.7}>
                          <View style={styles.subcategoryContent}>
                            <TextPrimary className='text-base text-white font-regular'>
                              {subcategoryTitle}
                            </TextPrimary>
                            {subcategoryDescription && (
                              <TextSecondary className='text-sm text-[#8E8E93] font-normal'>
                                {subcategoryDescription}
                              </TextSecondary>
                            )}
                          </View>
                          <View style={[
                            styles.radioButton,
                            selectedSubcategory === subcategoryTitle && styles.radioButtonSelected
                          ]}>
                            {selectedSubcategory === subcategoryTitle && (
                              <View style={styles.radioButtonInner} />
                            )}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {showDescription && (
                  <View style={styles.categoryDescriptionContainer}>
                    <TextPrimary className='text-lg text-white font-semibold font-int-semibold mb-2'>
                      {categoryInfo?.title}
                    </TextPrimary>
                    <TextSecondary className='text-[15px] text-white font-normal'>
                      {categoryInfo?.description}
                    </TextSecondary>
                  </View>
                )}
              </ScrollView>

              {/* Submit Button */}
              <View style={[styles.submitButtonContainer, { paddingBottom: insets.bottom }]}>
                <Button
                  disabled={isSubmitting || (showSubcategories && !selectedSubcategory)}
                  onPress={handleSendReport}
                  style={{backgroundColor: (showSubcategories && !selectedSubcategory) ? '#FFFFFF4D' : '#FFFFFF'}}
                >
                      <TextPrimary style={{color:(showSubcategories && !selectedSubcategory) ? '#0A0B1399' : '#000000'}} className={`text-base font-int-regular text-center`}>
                        Send report
                      </TextPrimary>
                </Button>
              </View>
            </>
          ) : (
            // Category List View
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}>
              {/* Message Display */}
              <View style={styles.messageContainer}>
                <View style={styles.messageBubble}>
                  <View style={styles.messageHeader}>
                    <Avatar
                      uri={message.senderAvatar}
                      size={28}
                      className='mr-2'
                    />
                    <View style={styles.messageHeaderText}>
                      <View style={styles.messageHeaderRow}>
                        <TextPrimary className='text-base text-white font-regular'>
                          {message.senderName || 'Unknown'}
                        </TextPrimary>
                        <TextSecondary className='text-base text-txt-dm-secondary font-regular ml-2'>
                          {formatTimestamp(message.timestamp)}
                        </TextSecondary>
                      </View>
                    </View>
                  </View>
                  <TextPrimary className='text-base text-white font-regular mt-4'>
                    {message.content}
                  </TextPrimary>
                </View>
              </View>

              <View style={styles.categoriesContainer}>
                <TextPrimary className='text-lg text-white font-semibold mb-4'>
                  What do you find inappropriate in this content?
                </TextPrimary>

                {REPORT_CATEGORIES.map((category, index) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryItem,
                      index === REPORT_CATEGORIES.length - 1 && styles.categoryItemLast
                    ]}
                    onPress={() => handleCategoryPress(category)}
                    activeOpacity={0.7}>
                    <TextPrimary className='text-base text-white font-regular'>
                      {category}
                    </TextPrimary>
                    <ArrowRightIcon width={20} height={20} color="#FFFFFF66" />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  container: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    height: SCREEN_HEIGHT * 0.92,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16
  },
  messageContainer: {
    marginBottom: 24
  },
  messageBubble: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.brdrPrimaryDm,
    height:131
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  messageHeaderText: {
    flex: 1
  },
  messageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft:2
  },
  categoriesContainer: {
    marginTop: 8
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  categoryItemLast: {
    borderBottomWidth: 0
  },
  messagePreviewContainer: {
    marginBottom: 24
  },
  messagePreviewCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: '#1c2034',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#FFFFFF0D'
  },
  messagePreviewContent: {
    flex: 1
  },
  messagePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  messagePreviewTextRow: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  thumbnailImage: {
    width: 64,
    height: 64,
    borderRadius: 12
  },
  categoryDescriptionContainer: {
    marginBottom: 24
  },
  subcategoriesContainer: {
    marginBottom: 24
  },
  subcategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 22,
  },
  subcategoryItemLast: {
    borderBottomWidth: 0
  },
  subcategoryContent: {
    flex: 1,
    marginRight: 12
  },
  radioButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#8E8E93',
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioButtonSelected: {
    borderColor: '#FF3B30'
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF3B30'
  },
  submitButtonContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16
  }
});
