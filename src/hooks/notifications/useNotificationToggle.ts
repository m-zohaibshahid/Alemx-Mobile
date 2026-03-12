import { useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import {
  updateSubtypePreference,
  type SubtypePreferenceRequest,
  type SubtypePreferenceResponse
} from 'services/user/notification-settings-api';
import type { CategoryData } from 'services/user/notification-settings-api';

const DEBOUNCE_TIME = 3000; // 3 seconds debounce

interface ToggleInfo {
  toggles: number;
  initialEnabledState: boolean;
  lastTimestamp: number;
}

// Cache for API responses
interface CachedResponse {
  response: SubtypePreferenceResponse;
  timestamp: number;
  subtypeId: number;
  categoryId: number;
  subtypeName: string;
}

/**
 * Hook for managing subtype toggle with debouncing and toggle count
 * Similar to useReelsLikeToggle pattern
 */
export const useSubtypeToggle = (
  setCategoryState: React.Dispatch<React.SetStateAction<CategoryData>>,
  categoryStateRef: React.MutableRefObject<CategoryData>
) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();
  const pendingActionsRef = useRef<Map<number, ToggleInfo>>(new Map());
  const timersRef = useRef<Map<number, NodeJS.Timeout>>(new Map());
  const lastKnownServerStateRef = useRef<Map<number, boolean>>(new Map());
  // Cache for API responses
  const responseCacheRef = useRef<Map<number, CachedResponse>>(new Map());

  const clearPendingAction = useCallback((subtypeId: number) => {
    const timer = timersRef.current.get(subtypeId);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(subtypeId);
    }
    pendingActionsRef.current.delete(subtypeId);
  }, []);

  const finalizeToggle = useCallback(
    async (categoryId: number, subtypeId: number) => {
      const toggleInfo = pendingActionsRef.current.get(subtypeId);
      if (!toggleInfo) return;

      const category = categoryStateRef.current;
      if (!category || category.category.id !== categoryId) {
        clearPendingAction(subtypeId);
        return;
      }

      const subtype = category.subtypes.find((sub) => sub.id === subtypeId);
      if (!subtype) {
        clearPendingAction(subtypeId);
        return;
      }

      const currentEnabled = subtype.enabled;
      const initialEnabled = toggleInfo.initialEnabledState;
      const toggleCount = toggleInfo.toggles;

      // Calculate final state: if odd number of toggles, flip from initial; if even, back to initial
      const finalEnabled =
        toggleCount % 2 === 0 ? initialEnabled : !initialEnabled;

      // Get last known server state (what server thinks the state is)
      const lastKnownServerState = lastKnownServerStateRef.current.get(subtypeId);
      const serverState = lastKnownServerState !== undefined ? lastKnownServerState : initialEnabled;

      console.log('🔍 Subtype Toggle - State Analysis:', {
        categoryId,
        categoryName: category.category.display_name,
        subtypeId,
        subtypeName: subtype.display_name,
        currentUIState: currentEnabled,
        initialState: initialEnabled,
        serverState: serverState,
        toggleCount,
        finalCalculatedState: finalEnabled,
        shouldCallAPI: finalEnabled !== serverState
      });

      // Make API call if final state differs from what server knows
      // Don't compare with currentEnabled because UI already updated optimistically
      if (finalEnabled !== serverState && toggleCount > 0) {
        try {
          const payload: SubtypePreferenceRequest = {
            category_id: categoryId,
            subtype_id: subtypeId,
            enabled: finalEnabled
          };

          console.log('🔄 Subtype Toggle - Making API Call:', {
            categoryId,
            categoryName: category.category.display_name,
            subtypeId,
            subtypeName: subtype.display_name,
            subtypeKey: subtype.name,
            currentUIState: currentEnabled,
            serverState: serverState,
            finalState: finalEnabled,
            toggleCount,
            initialState: initialEnabled,
            payload
          });

          const response = await updateSubtypePreference(payload);

          // Proper API response log
          console.log('✅ Subtype Toggle - API Response:', JSON.stringify({
            success: response?.success,
            data: response?.data,
            category_id: response?.data?.category_id,
            subtype_id: response?.data?.subtype_id,
            enabled: response?.data?.enabled,
            message: response?.data?.message
          }, null, 2));
          if (response?.data != null) {
            console.log('✅ Subtype Toggle - Full API response object:', response);
          }

          // Cache the API response
          const cachedResponse: CachedResponse = {
            response,
            timestamp: Date.now(),
            subtypeId,
            categoryId,
            subtypeName: subtype.display_name
          };
          responseCacheRef.current.set(subtypeId, cachedResponse);

          // Update last known server state
          lastKnownServerStateRef.current.set(subtypeId, finalEnabled);

          // Invalidate cache so next time screen is opened it shows server state
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notificationCategories] });

          // Show toast from API message or default
          const toastMessage = response?.data?.message
            || `${subtype.display_name} notifications ${finalEnabled ? 'enabled' : 'disabled'}`;
          showSuccess(toastMessage);
        } catch (error: any) {
          const errorData = error?.response?.data;
          console.error('❌ Subtype Toggle - API Error:', JSON.stringify({
            message: error?.message,
            status: error?.response?.status,
            responseData: errorData
          }, null, 2));
          console.error('❌ Subtype Toggle - Full error object:', error);

          // Revert to last known server state on error
          const lastKnownState = lastKnownServerStateRef.current.get(subtypeId);
          if (lastKnownState !== undefined) {
            setCategoryState((prev) => ({
              ...prev,
              subtypes: prev.subtypes.map((sub) =>
                sub.id === subtypeId ? { ...sub, enabled: lastKnownState } : sub
              )
            }));
          }
          showError(errorData?.message || 'Unable to update notification. Please try again.');
        }
      } else {
        console.log('⏭️ Subtype Toggle - Skipping API Call:', {
          categoryId,
          categoryName: category.category.display_name,
          subtypeId,
          subtypeName: subtype.display_name,
          reason: toggleCount === 0 
            ? 'No toggles detected' 
            : finalEnabled === serverState 
              ? 'Final state matches server state' 
              : 'Unknown reason',
          currentUIState: currentEnabled,
          serverState: serverState,
          finalState: finalEnabled,
          toggleCount
        });
      }

      clearPendingAction(subtypeId);
    },
    [clearPendingAction, setCategoryState, categoryStateRef, queryClient, showSuccess, showError]
  );

  const toggleSubtype = useCallback(
    (categoryId: number, subtypeId: number) => {
      const category = categoryStateRef.current;
      if (!category || category.category.id !== categoryId) {
        console.warn('⚠️ Subtype Toggle - Category not found:', { categoryId, subtypeId });
        return;
      }

      const subtype = category.subtypes.find((sub) => sub.id === subtypeId);
      if (!subtype) {
        console.warn('⚠️ Subtype Toggle - Subtype not found:', { categoryId, subtypeId });
        return;
      }

      const currentEnabled = subtype.enabled;
      const newEnabledState = !currentEnabled;

      console.log('🔄 Subtype Toggle - User Clicked:', {
        categoryId,
        categoryName: category.category.display_name,
        subtypeId,
        subtypeName: subtype.display_name,
        subtypeKey: subtype.name,
        currentState: currentEnabled,
        newState: newEnabledState,
        timestamp: new Date().toISOString()
      });

      // Initialize last known server state if not set
      if (!lastKnownServerStateRef.current.has(subtypeId)) {
        lastKnownServerStateRef.current.set(subtypeId, currentEnabled);
        console.log('📝 Subtype Toggle - Initialized server state:', {
          subtypeId,
          subtypeName: subtype.display_name,
          initialState: currentEnabled
        });
      }

      // Clear existing timer
      const existingTimer = timersRef.current.get(subtypeId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        timersRef.current.delete(subtypeId);
        console.log('⏱️ Subtype Toggle - Cleared existing timer:', {
          subtypeId,
          subtypeName: subtype.display_name
        });
      }

      // Instant UI update
      setCategoryState((prev) => ({
        ...prev,
        subtypes: prev.subtypes.map((sub) =>
          sub.id === subtypeId ? { ...sub, enabled: newEnabledState } : sub
        )
      }));

      console.log('✨ Subtype Toggle - UI Updated Instantly:', {
        subtypeId,
        subtypeName: subtype.display_name,
        newState: newEnabledState
      });

      // Track toggle info
      const existing = pendingActionsRef.current.get(subtypeId);
      const newToggles = existing ? existing.toggles + 1 : 1;
      const initialEnabledState =
        existing?.initialEnabledState ?? currentEnabled;

      const toggleInfo: ToggleInfo = {
        toggles: newToggles,
        initialEnabledState,
        lastTimestamp: Date.now()
      };

      pendingActionsRef.current.set(subtypeId, toggleInfo);

      console.log('📊 Subtype Toggle - Toggle Info:', {
        subtypeId,
        subtypeName: subtype.display_name,
        toggleCount: newToggles,
        initialState: initialEnabledState,
        willCallAPIIn: `${DEBOUNCE_TIME}ms`
      });

      // Schedule debounced API call
      const timer = setTimeout(() => {
        console.log('⏰ Subtype Toggle - Debounce Timer Expired, Calling API:', {
          subtypeId,
          subtypeName: subtype.display_name
        });
        finalizeToggle(categoryId, subtypeId);
      }, DEBOUNCE_TIME);

      timersRef.current.set(subtypeId, timer);
    },
    [finalizeToggle, setCategoryState, categoryStateRef]
  );

  // Function to get cached response
  const getCachedResponse = useCallback((subtypeId: number): CachedResponse | null => {
    return responseCacheRef.current.get(subtypeId) || null;
  }, []);

  // Function to get all cached responses
  const getAllCachedResponses = useCallback((): CachedResponse[] => {
    return Array.from(responseCacheRef.current.values());
  }, []);

  return { 
    toggleSubtype,
    getCachedResponse,
    getAllCachedResponses
  };
};
