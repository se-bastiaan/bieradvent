import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ImageFocusPicker from '@/components/ImageFocusPicker.vue';
import * as imageFocusService from '@/services/imageFocus';

describe('ImageFocusPicker.vue', () => {
  it('updates focus on keyboard navigation, zoom input, auto-detect, and reset', async () => {
    vi.spyOn(imageFocusService, 'detectImageFocus').mockResolvedValue({
      x: 42,
      y: 38,
      zoom: 1.25,
    });

    const wrapper = mount(ImageFocusPicker, {
      props: {
        src: 'blob:test-beer',
        modelValue: null,
      },
    });

    // Keyboard arrow adjusts focus
    const slider = wrapper.find('[role="slider"]');
    await slider.trigger('keydown', { key: 'ArrowRight' });
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toEqual(expect.objectContaining({ x: expect.any(Number) }));

    // Zoom slider updates zoom
    const range = wrapper.find('input[type="range"]');
    await range.setValue('1.5');
    await range.trigger('input');
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual(
      expect.objectContaining({ zoom: 1.5 }),
    );

    // Auto-detect invokes detectImageFocus
    const autoBtn = wrapper.findAll('button').find((b) => b.text().includes('Auto-detecteer'));
    await autoBtn!.trigger('click');
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual({
      x: 42,
      y: 38,
      zoom: 1.25,
    });

    // Reset emits null when modelValue is set
    await wrapper.setProps({ modelValue: { x: 42, y: 38, zoom: 1.25 } });
    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset'));
    await resetBtn!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBeNull();
  });
});
