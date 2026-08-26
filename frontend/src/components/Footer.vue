<!-- eslint-disable vue/multi-word-component-names -->

<template>
  <footer class="bg-base-200 border-t border-amber-500/20 text-stone-200 mt-20 shadow-inner">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <!-- Col 1: About Egel Bier Adventbox -->
        <div>
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl shadow-inner"
            >
              🦔
            </div>
            <h3 class="font-black text-lg text-white">Egel Bier Adventbox</h3>
          </div>
          <p class="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4 font-medium">
            De ultieme bierbeleving voor de decembermaand. 24 dagen lang ontdekken, proeven en
            beoordelen met de Egel Bier community.
          </p>
          <div
            class="flex items-center gap-2 text-xs text-amber-300 bg-neutral px-3.5 py-2 rounded-xl border border-amber-500/25 w-fit font-bold shadow-sm"
          >
            <SparklesIcon class="w-4 h-4 text-warning" />
            <span>24 Dagen Handgekozen Genot</span>
          </div>
        </div>

        <!-- Col 2: Curated by Chris Jager -->
        <div class="bg-neutral p-5 rounded-2xl border border-amber-500/20 shadow-md">
          <div class="flex items-center gap-3 mb-2">
            <div
              class="w-10 h-10 rounded-full bg-amber-600 text-neutral-950 flex items-center justify-center font-black text-sm shadow"
            >
              CJ
            </div>
            <div>
              <h4 class="font-black text-sm text-white">Gecureerd door Chris</h4>
              <p class="text-xs text-amber-300 font-bold">Bierista</p>
            </div>
          </div>
          <p class="text-xs text-stone-200 italic leading-relaxed font-medium">
            "Voor deze adventbox heb ik 24 karaktervolle bieren geselecteerd van toonaangevende
            brouwers. Elk bier vertelt zijn eigen verhaal!"
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { SparklesIcon } from '@heroicons/vue/24/outline';
</script>
