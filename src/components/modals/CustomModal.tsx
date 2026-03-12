import React, { ReactNode } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Pressable,
} from 'react-native';

// ==================== TYPES ====================

export interface CustomModalProps {
  children: ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  backgroundColor?: string;
  overlayOpacity?: number;
}

interface CustomModalHeaderProps {
  children: ReactNode;
  showClose?: boolean;
  onClose?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

interface CustomModalBodyProps {
  children: ReactNode;
  style?: ViewStyle;
  centered?: boolean;
}

interface CustomModalFooterProps {
  children: ReactNode;
  style?: ViewStyle;
  direction?: 'column' | 'row';
  gap?: number;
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
  textStyle,
}: CustomModalHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {showClose && onClose && (
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
          activeOpacity={0.7}
        >
          <Text style={styles.closeText}>×</Text>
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
  centered = false,
}: CustomModalBodyProps) {
  return (
    <View style={[styles.body, centered && styles.bodyCentered, style]}>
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
  direction = 'column',
  gap = 12,
}: CustomModalFooterProps) {
  return (
    <View
      style={[
        styles.footer,
        direction === 'row' ? styles.footerRow : styles.footerColumn,
        { gap },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// ==================== MAIN COMPONENT ====================

/**
 * CustomModal - A flexible modal component using compound pattern
 *
 * Displays as a centered overlay modal on the screen
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 *
 * <CustomModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
 *   <CustomModal.Header showClose onClose={() => setIsOpen(false)}>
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
function CustomModal({
  children,
  isOpen,
  onClose,
  backgroundColor = 'rgba(19, 20, 32, 1)',
  overlayOpacity = 0.8,
}: CustomModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop Overlay */}
      <Pressable
        style={[styles.overlay, { backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }]}
        onPress={onClose}
      >
        {/* Modal Container */}
        <Pressable
          style={[styles.modalContainer, { backgroundColor }]}
          onPress={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
        >
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ==================== ATTACH SUB-COMPONENTS (Compound Pattern) ====================

CustomModal.Header = CustomModalHeader;
CustomModal.Body = CustomModalBody;
CustomModal.Footer = CustomModalFooter;

// ==================== STYLES ====================

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
  closeText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '300',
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
  },
  footerRow: {
    flexDirection: 'row',
  },
});

CustomModal.displayName = 'CustomModal';

export default CustomModal;

