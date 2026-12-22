<!-- eslint-disable vue/multi-word-component-names -->

<template>
  <div
    class="navbar bg-base-200 border-b border-base-content/10 shadow-lg sticky top-0 z-40 px-4 sm:px-6"
  >
    <!-- Navbar Start: Brand Logo & Title -->
    <div class="navbar-start gap-3">
      <!-- Mobile Dropdown Menu -->
      <div v-if="authStore.isAdmin" class="dropdown lg:hidden">
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm"
          :aria-label="t('nav.openMenu')"
          aria-haspopup="menu"
        >
          <Bars3Icon class="w-5 h-5" />
        </button>
        <ul
          tabindex="0"
          class="menu menu-sm dropdown-content mt-3 z-50 p-2 shadow-2xl bg-base-100 rounded-box w-52 border border-base-content/10"
        >
          <li>
            <router-link to="/" active-class="active font-bold">
              <CalendarIcon class="w-4 h-4" />
              {{ t('nav.adventCalendar') }}
            </router-link>
          </li>
          <li v-if="authStore.isAdmin">
            <router-link to="/admin" active-class="active font-bold">
              <ShieldCheckIcon class="w-4 h-4" />
              {{ t('nav.adminPanel') }}
            </router-link>
          </li>
        </ul>
      </div>

      <router-link to="/" class="flex items-center gap-3 group">
        <!-- DaisyUI Avatar / Mascot Icon -->
        <div class="avatar placeholder">
          <div
            class="flex items-center justify-center bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-neutral-950 rounded-2xl w-10 h-10 shadow-md group-hover:scale-105 transition-transform font-black text-xl text-center"
          >
            <BrandMascot class="w-7 h-7" />
          </div>
        </div>
        <div>
          <div class="flex items-center gap-1.5">
            <span
              class="font-black text-lg hidden sm:inline tracking-tight text-warning group-hover:text-amber-300 transition-colors"
            >
              {{ brandConfig.shortName }}
            </span>
            <!-- DaisyUI Badge -->
            <span
              class="badge badge-warning hidden sm:flex badge-outline badge-sm font-extrabold uppercase tracking-wider text-[9px]"
            >
              ADVENTBOX
            </span>
          </div>
          <p class="text-[10px] text-base-content/60 hidden sm:block">{{ brandConfig.tagline }}</p>
        </div>
      </router-link>
    </div>

    <!-- Navbar Center: Desktop Menu Links -->
    <div v-if="authStore.isAdmin" class="navbar-center hidden lg:flex">
      <!-- DaisyUI Menu Horizontal -->
      <ul class="menu menu-horizontal px-1 gap-2 font-bold text-sm">
        <li>
          <router-link to="/" active-class="active bg-warning text-neutral-950" class="rounded-xl">
            <CalendarIcon class="w-4 h-4" />
            {{ t('nav.adventCalendar') }}
          </router-link>
        </li>
        <li>
          <router-link
            to="/admin"
            active-class="active bg-warning text-neutral-950"
            class="rounded-xl"
          >
            <ShieldCheckIcon class="w-4 h-4" />
            {{ t('nav.adminPanel') }}
          </router-link>
        </li>
      </ul>
    </div>

    <!-- Navbar End: User Profile & Auth -->
    <div class="navbar-end gap-2">
      <!-- If logged in: DaisyUI Dropdown with Avatar -->
      <template v-if="authStore.isAuthenticated && authStore.user">
        <div class="dropdown dropdown-end">
          <button
            type="button"
            class="btn btn-ghost btn-md gap-2 normal-case border border-base-content/20 rounded-xl"
            aria-haspopup="menu"
            :aria-label="t('nav.accountMenuFor', { name: authStore.user.name })"
          >
            <!-- DaisyUI Avatar Placeholder -->
            <div class="avatar placeholder">
              <div
                class="bg-warning text-neutral-950 rounded-full w-6 text-xs font-black flex items-center justify-center"
              >
                {{ authStore.user.name.charAt(0).toUpperCase() }}
              </div>
            </div>
            <span class="text-xs font-bold max-w-[120px] truncate text-base-content">
              {{ authStore.user.name }}
            </span>
            <!-- DaisyUI Role Badge -->
            <span
              v-if="authStore.isAdmin"
              class="badge badge-xs badge-warning font-black text-neutral-950"
            >
              ADMIN
            </span>
          </button>

          <ul
            tabindex="0"
            class="dropdown-content z-50 menu p-2 shadow-2xl bg-base-100 rounded-box w-56 border border-base-content/15 mt-2 text-xs sm:text-sm"
          >
            <li class="menu-title px-3 py-1 text-xs text-base-content/60">
              {{ t('nav.loggedInAs', { email: authStore.user.email }) }}
            </li>
            <div class="divider my-1"></div>
            <li>
              <button class="text-error hover:bg-error/10 font-bold" @click="handleLogout">
                <ArrowLeftOnRectangleIcon class="w-4 h-4" />
                {{ t('nav.logout') }}
              </button>
            </li>
          </ul>
        </div>
      </template>

      <!-- If not logged in: DaisyUI Inloggen Button -->
      <template v-else>
        <router-link
          to="/inloggen"
          class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 shadow-md"
        >
          <UserCircleIcon class="w-4 h-4" />
          {{ t('nav.login') }}
        </router-link>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { brandConfig } from '@/services/brand';
import {
  CalendarIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
} from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const router = useRouter();

function handleLogout() {
  authStore.logout();
  router.push('/');
}
</script>
