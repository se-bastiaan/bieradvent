import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { pb } from '@/services/pocketbase';
import { authService } from '@/services/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import type { User } from '@/types/user';

let unsubscribeAuthChange: (() => void) | null = null;

export const useAuthStore = defineStore('auth', () => {
  // Pure state initialized synchronously from PocketBase storage
  const user = ref<User | null>(authService.getCurrentUser());
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Admin participant management
  const participants = ref<User[]>([]);
  const loadingParticipants = ref<boolean>(false);

  // Getters
  const isAuthenticated = computed(() => !!user.value && authService.isAuthenticated());
  const isAdmin = computed(() => user.value?.role === 'admin');

  // Keep reactive state in sync with PocketBase authStore, cleaning up any previous listener
  if (unsubscribeAuthChange) {
    unsubscribeAuthChange();
    unsubscribeAuthChange = null;
  }

  let lastAuthKey = user.value ? `${user.value.id}:${user.value.role}` : '';

  unsubscribeAuthChange = pb.authStore.onChange(async () => {
    const nextUser = authService.getCurrentUser();
    const nextKey = nextUser ? `${nextUser.id}:${nextUser.role}` : '';
    user.value = nextUser;
    if (nextKey === lastAuthKey) return;
    lastAuthKey = nextKey;

    const reviewsStore = useReviewsStore();
    const beersStore = useBeersStore();
    if (user.value) {
      try {
        await reviewsStore.fetchUserReviews();
      } catch {
        // Ignore in offline or partially mocked test environments
      }
    } else {
      reviewsStore.reset();
      beersStore.resetSimulation();
      participants.value = [];
    }

    try {
      await beersStore.fetchBeers();
    } catch {
      // Ignore in offline or partially mocked test environments
    }
  });

  // Actions
  async function sendOTP(email: string): Promise<string> {
    loading.value = true;
    error.value = null;
    try {
      return await authService.requestOTP(email);
    } catch (err: unknown) {
      console.error('Request OTP error:', err);
      error.value =
        err instanceof Error ? err.message : 'Kon inlogcode niet verzenden. Probeer het opnieuw.';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function verifyOTP(otpId: string, otp: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      const loggedInUser = await authService.verifyOTP(otpId, otp);
      user.value = loggedInUser;
      return true;
    } catch (err: unknown) {
      console.error('Verify OTP error:', err);
      error.value =
        err instanceof Error
          ? err.message
          : 'Ongeldige of verlopen inlogcode. Vraag een nieuwe code aan.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function refreshAuth(force = false): Promise<boolean> {
    const ok = await authService.refreshAuthIfNeeded(undefined, force);
    user.value = authService.getCurrentUser();
    return ok;
  }

  function logout(): void {
    authService.logout();
    user.value = null;
    error.value = null;
    participants.value = [];
    const reviewsStore = useReviewsStore();
    reviewsStore.reset();
  }

  // Admin function: Create participant account (invite-only)
  async function createParticipant(data: { email: string; name: string; role?: 'admin' | 'user' }) {
    if (!isAdmin.value) throw new Error('Alleen beheerders kunnen deelnemers toevoegen.');
    try {
      const created = await authService.createParticipant(data);
      participants.value.push(created);
      return created;
    } catch (err: unknown) {
      console.error('Error creating participant:', err);
      throw err;
    }
  }

  // Admin function: Fetch all participants
  async function fetchParticipants() {
    if (!isAdmin.value) return;
    loadingParticipants.value = true;
    try {
      participants.value = await authService.fetchParticipants();
    } catch (err: unknown) {
      console.error('Error fetching participants:', err);
    } finally {
      loadingParticipants.value = false;
    }
  }

  // Admin function: Delete participant
  async function deleteParticipant(id: string) {
    if (!isAdmin.value) return false;
    const ok = await authService.deleteParticipant(id);
    if (ok) {
      participants.value = participants.value.filter((p) => p.id !== id);
      useReviewsStore().removeUserReviews(id);
    }
    return ok;
  }

  return {
    user,
    loading,
    error,
    participants,
    loadingParticipants,
    isAuthenticated,
    isAdmin,
    sendOTP,
    verifyOTP,
    refreshAuth,
    logout,
    createParticipant,
    fetchParticipants,
    deleteParticipant,
  };
});
