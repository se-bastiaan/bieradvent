<template>
  <div class="bg-neutral/70 p-4 rounded-2xl border border-amber-500/20 space-y-2">
    <span class="text-[11px] font-bold text-amber-400 uppercase tracking-wider block"
      >⚡ 1-Klik Snelle Demo Logins:</span
    >
    <div class="grid grid-cols-1 gap-2">
      <button
        v-for="account in accounts"
        :key="account.email"
        type="button"
        class="btn btn-xs btn-outline border-amber-500/30 text-amber-200 hover:bg-amber-500 hover:text-black justify-start normal-case py-1"
        @click="$emit('login', account)"
      >
        {{ account.icon }} <span class="font-bold">{{ account.name }}</span> ({{ account.role }})
      </button>
    </div>
  </div>
  <div class="divider text-[11px] text-neutral-content/40 my-1">OF MET E-MAIL & WACHTWOORD</div>
</template>

<script setup lang="ts">
defineEmits<{ login: [credentials: { email: string; password: string }] }>();

const accounts = [
  {
    icon: '👑',
    name: 'Chris Jager',
    role: 'Bierista / Admin',
    email: 'chris@egelbier.nl',
    password: 'AdventEgel2026!',
  },
  {
    icon: '🍺',
    name: 'Tom Proever',
    role: 'Deelnemer',
    email: 'proever@egelbier.nl',
    password: 'AdventEgel2026!',
  },
  {
    icon: '🌟',
    name: 'Emma Smaakmaker',
    role: 'Deelnemer',
    email: 'emma@egelbier.nl',
    password: 'AdventEgel2026!',
  },
];
</script>
