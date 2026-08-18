<template>
  <div
    class="border border-amber-500/30 rounded-2xl overflow-hidden bg-neutral/80 focus-within:border-amber-400 transition-colors"
  >
    <!-- Toolbar -->
    <div class="bg-neutral border-b border-amber-500/20 p-2 flex flex-wrap items-center gap-1">
      <!-- Bold -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleBold().run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('bold') }"
        class="btn btn-xs btn-ghost rounded-lg font-bold"
        title="Vetgedrukt"
      >
        B
      </button>

      <!-- Italic -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleItalic().run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('italic') }"
        class="btn btn-xs btn-ghost rounded-lg italic"
        title="Cursief"
      >
        I
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- H2 -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('heading', { level: 2 }) }"
        class="btn btn-xs btn-ghost rounded-lg font-extrabold"
        title="Kop 2"
      >
        H2
      </button>

      <!-- H3 -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('heading', { level: 3 }) }"
        class="btn btn-xs btn-ghost rounded-lg font-bold"
        title="Kop 3"
      >
        H3
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- Bullet List -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleBulletList().run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('bulletList') }"
        class="btn btn-xs btn-ghost rounded-lg"
        title="Opsomming"
      >
        • Lijst
      </button>

      <!-- Ordered List -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleOrderedList().run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('orderedList') }"
        class="btn btn-xs btn-ghost rounded-lg"
        title="Genummerde lijst"
      >
        1. Lijst
      </button>

      <!-- Blockquote -->
      <button
        type="button"
        @click="editor?.chain().focus().toggleBlockquote().run()"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('blockquote') }"
        class="btn btn-xs btn-ghost rounded-lg italic"
        title="Citaat (bijv. van Chris Jager)"
      >
        “ Citaat
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- Undo / Redo -->
      <button
        type="button"
        @click="editor?.chain().focus().undo().run()"
        :disabled="!editor?.can().undo()"
        class="btn btn-xs btn-ghost rounded-lg"
        title="Ongedaan maken"
      >
        ↩
      </button>
      <button
        type="button"
        @click="editor?.chain().focus().redo().run()"
        :disabled="!editor?.can().redo()"
        class="btn btn-xs btn-ghost rounded-lg"
        title="Opnieuw uitvoeren"
      >
        ↪
      </button>
    </div>

    <!-- Editor Content Area -->
    <div class="p-4 text-xs sm:text-sm">
      <editor-content :editor="editor" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const editor = useEditor({
  content: props.modelValue || '',
  extensions: [StarterKit],
  editorProps: {
    attributes: {
      class: 'focus:outline-none min-h-[160px] text-base-content leading-relaxed',
    },
  },
  onUpdate: () => {
    if (editor.value) {
      emit('update:modelValue', editor.value.getHTML());
    }
  },
});

watch(
  () => props.modelValue,
  (value) => {
    if (editor.value && editor.value.getHTML() !== value) {
      editor.value.commands.setContent(value || '', { emitUpdate: false });
    }
  },
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>
