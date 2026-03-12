import React, { forwardRef, useImperativeHandle, useRef, useCallback, useMemo } from 'react';
import { View, TouchableOpacity, Text, ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { BottomSheetModal, BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SheetBackdrop from 'components/bottom-sheets/sheet-backdrop';
import CloseIcon from 'assets/svgs/close.svg';
import StyledSheetModal from 'components/styled/bottom-sheet';
import StyledSheetView from 'components/styled/bootom-view';
import useBottomSheetBackHandler from 'hooks/useBottomSheetBackHandler';

// ==================== TYPES ====================

export interface CustomModalRef {
  present: () => void;
  dismiss: () => void;
  close: () => void;
}

interface CustomModalProps {
  children: React.ReactNode;
  height?: number;
  onClose?: () => void;
  backgroundColor?: string;
  enablePanDownToClose?: boolean;
  enableOverDrag?: boolean;
}

interface CustomModalHeaderProps {
  children: React.ReactNode;
  showClose?: boolean;
  onClose?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

interface CustomModalBodyProps {
  children: React.ReactNode;
  style?: ViewStyle;
  centered?: boolean;
}

interface CustomModalFooterProps {
  children: React.ReactNode;
  style?: ViewStyle;
  direction?: 'column' | 'row';
}

// ==================== SUB-COMPONENTS ====================

/**
 * CustomModal.Header - Header section of the modal
 */
function CustomModalHeader({ 
  children, 
  showClose = true, 
  onClose, 
  style,
  textStyle 
}: CustomModalHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {showClose && onClose && (
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
          activeOpacity={0.7}
        >
          <CloseIcon width={20} height={20} color="#FFFFFF" />
        </TouchableOpacity>
      )}
      
      {typeof children === 'string' ? (
        <Text style={[styles.headerText, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

/**
 * CustomModal.Body - Content section of the modal
 */
function CustomModalBody({ 
  children, 
  style, 
  centered = false 
}: CustomModalBodyProps) {
  return (
    <View style={[
      styles.body, 
      centered && styles.bodyCentered,
      style
    ]}>
      {children}
    </View>
  );
}

/**
 * CustomModal.Footer - Footer/Actions section of the modal
 */
function CustomModalFooter({ 
  children, 
  style,
  direction = 'column' 
}: CustomModalFooterProps) {
  return (
    <View style={[
      styles.footer, 
      direction === 'row' ? styles.footerRow : styles.footerColumn,
      style
    ]}>
      {children}
    </View>
  );
}

// ==================== MAIN COMPONENT ====================

/**
 * CustomModal - A flexible, composable modal component using compound pattern
 * 
 * @example
 * ```tsx
 * const modalRef = useRef<CustomModalRef>(null);
 * 
 * <CustomModal ref={modalRef} height={350}>
 *   <CustomModal.Header showClose onClose={() => modalRef.current?.dismiss()}>
 *     My Modal Title
 *   </CustomModal.Header>
 *   <CustomModal.Body centered>
 *     <Text>Modal content here</Text>
 *   </CustomModal.Body>
 *   <CustomModal.Footer>
 *     <Button onPress={handleAction}>Action</Button>
 *   </CustomModal.Footer>
 * </CustomModal>
 * ```
 */
const CustomModal = forwardRef<CustomModalRef, CustomModalProps>(
  (
    { 
      children, 
      height = 400,
      onClose,
      backgroundColor = 'rgba(19, 20, 32, 1)',
      enablePanDownToClose = true,
      enableOverDrag = true
    },
    ref
  ) => {
    const insets = useSafeAreaInsets();
    const internalRef = useRef<BottomSheetModal>(null);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
      present: () => internalRef.current?.present(),
      dismiss: () => internalRef.current?.dismiss(),
      close: () => internalRef.current?.dismiss(),
    }), []);

    const sheetHeight = useMemo(() => {
      return height + insets.bottom;
    }, [height, insets.bottom]);

    const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

    const { handleSheetPositionChange } = useBottomSheetBackHandler(internalRef);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => <SheetBackdrop {...props} />,
      []
    );

    const handleDismiss = useCallback(() => {
      onClose?.();
    }, [onClose]);

    return (
      <StyledSheetModal
        ref={internalRef}
        index={-1}
        snapPoints={snapPoints}
        handleComponent={null}
        backdropComponent={renderBackdrop}
        onChange={handleSheetPositionChange}
        onDismiss={handleDismiss}
        enablePanDownToClose={enablePanDownToClose}
        enableOverDrag={enableOverDrag}
        backgroundStyle={{ backgroundColor }}
        className='rounded-3xl overflow-hidden'
      >
        <StyledSheetView style={styles.container}>
          {children}
        </StyledSheetView>
      </StyledSheetModal>
    );
  }
);

// Import Button component
import CustomModalButton from './Button';

// ==================== ATTACH SUB-COMPONENTS (Compound Pattern) ====================

CustomModal.Header = CustomModalHeader;
CustomModal.Body = CustomModalBody;
CustomModal.Footer = CustomModalFooter;
CustomModal.Button = CustomModalButton;

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  
  // Header Styles
  header: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    left: 0,
    top: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  
  // Body Styles
  body: {
    flex: 1,
  },
  bodyCentered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Footer Styles
  footer: {
    marginTop: 20,
  },
  footerColumn: {
    flexDirection: 'column',
    gap: 12,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
  },
});

CustomModal.displayName = 'CustomModal';

export default CustomModal;
export type { CustomModalRef, CustomModalProps };

