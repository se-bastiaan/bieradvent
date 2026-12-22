<template>
  <div
    class="border border-amber-500/30 rounded-2xl overflow-hidden bg-neutral/80 focus-within:border-amber-400 transition-colors"
  >
    <!-- Toolbar -->
    <div class="bg-neutral border-b border-amber-500/20 p-2 flex flex-wrap items-center gap-1">
      <!-- Bold -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('bold') }"
        class="btn btn-xs btn-ghost rounded-lg font-bold"
        :title="t('editor.bold')"
        @click="editor?.chain().focus().toggleBold().run()"
      >
        B
      </button>

      <!-- Italic -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('italic') }"
        class="btn btn-xs btn-ghost rounded-lg italic"
        :title="t('editor.italic')"
        @click="editor?.chain().focus().toggleItalic().run()"
      >
        I
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- H2 -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('heading', { level: 2 }) }"
        class="btn btn-xs btn-ghost rounded-lg font-extrabold"
        :title="t('editor.h2')"
        @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()"
      >
        H2
      </button>

      <!-- H3 -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('heading', { level: 3 }) }"
        class="btn btn-xs btn-ghost rounded-lg font-bold"
        :title="t('editor.h3')"
        @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"
      >
        H3
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- Bullet List -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('bulletList') }"
        class="btn btn-xs btn-ghost rounded-lg"
        :title="t('editor.bulletList')"
        @click="editor?.chain().focus().toggleBulletList().run()"
      >
        {{ t('editor.bulletListLabel') }}
      </button>

      <!-- Ordered List -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('orderedList') }"
        class="btn btn-xs btn-ghost rounded-lg"
        :title="t('editor.orderedList')"
        @click="editor?.chain().focus().toggleOrderedList().run()"
      >
        {{ t('editor.orderedListLabel') }}
      </button>

      <!-- Blockquote -->
      <button
        type="button"
        :class="{ 'btn-primary font-bold text-black': editor?.isActive('blockquote') }"
        class="btn btn-xs btn-ghost rounded-lg italic"
        :title="t('editor.blockquote')"
        @click="editor?.chain().focus().toggleBlockquote().run()"
      >
        {{ t('editor.blockquoteLabel') }}
      </button>

      <div class="divider divider-horizontal my-1 mx-0.5"></div>

      <!-- Undo / Redo -->
      <button
        type="button"
        :disabled="!editor?.can().undo()"
        class="btn btn-xs btn-ghost rounded-lg"
        :title="t('editor.undo')"
        @click="editor?.chain().focus().undo().run()"
      >
        ↩
      </button>
      <button
        type="button"
        :disabled="!editor?.can().redo()"
        class="btn btn-xs btn-ghost rounded-lg"
        :title="t('editor.redo')"
        @click="editor?.chain().focus().redo().run()"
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
import { useI18n } from 'vue-i18n';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';

const { t } = useI18n();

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
